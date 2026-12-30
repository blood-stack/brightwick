"""Pack the CC0 surface layers used by web/renderer.js. Requires curl and ImageMagick."""
from hashlib import md5
from io import BytesIO
import json
from pathlib import Path
from subprocess import check_output, run
from tempfile import TemporaryDirectory
from zipfile import ZipFile

layers = """snow_02 pine_bark fir_tree_01 coated_pine oak_wood_planks brick_wall_001
cobblestone_02 dark_rock rough_linen knitted_fleece Ice001 grass_ground farm_soil
roof_slates_02 gravel brown_leather""".split()


def get(url):
    return check_output(['curl', '-fsSL', '--max-time', '60', url])


def source(name):
    if name == 'Ice001':
        archive = get('https://ambientcg.com/get?file=Ice001_1K-JPG.zip')
        with ZipFile(BytesIO(archive)) as z:
            return z.read('Ice001_1K-JPG_Color.jpg')
    files = json.loads(get('https://api.polyhaven.com/files/' + name))
    item = files['twig_diff' if name == 'fir_tree_01' else 'Diffuse']['1k']['jpg']
    data = get(item['url'])
    if md5(data).hexdigest() != item['md5']:
        raise ValueError('Checksum mismatch for ' + name)
    return data


with TemporaryDirectory() as folder:
    args = ['convert']
    for i, name in enumerate(layers):
        print(f'{i+1}/{len(layers)}  {name}', flush=True)
        file = Path(folder) / (name + '.jpg')
        file.write_bytes(source(name))
        args.extend(['(', file, '-resize', '384x384!', '-colorspace', 'Gray',
                     '-contrast-stretch', '1%x1%', ')'])
    run([*args, '-append', '-strip', '-quality', '87', 'web/world-textures.jpg'], check=True)
