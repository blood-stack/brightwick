"""Bake Wardrobe rest poses into Brightwick's six rigid joints per walker."""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import urllib.request

import fast_simplification
from PIL import Image
from garment_atlas import plush_shell, unwrap
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

CACHE = Path('.blood/wardrobe')
CACHE.mkdir(parents=True, exist_ok=True)


def source(name, digest):
    path = CACHE / (name + '.gz')
    if not path.exists():
        url = 'https://wardrobe-physika.floralbox256.chatgpt.site/parts/' + digest
        with urllib.request.urlopen(url, timeout=60) as response:
            path.write_bytes(response.read())
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f'Check {path} against Wardrobe source hash')
    data = gzip.decompress(raw)
    start = 4 + int.from_bytes(data[:4], 'little')
    info = json.loads(data[4:start])
    if info['format'] != 3 or info['id'] != name:
        raise ValueError(name)

    def field(key):
        offset, length, _ = info['fields'][key]
        return np.frombuffer(data, 'u1', length, start + offset).astype(np.int64)

    # Positions are delta-coded by axis. Face corners 1 and 2 reference corner 0.
    p = field('p').reshape(3, 2, -1)
    points = (p[:, 0] + 256*p[:, 1]).cumsum(1).T % 65536 / 65535 * info['box'] + info['lo']
    f = field('f').reshape(3, 3, -1)
    delta = f[:, 0] + 256*f[:, 1] + 65536*f[:, 2]
    faces = (delta >> 1) ^ -(delta & 1)
    faces[0] = faces[0].cumsum()
    faces[1:] += faces[0]
    colors = np.array([m['color'] for m in info['materials']])[field('t')]
    if 'tint' in info['fields']:
        tint = field('tint').reshape(3, 2, -1)
        colors *= (tint[:, 0] + 256*tint[:, 1]).cumsum(1).T % 65536 / 65535
    return points, faces.T, np.rint(np.clip(colors, 0, 1)**(1/2.2)*255)


def reduce_mesh(points, faces, budget):
    # Weld coincident seams only. Coarse welding joins overlapping cloth layers.
    grid, remap = np.unique(np.rint(points*100000), axis=0, return_inverse=True)
    triangles = remap.ravel()[faces].astype('i')
    keep = (np.diff(np.sort(triangles), axis=1) != 0).all(1)
    # Reserve the budget for whole panels. Discard the smallest disconnected
    # decorations before reducing so stitches cannot crowd out the fabric.
    triangles = triangles[keep]
    edges = coo_matrix((np.ones(triangles.size, dtype=bool),
                        (triangles.ravel(), np.roll(triangles, 1, axis=1).ravel())),
                       shape=(len(grid), len(grid)))
    _, labels = connected_components(edges, directed=False)
    panels = labels[triangles[:, 0]]
    a, b, c = grid[triangles].transpose(1, 0, 2)
    area = np.bincount(panels, weights=np.linalg.norm(np.cross(b-a, c-a), axis=1))
    retained = np.argsort(area)[-64:]
    vertices, result = fast_simplification.simplify(
        grid/100, triangles[np.isin(panels, retained)], target_count=budget, agg=8)
    # Tiny disconnected trims may survive every legal edge collapse.
    if len(result) > budget:
        a, b, c = vertices[result].transpose(1, 0, 2)
        area = np.linalg.norm(np.cross(b-a, c-a), axis=1)
        result = result[np.argsort(area)[-budget:]]
    return vertices / 1000, result


# Blend toward the original Bloodlathe section instead of scaling a whole outfit.
# Per design: torso attraction, sleeve reach cap (m), lower width and depth scales.
CUTS = {
    'outrun': (.56, .345, .94, .85),
    'reissue': (.62, .354, .86, .80),
    'gridlock': (.66, .360, .93, .88),
    'downpour': (.38, .339, .89, .86),
    'night_market': (.62, .345, .91, .79),
    'sweetpea': (.58, None, .91, .80),
    'edamame': (.52, .309, .89, .82),
    'limonaia': (.47, None, .89, .92),
    'fresco': (.51, None, .90, .78),
    'wisteria': (.51, None, .88, .76),
}


