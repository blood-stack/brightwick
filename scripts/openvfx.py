"""Bake pinned OpenVFX CC0 triangle lists into Brightwick's 36-byte vertex format."""
import hashlib
import json
import math
import struct
import subprocess
from pathlib import Path

# Order matches the six slots in brightwickcore/openvfx.blood.
sources = [
    ('cc43-brass-storm-hurricane-lantern.glb', '323a3dcc14084ddd8e50a98eba6160eb2cfbc6ad2d0d2b94ea552765916a2557'),
    ('cc43-bentwood-patio-bistro-chair.glb', '5b733b28068cbcb8cd3530c6222c918eaed6b8f07a999bbe33c852f26b971e77'),
    ('cc43-string-bulb-festoon-poles.glb', '3a39cb62e84eca50a93fabe6c14fe5e48df34031a722a9a99bedc77aa4e1db7e'),
    ('gh43-cedar-potting-workbench.glb', '14ff7136fa466a819933197cec13354567a7fb0c4cbc953a1482539a9434b229'),
    ('gh43-copper-longspout-watering-can.glb', 'e237c81c394319d5381acac67e3e6d3f0192a86fbcd322bb8acdbe3aa9dfbc9d'),
    ('gh43-terracotta-pot-stack.glb', 'f3280393da4596f198ae1ecb8aa114637983686f246f74cd1be1498002f8cc14'),
]


def primitives(name, digest):
    pack = 'camping-cafe' if name.startswith('cc') else 'botanical-greenhouse'
    url = f'https://openvfx.ai/assets/files/hexp43-3d-cozy-{pack}/{name}'
    raw = subprocess.check_output(['curl', '-fsSL', url])
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f'Unexpected source revision: {name}')
    end = 20 + struct.unpack_from('<I', raw, 12)[0]
    doc = json.loads(raw[20:end])
    data = raw[end+8:]

    def stream(index, fmt):
        view = doc['bufferViews'][doc['accessors'][index]['bufferView']]
        start = view.get('byteOffset', 0)
        return list(struct.iter_unpack(fmt, data[start:start+view['byteLength']]))

    for p in doc['meshes'][0]['primitives']:
        attrs = p['attributes']
        vertices = list(zip(*(stream(attrs[k], '<3f') for k in ('POSITION', 'NORMAL', 'COLOR_0')), strict=True))
        yield doc['materials'][p['material']]['name'], [vertices[i] for i, in stream(p['indices'], '<H')]


def bake(slot, source):
    output = bytearray()

    def add(rows, scale, shift=(0, 0, 0), glow=False, upright=False):
        for pos, normal, color in rows:
            if upright:  # Rotate the bentwood loops from the ground plane into the seat back.
                pos = pos[0], -pos[2], pos[1]
                normal = normal[0], -normal[2], normal[1]
            xyz = [v*s+t for v, s, t in zip(pos, scale, shift)]
            n = [v/s for v, s in zip(normal, scale)]
            rgb = [round(255 * min(1, max(0, c))**(1/2.2)) for c in color]
            output.extend(struct.pack('<8f4B', *xyz, *(v/math.hypot(*n) for v in n), 0, 0, *rgb, 6 if glow else 0))

    for material, rows in primitives(*source):
        if slot == 0:
            # Opaque renderer. Let the warm flame show through the globe.
            if material == 'brass':
                add(rows[:330], (1.58, 1.58, 1.58), (0, -.30, 0))
                add(rows[330:], (1.22, 1.22, 1.22), (0, .246, -.398), upright=True)
            else:
                add(rows, (1.75, 3.1, 1.75), (0, -.596, 0), True)
        elif slot == 1:
            if material == 'fabric':
                add(rows, (1.55, 1.5, 1.48), (0, 0, -.106))
            else:
                # Drop the display plinth and mirror the single supplied leg.
                for x in (0, .496):
                    for z in (-.106, -.58):
                        add(rows[36:204], (1.55, 1.5 if z > -.5 else 2.55, 1.48), (x, 0, z))
                add(rows[204:], (1.55, 1.55, 1.45), (0, .91, -1.15), upright=True)
        elif slot == 2 and material.startswith('emissive'):
            # The source has one elongated bulb. Follow each room's existing sag curve.
            add(rows, (1, .31, 1), (-.068, -.5642, 0), True)
        elif slot == 3 and material == 'wood':
            # Split the solid base into four legs and keep the existing seed flats on the clear worktop.
            add(rows[72:], (1.18, .84, 1))
            for x in (-.8, .8):
                for z in (-.28, .28):
                    add(rows[36:72], (.08, .84, .16), (x, 0, z))
        elif slot == 4:
            # Turn toward local -X. The rose must meet the existing water stream.
            if material == 'copper':
                add(rows[36:204], (-2.39, 2.4, -2.4), (-.172, -.324, 0))
                add(rows[204:972], (-2.39, 2.4, -2.4), (-.267, .276, .611), upright=True)
                add(rows[972:], (-2.39, 1.64, -2.4), (-.172, -.29, 0))
            else:
                add(rows, (-2.39, 1.64, -2.4), (-.172, -.2956, 0))
        elif slot == 5:
            # Separate the bottom pot and rolled rim from the nested stack.
            add(rows[36:372], (2.76, 2.24, 2.76))
    assert output and len(output) % 108 == 0
    return output


body = bytearray()
offsets = [0]
for slot, source in enumerate(sources):
    body.extend(bake(slot, source))
    offsets.append(len(body)//36)
Path('web/openvfx.bin').write_bytes(struct.pack('<7I', *offsets) + body)
