"""Bake Wardrobe rest poses into Brightwick's six rigid joints per walker."""
import gzip
import hashlib
import json
from pathlib import Path
import struct
import urllib.request

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree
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


def fit(name, actor, points, faces):
    # Wardrobe uses the collar as origin and Z up. Brightwick uses feet and Y up.
    x, depth, height = points.T
    neck = [1.06, 1.01, .392, .435][actor]
    scale = [.69, .66, .405, .34][actor]
    if name in ('sunbreak', 'apiary'):
        scale = .265
    y = neck + height*scale
    z = -depth * [1.23, 1.25, 1.65, 1.27][actor]
    if actor == 2:
        z += .028
        if name == 'thermocline':
            z -= np.clip(height*1.2, 0, .35)
        if name == 'counterlight':
            y = np.maximum(.045, neck + height*.38)
    if actor == 1:
        z += .024
    x = x * [1.04, .98, 1.05, .93][actor]
    if name == 'tea_cosy':
        x, y, z = x*1.52, .66 + height*.86, z*1.94
        # Spread the hanging braids outside the eye line.
        x += np.sign(x)*np.clip((.18-height)*1.6, 0, 1)*.19
    if name == 'outrun':
        z -= np.clip(height*1.1, 0, .38)
    if name == 'apiary':
        # Lift the brim above Harry's ears.
        y += np.clip(height/.32, 0, 1)*.32
    if actor == 3 and name in ('tall_story', 'fairlead', 'apiary'):
        x = np.sign(x)*np.where(abs(x) > .18, .18 + (abs(x)-.18)*.49, abs(x))
    if actor == 0:
        # Bring the long dropped shoulders back over the existing hands.
        x = np.sign(x)*np.where(abs(x) > .22, .22 + (abs(x)-.22)*.51, abs(x))
    if actor == 3 and name in ('tall_story', 'fairlead', 'apiary'):
        # Harry waves with his right paw.
        y += np.clip((x-.14)*1.8, 0, .244)*np.clip(-height*3, 0, 1)
    if actor < 2:
        y = np.maximum(y, .018)
    centers = points[faces].mean(1)
    side, _, h = centers.T
    joints = np.zeros(len(faces), dtype=int)
    if name == 'tea_cosy':
        joints[:] = 1
    else:
        arms = (abs(side) > .215) & (h > -.66) & (h < -.035)
        if name not in ('sweetpea', 'wisteria', 'limonaia', 'fresco'):
            joints[arms] = 2 + (side[arms] > 0)
        if name in ('edamame', 'outrun', 'reissue', 'downpour', 'night_market'):
            legs = h < -.73
            joints[legs] = 4 + (side[legs] > 0)
    return np.rint(np.column_stack([x, y, z])*1000), joints


def bake(name, digest, actor):
    points, faces, colors = source(name, digest)
    v, f = reduce_mesh(points, faces, [2900, 2500, 2100, 2100][actor])
    rgb = colors[cKDTree(points).query(v)[1]]
    xyz, joints = fit(name, actor, v, f)
    a, b, c = xyz[f].transpose(1, 0, 2)
    normals = np.cross(b-a, c-a)
    smooth = np.zeros_like(xyz)
    for column in f.T:
        np.add.at(smooth, column, normals)
    lengths = np.linalg.norm(smooth, axis=1)
    smooth = np.rint(32767*smooth/np.maximum(lengths[:, None], 1))
    smooth[lengths == 0] = [0, 32767, 0]
    valid = np.linalg.norm(normals, axis=1) > 0
    print('🧵', name, len(faces), '→', valid.sum(), flush=True)
    for joint in range(6):
        ids, indices = np.unique(f[valid & (joints == joint)], return_inverse=True)
        records = np.column_stack((xyz[ids], smooth[ids], rgb[ids, 0]+256*rgb[ids, 1], rgb[ids, 2]))
        yield (struct.pack('<II', len(ids), indices.size) + records.astype('<i2').tobytes()
               + indices.astype('<u4').tobytes())


sources = Path('scripts/wardrobe.sha256').read_text().splitlines()
chunks = []
for i, line in enumerate(sources):
    sha, key = line.split()
    chunks.extend(bake(key, sha, i//5))
assert len(chunks) == 120
offsets = np.cumsum([484, *map(len, chunks)], dtype='<u4')
Path('web/wardrobe.bin').write_bytes(offsets.tobytes() + b''.join(chunks))
