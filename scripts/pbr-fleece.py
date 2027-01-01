"""Fit a random-access neural block codec to Poly Haven Knitted Fleece (CC0)."""
from hashlib import sha256
from pathlib import Path
import argparse
import subprocess
import numpy as np
from PIL import Image
import torch
from torch import nn

# https://polyhaven.com/a/knitted_fleece · colormass and Rico Cilliers
# https://polyhaven.com/license · CC0. No online fetch during play.
hashes = {
    'diff': '57992e183c24177e2dc5e1e6caa8e459cc06ce40e83d9ce24cd33c618e5ebae3',
    'nor_gl': 'c32b01beedd3869817b78491746fb848b7bc2bb5a51aa162df481d0ea9f958df',
    'arm': '2d7abe8d070b6a20cc52c120647b155627f794d92accd6d432a2bdabcb4d5e5d',
    'disp': '0c7cc115ae22e06674e63dec90df27fa1cfdc978f11341da0d5bd57a4ece65fd',
}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--fetch',action='store_true')
parser.add_argument('--train',action='store_true',help='refit the decoder instead of using the frozen inference table')
parser.add_argument('--check',action='store_true')
parser.add_argument('--plain',action='store_true')
args = parser.parse_args()
cache = Path('.blood/pbr')
cache.mkdir(parents=True,exist_ok=True)
torch.manual_seed(311)
torch.set_num_threads(4)


def read(key):
    path = cache/f'knitted_fleece_{key}_4k.jpg'
    if args.fetch and not path.exists():
        url = 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/4k/knitted_fleece/'+path.name
        subprocess.run(['curl','-fsSL','--max-time','90','-A','Brightwick (github.com/blood-stack/brightwick)',url,'-o',path],check=True)
    if not path.exists() or sha256(path.read_bytes()).hexdigest()!=hashes[key]:
        raise SystemExit(f'Check {path} against Poly Haven. Use --fetch for missing files.')
    return np.asarray(Image.open(path).convert('RGB').resize((4096,4096), Image.Resampling.LANCZOS))


def blocks(data):
    n = len(data)//2
    return torch.from_numpy(data.reshape(n,2,n,2,8).transpose(0,2,1,3,4).reshape(-1,32)).float()


def nearest(values, table):
    return (2*(values@table.T)-table.square().sum(1)).argmax(1)


def train(data):
    # An eight-bit index addresses a learned embedding. Compile all 256 possible
    # MLP outputs into a lookup table once, so a shader never has to run the net.
    decoder = nn.Sequential(nn.Embedding(256,16),nn.Linear(16,48),nn.SiLU(),nn.Linear(48,32))
    ids = torch.arange(256)
    opt = torch.optim.AdamW(decoder.parameters(),lr=.012)
    for step in range(800):
        batch = data[torch.randint(len(data),(2048,))]
        table = decoder(ids)
        loss = (table[nearest(batch,table.detach())]-batch).square().mean()
        opt.zero_grad()
        loss.backward()
        opt.step()
        if step%200==0:
            print('Training',step,'/ 800, loss',round(loss.item(),4),flush=True)
    return decoder(ids).detach()


def emit(name, data):
    path = Path('web/pbr-'+name+'.bin')
    if args.check:
        if path.read_bytes()!=data:
            raise SystemExit(f'Wrong encoded bytes in {path}')
    else:
        path.write_bytes(data)


print('Reading verified 4K maps' if args.plain else '🧵 Reading verified 4K maps',flush=True)
arm = read('arm')
# Diffuse RGB, roughness, OpenGL normal XY, AO, displacement. Textile is dielectric.
maps = np.concatenate([read('diff'),arm[:,:,1:2],read('nor_gl')[:,:,:2],arm[:,:,:1],read('disp')[:,:,:1]],axis=2)
data = blocks(maps)
mean = torch.tensor([85,76,63,159,127,128,229,122]).repeat(4)
scale = torch.tensor([30,30,30,29,18,22,20,27]).repeat(4)
data = (data-mean)/scale
if args.train:
    table = (train(data)*scale+mean).round().clamp(0,255).byte().numpy().tobytes()
else:
    table = Path('web/pbr-fleece.bin').read_bytes()[:8192]
codes = (torch.frombuffer(bytearray(table),dtype=torch.uint8).reshape(256,32)-mean)/scale


def encode(x):
    ix = torch.cat([nearest(chunk,codes) for chunk in x.split(16384)])
    mse = ((codes[ix]-x)*scale).square().mean()
    print(len(ix),'blocks, PSNR',round(float(10*torch.log10(255**2/mse)),2),'dB',flush=True)
    return ix.byte().numpy().reshape((int(len(ix)**.5),)*2)


coarse = np.stack([np.asarray(Image.fromarray(maps[:,:,i]).resize((512,512),Image.Resampling.BOX)) for i in range(8)],axis=-1)
tail = encode((blocks(coarse)-mean)/scale)
emit('fleece',table+np.pad(tail,4,mode='wrap').tobytes())
grid = np.pad(encode(data),4,mode='wrap')
for bundle in range(16):
    pages = []
    for page in range(bundle*4,bundle*4+4):
        y,x = divmod(page,8)
        pages.append(grid[y*256:y*256+264,x*256:x*256+264].tobytes())
    emit('yarn-'+str(bundle),b''.join(pages))
print('64 pages and coarse fallback verified' if args.check else '64 pages and coarse fallback written')
