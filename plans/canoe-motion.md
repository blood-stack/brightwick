# Natural canoe paddling on Star Lake

Keep each paddle in the family's hands as the canoe turns. Measure the
current gaps, replace the separate arm and paddle motions with one seated
stroke, then check the full scene on phones and desktop.

## Contract

Baseline 15bc3ae. See the [measurements](../docs/postmortem/2027-01-01-canoe-motion.md).
Any of the four can lead. Kevin and Helen wave from shore. Filippe (2)
paddles on the left at the stern. Harry Pawter (3) paddles on the right at
the bow. Harry releases his left paw to answer once, keeping his right paw
on the shaft. Keep the 20-second host clock, opposite 1.6-second cycles,
route, camera, outfits, Photo, Replay, Done, saved state and reduced motion.
Use the existing meshes and sounds. Leave the shared rig, network, assets,
Wasm, release version and all unrelated work unchanged.

| Local reference | Reuse |
|---|---|
| `brightwickcore/character_pets.blood`, `brightwickcore/character.blood` | Dressed paw and flipper centres, shoulder pivots |
| `brightwickcore/canoe.blood` | Shaft along local +Z, blade at the far end |
| `web/swim-motion.js`, `tests/swim-motion.mjs` | Rigid transforms, timed contacts and independent joint checks |
| `web/scene.js`, `web/bench.js` | Column-major matrices and seated hips |

## Cards

Work serially in the current checkout on main. Each card depends on the
previous one. The lead reviews all diffs and commits the regression, fix,
check script, incident and plan together as
`fix(canoe): keep paws and flippers on the paddles through each stroke`.

- [x] **stroke-regression** — Edit `tests/canoe.mjs`. Run the existing scene
  with its Wasm and wardrobe. Measure both hand centres against fixed shaft
  stations, shoulders, tip direction, travel, shore response, and final lift.
  Check the whole loop every 10 ms, all leaders and all eleven looks.
  `node tests/canoe.mjs` must expose the original gaps and jumps first.
- [x] **natural-stroke** — Edit `web/canoe.js` and `web/canoe-motion.js`.
  Calculate rigid seats, torso, jacket, limbs and paddle in the hull frame.
  Use continuous catch, pull, exit and recovery with a short torso lean.
  Ease into paddling and raise both blades at the finish. Synchronize
  ripples and slosh to downward water crossings. Keep the remaining grip
  during the wave and ease the other back. `node tests/canoe.mjs` exits 0.
- [x] **playtest** — Add `scripts/check-canoe.mjs` with dry run and plain
  output, update `docs/smoke-tests.md`, the incident and this plan.
  `node scripts/check-canoe.mjs` and `pnpm test` must exit 0. Inspect
  push-off, both stroke halves, a turn, the wave and final photo at
  1280×720, 390×844 and 568×320. The lead verifies production after push.

## Worker prompt

- **Target** — One card at a time. Measure the dressed rig and solve fixed
  grip contacts. Use the Wasm scene and independent Node assertions as judge.
- **Success Criteria** — Each card passes its check after integration.
  Maximum grip error 2 cm, attached shoulders, no flip or abrupt regrip.
- **External Context** — Read the contract, reference table and card files.
- **Optimized Prompt** — [Template](../prompts/canoe-motion-worker.md).
  Set `{{card}}` to the matching card name in the commands below.
- **Adapter Notes** — Commands for delegated runs only, unexecuted by default.
- **Eval Set** — Include mixed wardrobes, late join, repeated frames, replay,
  reduced motion and one wave. Check moving shots as well as the final still.
- **Optimization Log** — Test hand centres and travel in the boat's frame.
  Height alone missed the defect. Avoid a global rig or asset change.
- **Residual Risks** — Check sleeves, rails, seated hips and early or late
  waves. Roll back the scoped change together if verification fails.

```sh
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/canoe-motion-worker.md. Set {{card}} to stroke-regression.'
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/canoe-motion-worker.md. Set {{card}} to natural-stroke.'
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/canoe-motion-worker.md. Set {{card}} to playtest.'
```

## Evidence

Baseline canoe, Star Lake and release fingerprint checks passed. The
measured grip and wave failures are in the incident above.

### Review

- `node tests/canoe.mjs` first failed on Harry's wave, then on the original
  0.921 m maximum grip error. With the new motion the largest error was
  below 0.001 mm. Both sleeves follow the shaft except Harry's waving paw.
- The first visual pass showed the low final pose behind the shore party.
  A new assertion caught the downward blade angle. The raised tips now
  finish at 0.787 m and 0.838 m. The camera and route remain unchanged.
- `node scripts/check-canoe.mjs`, its dry run, `pnpm test` (60 scripts) and
  `node scripts/prepare.mjs --vercel --dry-run` passed on an isolated export
  of e69f1c0 plus this fix. Concurrent fishing changes and local assets were
  excluded. The next change on main added only visibility planning docs.
- Blood Browser failed the first WebGL draw. Chrome rendered nine controlled
  frames at each of the three target sizes, including imported outfits at
  390×844. The string lights and chairs still pass in front during the
  existing route. See [smoke checks](../docs/smoke-tests.md) for reproduction.
- The playback review exposed a shoe crossing the shaft on Harry's pull.
  `checkFeet` failed on that pose. Tucking his feet inboard kept the nearest
  sampled shoe vertex more than 26 mm from the shaft centre.

### Live verification

- [x] Pushed f8ff4e2 to main. Vercel reported that SHA ready on
  [Brightwick](https://brightwick-hp.vercel.app/). Nine production assets
  matched the tested build byte for byte. The browser check rendered all
  27 frames again from the live site on High without WebGL errors.
- [x] Verified the same files on local, Wi-Fi and Tailscale routes from
  an isolated preview. Shared the play instructions and verified links.
  The local review clip covers all 20 seconds at 25 frames per second.
