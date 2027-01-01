"""Shape the 20 fitted garments without repacking their UV charts or joint indices."""
from pathlib import Path
import argparse
import subprocess

import numpy as np


def profile(name, p):
    """Millimetres in the rest pose. Use the same deformation across UV and joint cuts."""
    x, y, z = p.T
    angle = np.arctan2(x, z)
    radius = np.hypot(x, z)

    def band(center, width):
        return np.exp(-((y-center)/width)**2)

    def flare(waist, hem):
        return np.clip((waist-y)/(waist-hem), 0, 1)**1.5

    def pleat(count, bias=0):
        return np.cos(angle*count + bias)

    # Keep the upper hood clear of the face and the cuffs above the hands.
    if name == 'outrun':
        dr = 11*band(748,74) - 6*band(659,26) + 4*band(365,85)*pleat(8)
    elif name == 'reissue':
        dr = 13*band(812,68) - 6*band(722,26) + 7*band(466,66)
    elif name == 'gridlock':
        dr = 10*band(610 + 48*np.sin(angle),65) + 5*band(889,95)*pleat(6)
    elif name == 'downpour':
        dr = 9*band(761,43) + (9+5*pleat(12))*flare(570,175)
    elif name == 'night_market':
        dr = 11*band(448,114) + 7*band(621,30) + 5*band(929,70)*pleat(4)
    elif name == 'sweetpea':
        dr = (8+10*pleat(8))*flare(783,449) - 5*band(764,32)
    elif name == 'edamame':
        dr = 12*band(918,54) + 8*band(410,72) + 4*band(575,34)
    elif name == 'limonaia':
        dr = (10+9*pleat(10,.4))*flare(735,208) + 7*band(744,18)
    elif name == 'fresco':
        dr = (7+10*pleat(9,y*.005))*flare(737,239) + 6*band(640,26)
    elif name == 'wisteria':
        dr = (9+11*pleat(12,y*.003))*flare(720,95) + 5*band(750,28)
    elif name == 'tea_cosy':
        # The fitted piece is the spiral bonnet, attached to the head joint.
        dr = band(966,115)*(6+5*np.cos(y*.104-angle)) + 6*band(882,20)
    else:
        # Rounded welts, padded baffles and vertical ribs follow the plush shells.
        hem, neck = (170,432) if name in SEAL else (233,478)
        middle = (neck+hem)/2
        body = band(middle,91)
        details = {
            'counterlight': 6*body*pleat(12) + 5*band(middle,75),
            'thermocline': 8*band(middle+14,49) + 5*band(hem+43,20),
            'faceoff': 8*band(middle-46,20) + 6*band(middle+41,29),
            'cold_front': 9*band(middle+32*np.sin(angle),27),
            'swerve': 9*band(middle+46*np.sin(2*angle),39),
            'tall_story': body*(5+4*pleat(16)),
            'apiary': 9*band(middle+32,25) + 6*band(middle-36,26),
            'sunbreak': body*(6+5*pleat(10)) + 5*band(middle,18),
            'fairlead': 9*band(neck-85+36*np.abs(np.sin(angle)),19),
        }
        dr = 8*band(hem+14,13) + 5*band(neck-31,17) + details[name]

    # Fade near the centerline and limit movement of fabric near the spine.
    scale = dr/np.maximum(radius, 110)
    depth = np.clip((240-abs(z))/28,0,1) if name in JACKETS else 1
    return np.column_stack([x*(1+scale),y,z*(1+scale*depth)])


SEAL = {'counterlight','thermocline','faceoff','cold_front','swerve'}
JACKETS = {'outrun','reissue','gridlock','night_market'}


def tailor(source):
    result = bytearray(source)
    offsets = np.frombuffer(result, '<u4', 121)
    names = [line.split()[1] for line in Path('scripts/wardrobe.sha256').read_text().splitlines()]
    if len(names) != 20 or offsets[0] != 484 or offsets[-1] != len(source):
        raise ValueError('Expected the v3.11 five-look pack for each walker')
    for row, offset in enumerate(offsets[:-1]):
        count = int.from_bytes(result[offset:offset+4], 'little')
        if not count:
            continue
        data = np.frombuffer(result, '<i2', count*8, offset+8).reshape(-1,8)
        position = data[:,:3].astype(float)
        name = names[row//6]
        data[:,:3] = np.rint(profile(name, position))
        # Inverse transpose of the local deformation keeps smooth normals across cuts.
        jacobian = np.stack([(profile(name, position+d)-profile(name, position-d))*.5
                             for d in np.eye(3)], axis=1)
        normals = np.linalg.solve(jacobian, data[:,3:6,None])[...,0]
        data[:,3:6] = np.rint(normals*(32767/np.linalg.norm(normals,axis=1))[:,None])
    return bytes(result)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='compare with the pinned input without writing')
    parser.add_argument('--plain', action='store_true')
    args = parser.parse_args()
    path = Path('web/wardrobe.bin')
    original = subprocess.check_output(['git','show','039d2d0:web/wardrobe.bin'])
    pack = tailor(original)
    if args.check:
        if pack != path.read_bytes():
            raise SystemExit('Rebuild web/wardrobe.bin with python3 scripts/garment_profiles.py')
    else:
        path.write_bytes(pack)
    print('' if args.plain else '🧵 ', 'Checked' if args.check else 'Shaped', '20 fitted outfits', sep=' ')
