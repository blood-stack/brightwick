"""Pack the two Poly Haven CC0 glTF exports into Brightwick's model layout."""
import json
import struct
import subprocess
import sys
from pathlib import Path

source = Path(sys.argv[1])
textures = []
with Path('web/camp-detail.bin').open('wb') as output:
    for slot, name in enumerate(['stone_fire_pit', 'wooden_bucket_01']):
        doc = json.loads((source / (name + '_1k.gltf')).read_text())
        data = (source / doc['buffers'][0]['uri']).read_bytes()
        textures.append(source / 'textures' / (name + '_diff_1k.jpg'))

        def stream(index, fmt):
            accessor = doc['accessors'][index]
            view = doc['bufferViews'][accessor['bufferView']]
            start = view.get('byteOffset', 0)
            assert view['byteLength'] == accessor['count'] * struct.calcsize(fmt)
            return struct.iter_unpack(fmt, data[start:start + view['byteLength']])

        vertices = bytearray()
        indices = []
        for node in doc['nodes']:
            primitive, = doc['meshes'][node['mesh']]['primitives']
            attrs = primitive['attributes']
            base = len(vertices) // 36
            indices.extend(base + i for i, in stream(primitive['indices'], '<H'))
            dx, dy, dz = node.get('translation', [0, 0, 0])
            for (x, y, z), normal, (u, v) in zip(stream(attrs['POSITION'], '<3f'),
                    stream(attrs['NORMAL'], '<3f'), stream(attrs['TEXCOORD_0'], '<2f'), strict=True):
                vertices.extend(struct.pack('<8f4B', x+dx, y+dy, z+dz, *normal,
                                            (u+slot)/2, v, 255, 255, 255, 24))
        output.write(struct.pack('<II', len(vertices)//36, len(indices)))
        output.write(vertices)
        output.write(struct.pack(f'<{len(indices)}I', *indices))
subprocess.run(['convert', *textures, '-resize', '512x512', '+append', '-quality', '90',
                'web/camp-detail.jpg'], check=True)
