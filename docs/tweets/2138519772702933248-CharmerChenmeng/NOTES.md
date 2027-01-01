# Notes — the OpenAssets CC0 library: 2,736 packs, 190K+ files, free for commercial use

Source: https://x.com/CharmerChenmeng/status/2138519772702933248

## 01 — Separate character PNGs, 3D models, scenes and sounds by format

- OpenAssets advertises 190K+ game asset files at `openvfx.ai/zh/assets/` and claims CC0 with no attribution required. (01)
- The transparent character row shows six PNG examples, including a bear in an apron holding a baguette. (01)
- The six GLB previews show a fox, a cat, a robot, a balloon, a tree with a door and a glossy red apple on a pastry base. (01)
- Six fantasy scene PNGs appear in two rows of three. A lantern hangs in a stone arch above clouds in the top middle scene. (01)
- The interface sound strip lists six WAV examples, including a wooden button, a light tap and a sliding drawer. (01)

Brightwick action: For the next GLB candidate, propose requiring a source page and a matching licence statement before adding its hash to `scripts/openvfx.py`. Flag the candidate if either is missing. (01)

## Applying this here

- `post.txt` supplies the 2,736-pack count and commercial-use claim. Neither appears on the panel. Licence claims remain unverified. (01)
- Brightwick’s asset rule calls for checking OpenVFX before creating assets and verifying licence and fit for each selection. (01)
- `scripts/openvfx.py` pins hashes for six GLB props from two packs. Its hash check detects changed files but cannot establish permissions. (01)
- `scripts/openvfx-check.cjs` checks room transitions and compares renders with and without `openvfx.bin` in the greenhouse, camp, lake and mine. It does not test PNG transparency or WAV playback. (01)