# Reuse the measured fit of the closest existing cut. Keep the source panels.
MATCH = {
    'apex':'outrun', 'pace_note':'downpour', 'feint':'reissue',
    'moray':'night_market', 'drafting':'gridlock',
    'last_light':'limonaia', 'torch_ginger':'sweetpea', 'taffy':'fresco',
    'soubrette':'sweetpea', 'mignonette':'edamame',
}


def body_profile(actor):
    rows = Path('brightwickcore/family_profiles.blood').read_text()
    key = ['kevin', 'helen', 'filippe', 'harry'][actor]
    data = rows.split('fn '+key+'_knit()', 1)[1].split('{', 1)[1].split('}', 1)[0]
    return np.array(json.loads(data))[::-1]


def tailor(name, actor, x, y, z):
    attraction, reach, lower_x, lower_z = CUTS[MATCH.get(name, name)]
    rows = body_profile(actor)/1000
    center, width, depth = [np.interp(y, rows[:,0], column) for column in rows.T[1:]]
    radius = np.hypot(x/width, (z-center)/depth)
    # Ease the outer surface toward the knit. Keep inner linings and neckline open.
    fade = np.clip((y-rows[0,0]+.075)/.11, 0, 1)*np.clip((rows[-1,0]+.045-y)/.09, 0, 1)
    arm = np.clip((abs(x)-.196)/.065, 0, 1) if reach else 0
    pull = np.clip(1.01/np.maximum(radius,.001)-1, -.38, .19)*attraction*fade*(1-arm)
    x *= 1+pull
    z += (z-center)*pull
    if reach:
        x = np.sign(x)*np.where(abs(x)>.265, .265+(reach-.265)*np.tanh((abs(x)-.265)/(reach-.265)), abs(x))
    below = np.clip((rows[0,0]+.026-y)/.19,0,1)
    return x*(1+(lower_x-1)*below), z*(1+(lower_z-1)*below)


def fit(name, actor, points, faces):
    # Wardrobe uses the collar as origin and Z up. Brightwick uses feet and Y up.
    x, depth, height = points.T
    if name == 'tea_cosy':
        x, y, z = x*1.28, .676 + height*.84, -depth*1.42
        x += np.sign(x)*np.clip((.18-height)*1.6, 0, 1)*.142
        return np.rint(np.column_stack([x,y,z])*1000), np.ones(len(faces), dtype=int)
    y = (1.06 if actor == 0 else 1.01) + height*(.69 if actor == 0 else .66)
    z = -depth * (1.06 if actor == 0 else 1.12)
    if actor == 1:
        z += .018
    if name in ('outrun','gridlock','reissue'):
        # Fold the hood down behind the neck.
        z -= np.clip(height*.25, 0, .09)
        y -= np.clip(height*.54, 0, .19)
        y -= np.clip(-z-.15, 0, .17)*.72
    if actor == 0:
        # Compress only the overhang, preserving the front panels and seams.
        z = np.sign(z)*np.where(abs(z)>.14, .14+.096*np.tanh((abs(z)-.14)/.12), abs(z))
    x = x * (1.04 if actor == 0 else .98)
    if actor == 0:
        # Bring the long dropped shoulders back over the existing hands.
        x = np.sign(x)*np.where(abs(x) > .22, .22 + (abs(x)-.22)*.51, abs(x))
    y = np.maximum(y, .018)
    if name == 'reissue':
        x *= .94
        y += np.clip(-height-.7, 0, 1)*.16
    if name == 'downpour':
        x *= 1 + .17*np.clip((abs(x)-.16)/.12, 0, 1)
        y += np.clip(-height-.78, 0, 1)*.14
    if name in ('night_market','edamame','outrun'):
        bottom = np.clip((-height-.6)/.68, 0, 1)
        x *= 1-.22*bottom
        z *= 1-.26*bottom
        y += bottom*(.04 if name == 'edamame' else .052)
    if name == 'wisteria':
        z = np.maximum(z, -.38)
    if name == 'limonaia':
        y += .042*np.clip(-height, 0, 1)
        x *= 1.055
    if name == 'fresco':
        x *= .8
        y -= .048*np.clip(-height, 0, 1)
    if name in ('apex', 'pace_note', 'last_light'):
        y += .145*np.clip((-height-.72)/.78, 0, 1)
    if name in ('taffy','mignonette','soubrette'):
        x = np.sign(x)*np.where(abs(x)>.20, .20+(abs(x)-.20)*.47, abs(x))
    if name in ('drafting','moray','mignonette'):
        y += .05*np.clip(-height/.68,0,1)
    x, z = tailor(name, actor, x, y, z)
    centers = points[faces].mean(1)
    side, _, h = centers.T
    joints = np.zeros(len(faces), dtype=int)
    arms = (abs(side) > .215) & (h > -.66) & (h < -.035)
    if name not in ('last_light','torch_ginger','sweetpea', 'wisteria', 'limonaia', 'fresco'):
        joints[arms] = 2 + (side[arms] > 0)
    if name in ('apex', 'pace_note', 'edamame', 'outrun', 'reissue', 'downpour', 'night_market'):
        legs = h < -.73
        joints[legs] = 4 + (side[legs] > 0)
    return np.rint(np.column_stack([x, y, z])*1000), joints


def bake(name, digest, row, column):
    actor = row%4
    points, faces, colors = source(name, digest)
    shell = actor >= 2 and name != 'tea_cosy'
    if shell:
        xyz, f, uv, tile = plush_shell(name, points, faces, colors, body_profile(actor))
        joints = np.zeros(len(f),dtype=int)
    else:
        # The game already supplies footwear and a collar. Do not keep
        # detached imported soles or the bottom of the bonnet's human cape.
        if name in ('edamame','night_market','outrun'):
            faces = faces[points[faces,2].mean(1) > -1.285]
        if name == 'mignonette':
            # Both puffs are rebuilt on the native arms so the raised cuff travels with Helen.
            faces = faces[np.max(abs(points[faces,0]),axis=1)<.216]
        if name == 'soubrette':
            # Keep the fitted bodice and pastel skirt above the source stockings.
            faces = faces[points[faces,2].mean(1) > -.91]
        if name == 'tea_cosy':
            faces = faces[points[faces,2].mean(1) > .164]
        v, f = reduce_mesh(points, faces, [2900, 2500, 2100, 2100][actor])
        xyz, joints = fit(name, actor, v, f)
    a, b, c = xyz[f].transpose(1, 0, 2)
    normals = np.cross(b-a, c-a)
    smooth = np.zeros_like(xyz)
    for corner in f.T:
        np.add.at(smooth, corner, normals)
    lengths = np.linalg.norm(smooth, axis=1)
    smooth = np.rint(32767*smooth/np.maximum(lengths[:, None], 1))
    smooth[lengths == 0] = [0, 32767, 0]
    valid = np.linalg.norm(normals, axis=1) > 0
    if shell:
        u, t = np.rint(uv*4095).astype('uint32').T
        packed = u | (t << 12) | 0xff000000
    else:
        mapping, f, packed, tile = unwrap(v, f[valid], points, colors, faces, name not in ('downpour','tea_cosy','gridlock'))
        xyz, smooth = xyz[mapping], smooth[mapping]
        joints = joints[valid]
        valid = np.ones(len(f), dtype=bool)
    sheet.paste(tile, (column*512, row*512))
    print('🧵' , name, len(faces), '→', valid.sum(), flush=True)
    for joint in range(6):
        ids, indices = np.unique(f[valid & (joints == joint)], return_inverse=True)
        records = np.column_stack((xyz[ids], smooth[ids], packed[ids] & 65535, packed[ids] >> 16))
        yield (struct.pack('<II', len(ids), indices.size) + records.astype('<i2').tobytes()
               + indices.astype('<u2').tobytes() + bytes(2*(indices.size%2)))


sources = Path('scripts/wardrobe.sha256').read_text().splitlines()
sheet = Image.new('RGB', (2560, 4096))
chunks = []
for i, line in enumerate(sources):
    sha, key = line.split()
    if sha == 'retired':
        # A retired look keeps its six empty wardrobe rows so later slot
        # offsets, thumbnails and saves never move. It stays a tombstone in
        # web/looks-retired.js and is never baked again.
        chunks.extend(struct.pack('<II', 0, 0) for _ in range(6))
        print('🧵', key, 'retired', flush=True)
        continue
    chunks.extend(bake(key, sha, i//5, i%5))
assert len(chunks) == 240
offsets = np.cumsum([964, *map(len, chunks)], dtype='<u4')
assert offsets[-1] <= 2*1024*1024, offsets[-1]
Path('web/wardrobe.bin').write_bytes(offsets.tobytes() + b''.join(chunks))
sheet.save('web/wardrobe.webp', quality=92, method=5)
