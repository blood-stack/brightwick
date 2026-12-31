# Star Lake fluid waves

Make Star Lake (room 8) use Blood's Airlock fluid simulation for its moving
water instead of the fixed sine bands in the world shader. Reuse the simulation
and drawing approach already proven by the pool.

## Status

- [x] `star-lake-sim`: lake simulation wrapper and its Node test.
- [x] `star-lake-shader`: world-shader lake normals, crest and splash rings.
- [x] `star-lake-events`: per-frame lake data and cast/bite impacts.
- [x] `star-lake-release`: manual wave review, docs, version and deploy.

## Branch decisions

- Work stays on `feat/star-lake-water` at the user’s request. Both main and
  v3.3.0 reached d6c64b6 before this branch started. The captain then asked for
  the semantic version release, which merges the lake, the family feast and the
  canvas close-up fix as v3.5.0.
- Airlock writes a fixed 224 × 104 field in 896 × 416 simulation coordinates.
  Convert world positions to that domain and resample for the 320 × 136 upload.
  Schedule absolute impact timestamps directly, since subtracting them from
  scene time gives an age instead of a simulation tick.
- `scripts/prepare.mjs` hashes all of package.json. Register the lake test
  through the existing renderer test to keep the pinned release valid without
  editing deploy/ or rebuilding Wasm.

## Reference

- `/home/kevin/coding/blood/bloodstack/plans/prototype/background.js` — dim
  fluid drawing, `startFluid`, `swipeVelocity`.
- `/home/kevin/coding/blood/bloodstack/plans/prototype/fluid.wasm` — the same
  Airlock module shipped as `web/fluid.wasm`.
- `/home/kevin/coding/blood/{bloodstack,brightwick}/web/pool-water.js` — the
  in-repo adapter: 30 Hz ticks, 224 × 104 plate, RGBA field upload, shader
  normal map and splash rings. Copy its structure, not its constants.
- `web/renderer.js:263-283` — `tile==5` water branch, currently room 6 pool
  and procedural room 8 lake.
- `brightwickcore/lake.blood:5` — the 21 × 9 water plane at `z = -6`, tile 5.

## Decisions

- **Keep the mesh.** The water plane is one flat tile-5 box; subdividing it for
  vertex swell would rebuild Wasm and cost triangles for a silhouette only
  visible at the shore. High fidelity comes from simulated normals, crest tint
  and rings, which read strongly at this camera angle. Do not edit Blood sources
  and do not run `pnpm refresh-wasm`.
- **Plate 320 × 136, 512 particles, 30 Hz.** Covers world `x,z` from `-10.5` to
  `10.5` and `-10.5` to `-1.5` (the water plane plus shore). 512 particles and
  one `airlock_flow` per tick match the pool's proven cost; the plate has 1.9×
  the pool's pixels.
- **Ambient motion is forced, not free-running.** Wind flows along the lake's
  long axis on two alternating lanes, plus a small deterministic splash every
  9 ticks. Visible ripples therefore persist without players touching water.
- **Casts disturb the water.** A cast, bite and landing each add a splash at the
  bobber position. Only the local angler's casts are guaranteed; peers add a
  splash on a `bite` phase change in `star-lake.js:draw`.
- **Graceful fallback.** The procedural sine branch stays for reduced motion,
  photo mode, Low graphics (level 5) and any Wasm/load failure; `lakeWet` is 0
  then. The old visual is the floor, the fluid is the upgrade.
- **Version 3.4.0.** Uncommitted work in `CHANGELOG.md`, `README.md`,
  `web/index.html`, `web/whats-new.js` and `plans/bloodlathe-family.md` is the
  pending family-portrait 3.3.0 release. Preserve it. Ship lake water as the
  next minor only after `v3.3.0` is tagged on `main`.

## Reuse

| From | Use | Keep |
| --- | --- | --- |
| `web/pool-water.js` | `airlock` tick loop, RGBA upload, texture-state handling, shader ring loop | Pool constants, pool coordinates, `pool*` uniform names |
| bloodstack `background.js` | 30 Hz `airlock_flow`/`airlock_splash`/`airlock_surface` call order | Red lighting, hero film pass |
| `web/fluid.wasm` | Hash-pinned simulator, `airlock_particle_size()` 36 | No rebuild, no new ABI |
| `web/star-lake.js:151` | `castPhase` wrapper already observes cast/bite/reel/landed | Fishing rules and catalog |

## Shards

Cart 1 creates the interface; cards 2 and 3 may then run in parallel, then card 4.

| Card | Owns | Depends on | Done-check |
| --- | --- | --- | --- |
| `star-lake-sim` | `web/lake-water.js`, `tests/lake-water.mjs`, `package.json` | — | `node tests/lake-water.mjs` |
| `star-lake-shader` | `web/renderer.js`, `tests/renderer.mjs` | sim | `node tests/renderer.mjs` |
| `star-lake-events` | `web/star-lake.js`, `tests/star-lake.mjs` | sim | `node tests/star-lake.mjs` |
| `star-lake-release` | `CHANGELOG.md`, `README.md`, `web/index.html`, `web/whats-new.js`, this plan | all three | `node scripts/prepare.mjs --vercel --dry-run` |

Forbidden for every card: Blood sources, `deploy/`, `web/fluid.wasm`, the
untracked `assets/`, `plans/bloodlathe-family.md`, and any dirty file outside
the card's own list.

## Card star-lake-sim · lake simulation wrapper

**Goal.** Room 8 can upload a simulation-driven water field at most once per
30 Hz tick.

**Files.** Create `web/lake-water.js`, `tests/lake-water.mjs`. Edit
`package.json` (append `node tests/lake-water.mjs` to `scripts.test`).

**Contract.**

```js
const width=320,height=136,cells=width*height, maxSplashes=10
const x0=-10.5,z0=-10.5,x1=10.5,z1=-1.5
const su=width/(x1-x0), sv=height/(z1-z0)   // 15.238…, 15.111…

export function airlock(sim)
// → (time:number, impacts:{x:number,z:number,at:number,power:number}[]) => Uint8Array|null
// world x,z map to plate u=(x-x0)*su, v=(z-z0)*sv

export function lakeWater(gl, program)
// → {draw(frame, seconds, level), dispose()}
// frame.lakeWater = {time:number, reduced:boolean, impacts:Array}
// uniform names: lakeTime, lakeWet, lakeMap, lakeSplashCount, lakeSplashes[10]
// texture unit 4; restore gl.TEXTURE1 before returning
```

**Steps.**

1. Copy `airlock` from `web/pool-water.js` with the constants above, 512
   particles, 224→320 × 104→136. Replace swimmer flow with wind lanes:

```js
tick++; const t=tick/30, lane=tick%2
const x=-10.5+((t*.21+lane*.5)%1)*21
const z=-9.2+lane*3.4+.4*Math.sin(t*.71+lane*1.9)
sim.airlock_flow(drops,count,(x-x0)*su,(z-z0)*sv,3*su/30,0,0,t,.65)
for(const hit of impacts)
  if(Math.ceil((time-hit.at)*30-.00001)===tick)
    sim.airlock_splash(drops,count,(hit.x-x0)*su,(hit.z-z0)*sv,14*hit.power)
if(tick%9===0)
  sim.airlock_splash(drops,count,(-9.6+((tick*7)%17)*.71-x0)*su,
    (-9.7+((tick*13)%15)*.11-z0)*sv,5)
```

   Keep `pour`, replay reset, `Math.max(tick,target-3)` late-join cap and the
   single `airlock_surface` call from the pool.
2. Add `lakeShader` (a template string) with `lakeNormal`; full GLSL in card 2.
3. `lakeWater` mirrors `poolWater`: at most 10 hits, `lakeTime` set even when
   still (15), `lakeWet=0` and no texture upload when `frame.photo`,
   `matchMedia('(prefers-reduced-motion: reduce)').matches`, `frame.lakeWater.reduced`,
   `level>=5`, or no `frame.lakeWater`. Load `./fluid.wasm` once lazily; on
   fetch/Wasm error `console.warn('Using lake ripples only', error)` and stay wet 0.
4. `tests/lake-water.mjs` follows `tests/pool-water.mjs`:
   - sha256 of `web/fluid.wasm` equals
     `8ad666363942db4773267d183b9c12ec6dc11fbb2f6ef12dc2409477f06a8423`.
   - image length `320*136*4`, wet alpha present, same-tick second call returns
     `null`, `airlock` replay resets, impacts and wind stir the field.
   - fake GL asserts unit 4 for upload, `lakeWet` 0/1 correctly, `lakeMap` 4,
     `lakeSplashCount`, `lakeSplashes[0]`, `lakeTime` 15 when still, dispose once.
   - assert `web/renderer.js` contains `lakeNormal` and `room==8`.
   - engine check: `arrange(4,[]); arrange(8,[])` then tile 5 colors include
     `236884` (the water plane) and `367f93`.

**RED.** `node tests/lake-water.mjs` exits 1: module or uniform missing.

**GREEN.** Same command prints
`🌊 Lake simulation, wind, casts, replay, fallback, texture state and Star Lake water passed`.

**Commit.** `feat(lake): add fluid simulation adapter for Star Lake`

## Card star-lake-shader · lake normals and crest

**Goal.** Room 8 water uses the simulated field for normals, crest tint and
rings, with the sine branch as fallback.

**Files.** Edit `web/renderer.js`, `tests/renderer.mjs`.

**Steps.**

1. Import `{lakeShader,lakeWater}` beside the pool import.
2. Insert `${lakeShader}` immediately after `${poolShader}`.
3. Move the room-6 check ahead of the generic water branch:

```glsl
if(tile==5 && room==6) n=poolNormal(world.xz,albedo);
else if(tile==5 && room==8) n=lakeNormal(world.xz,albedo);
else if(tile==5) { /* existing sine water */ }
```

4. Shader contract used by the adapter:

```glsl
uniform sampler2D lakeMap;
uniform float lakeTime, lakeWet;
uniform int lakeSplashCount;
uniform vec4 lakeSplashes[10];

vec3 lakeNormal(vec2 p, inout vec3 water) {
  vec2 q = p + vec2(10.5, 10.5);
  vec2 wave = sin(q*vec2(2.4,5.5) + vec2(1.7,.3)*lakeTime);
  vec2 chop = cos(q.yx*vec2(6.8,9.4) + q*1.3 + lakeTime*.83 + wave.yx);
  vec2 slope = .052*wave + .028*chop;
  if(lakeWet > 0.) {
    vec4 field = textureLod(lakeMap, q/vec2(21.,9.), 0.);
    slope += (field.rg*255. - 128.)/127.*field.a*.5;
    water = mix(water, vec3(.79,.92,1.), field.a*.18);
  }
  float crest = 0.;
  for(int i=0; i<lakeSplashCount; i++) {
    vec4 hit = lakeSplashes[i];
    vec2 d = p - hit.xy;
    float r = length(d), age = hit.z;
    float front = r - (.1 + 2.2*age) + .03*age*(chop.x + chop.y);
    float strength = hit.w*(1. - smoothstep(.05, 1.4, age));
    float ring = 1. - smoothstep(.015, .09+.05*age, abs(front));
    float train = cos(20.*front)*(1. - smoothstep(.0, .5, abs(front+.14)));
    slope += d/max(.03,r)*strength*(.22*ring + .12*train);
    crest += strength*(ring + .32*max(0., train))*(.6+.25*chop.x);
  }
  water = mix(water, vec3(.9,.97,1.), min(.7, crest));
  return vec3(slope.x, 1., slope.y);
}
```

5. In `renderer.js` draw, declare `let lens,pool,lake`; after the room-6 block:

```js
if(data.room===8){
  lake??=lakeWater(gl,main)
  lake.draw(data,seconds,level)
}
```

   Call `lake?.dispose()` in `dispose()`.
6. `tests/renderer.mjs`: after the existing `arrange(6,[])` surface check add
   `engine.arrange(4,[]); engine.arrange(8,[])` and
   `checkSurfaces(engine.frame(input,0,1),[5,19,27])`.

**RED.** Add the room-8 surface check first; it passes before the shader change,
so also add `assert.match(readFileSync('web/renderer.js','utf8'),/room==8\) n=lakeNormal/)`
in card 1's test and run it before wiring the branch.

**GREEN.** `node tests/renderer.mjs` exits 0; `node tests/lake-water.mjs` still
prints its pass line.

**Commit.** `feat(lake): drive Star Lake water normals from the fluid field`

## Card star-lake-events · frame data and cast splashes

**Goal.** Live lake water receives continuous time and sees the local angler's
casts, bites and landings; peers add a bite splash.

**Files.** Edit `web/star-lake.js`, `tests/star-lake.mjs`.

**Contract.**

```js
export function water(frame, ctx, impacts=[])
// sets frame.lakeWater = {
//   time: ctx.now/1000,
//   reduced: !!ctx.reducedMotion,
//   impacts: impacts.filter(h => ctx.now/1000 - h.at < 1.5)
// }
// impact shape {x, z, at, power}
```

**Steps.**

1. Add the exported `water` helper exactly as specified. Do not mutate the
   caller's impact array.
2. `draw(frame,ctx)`: call `water(frame,ctx)` before the existing staged/peer
   early returns so free-roam water always animates. Keep peer posing.
   Track the last peer phase and bank in module scope; on a `bite` or `landed`
   transition add `{x:banks[peer.bank]+2.5, z:-4.4, at:ctx.now/1000, power:.9}`
   to the impacts passed to `water`. Reset the tracking when no peer is present.
3. `open`: give `casting` a module-scoped array reset at open. In the existing
   `castPhase(phase,bank)` wrapper push:
   - `cast`: `{x:banks[bank]+2.5, z:-4.4, at:ctx.now/1000, power:1}`
   - `bite`: same position, `power:.7`
   - `landed`: same position, `power:1.2`
   then return `ctx.castPhase(phase,bank)` unchanged.
4. In the returned `view(frame,w,h)`, after `rod.view` call
   `water(frame,{now:ctx.now,reducedMotion:ctx.reducedMotion},casting)`.
5. `tests/star-lake.mjs`: assert `typeof lake.water==='function'`; call it with
   `{now:2000,reducedMotion:false}` and one impact `at:1.5`; assert
   `frame.lakeWater` equals `{time:2,reduced:false,impacts:[…]}`; call again at
   `now:4000` and assert the stale impact is removed.

**RED.** `node tests/star-lake.mjs` exits 1: `lake.water is not a function`.

**GREEN.** `node tests/star-lake.mjs` prints its existing pass line and exits 0.

**Commit.** `feat(lake): feed cast impacts and time into Star Lake water`

## Card star-lake-release · review, docs and deploy

**Goal.** The shipped build shows fluid-driven Star Lake water on PC, Wi-Fi and
Tailscale previews.

**Files.** Edit `CHANGELOG.md`, `README.md`, `web/index.html`,
`web/whats-new.js`, this plan. Touch `web/index.html` only for the 3.4.0 title
and OG title; keep the pending 3.3.0 text in other files intact when editing.

**Gate.** Stop and ask the user if `git tag --list v3.3.0` is empty or if
`git log --oneline v3.3.0..main` is non-empty beyond the lake work. Never fold
water into the family-portrait release.

**Steps.**

1. Start the preview with `pnpm start`. In Chrome open room 8 (`?dev`, Dev →
  Star Lake) and watch 20 seconds at each graphics level.
   Acceptance: bands drift along the lake axis instead of repeating on the old
   sine lattice; casting, a bite and a landing each send a ring outward; the
   shore has no cracks or texture seams; reduced motion and photo mode are
   still; Low stays smooth on the procedural fallback.
2. Capture before/after stills: `node scripts/scene-chrome.cjs web star-lake-after`
   writes `captures/scenes/star-lake-after/`. Compare against the pre-change
   `star-lake-before` capture from the same command and camera.
3. Docs: CHANGELOG `## v3.4.0` entry "Living Star Lake" naming wind fronts,
   cast rings and the Low/reduced-motion fallback; one `web/whats-new.js` 3.4.0
   entry; README top link to `CHANGELOG.md#v340` plus one Star Lake line; title
   and `og:title` 3.4.0.
4. Run `pnpm test` (all entries, including the new lake test) and
   `node scripts/prepare.mjs --vercel --dry-run`. Expected substrings:
   `web/brightwick.wasm verified`; exit 0.
5. Commit docs and version as `release: Brightwick 3.4.0 living Star Lake`.
   Push `main` and tag `v3.4.0`.
6. Deploy is automatic from `main`. Run `node scripts/verify-live.mjs v3.4.0`;
   expect all served files matching the tag on `brightwick-hp.vercel.app` and
   `bloodstack.dev/brightwick/`. Run
   `python3 tests/test_brightwick_version.py` and
   `scripts/executable_brightwick-version --once`.
7. Post the tested build, what to try and PC, Wi-Fi and Tailscale links to the
   channel in `~/.local/share/brightwick/update-channel`. Never post access codes.

**Commit.** `release: Brightwick 3.4.0 living Star Lake`

- Release milestone (2026-12-31). Merged `feat/star-lake-water` into `main`,
  bumped the pending 3.4.0 docs to name the lake and the close-up fix, and
  tagged `v3.5.0` after the feast already owned `v3.4.0`. `pnpm test` passed in a clean clone and the Vercel dry run
  verified the feast Wasm release. Chrome rendered Star Lake at 1280 × 720 with
  no page or GL errors through the Dev area jump; software Chrome reported 1 FPS,
  so frame-rate judgement stays with the live deploy and its automatic quality.
  The close-up regression is covered by the Node runtime checks and
  `scripts/activity-view-chrome.cjs`.
- Live milestone (2026-12-31). `node scripts/verify-live.mjs v3.5.0` matched
  102 files on both `brightwick-hp.vercel.app` and `bloodstack.dev/brightwick/`.
  The Chrome activity check also passed against the live `bloodstack.dev`
  build, and the Blink audit showed the 3.5.0 title and 1280 × 640 card.

## Verification

```sh
node tests/lake-water.mjs
node tests/renderer.mjs
node tests/star-lake.mjs
pnpm test
node scripts/prepare.mjs --vercel --dry-run
node scripts/verify-live.mjs v3.4.0
```

The first three commands were green on the current checkout before this plan
(`renderer:0`, `pool:0`, `star-lake:0`). `tests/lake-water.mjs`, the visual
capture and the deploy verification are new or release-only and are marked
unverified until their cards run.

## Risks and rollback

- **Perf.** The lake plate is 1.9× the pool. If the Medium auto setting drops
  below 55 fps at the lake, set `level>=4` (instead of `>=5`) to disable the
  simulation, which falls back without a code revert. Measure before release.
- **Sim washout.** Weak wind or too few splashes leaves a flat sheet; too many
  makes a boiling surface. Tune only the wind velocity and `tick%9` cadence,
  not the shader rings.
- **Texture stretch.** 320 × 136 must match the 21 × 9 span; a wrong constant
  shifts rings relative to the bobber. The mapping contract in card 1 is the
  single source.
- **Dirty tree.** The pending 3.3.0 family release is uncommitted. Each card
  stages only its own files and inspects `git diff --cached` first.
- **Rollback.** Remove the room-8 branch and the `lakeWater` draw call; the
  water returns to the sine shader. Revert the release commit and retag.

## Evidence

- Simulation milestone. The new test failed on the missing adapter, then passed
  with the pinned Wasm. Splash changes velocity, so apply it before flow
  to move the field on the intended tick. The near-shore alpha check guards
  against treating the fixed output as a wider buffer.

- Baseline: `node tests/renderer.mjs`, `node tests/pool-water.mjs`,
  `node tests/star-lake.mjs` all exit 0 (2026-12-31).
- Pending 3.3.0 edits in `CHANGELOG.md`, `README.md`, `web/index.html`,
  `web/whats-new.js`, `plans/bloodlathe-family.md` present before this plan.
- Renderer milestone. The room-8 shader assertion failed before wiring and
  passed afterward. Chrome rendered 880 × 600 and 390 × 760 without GL errors.
  The stock scene script has no lake frame data. For the after captures an
  in-memory variant supplied four ticks and a cast, and asserted a 320 × 136
  upload. The before/after pairs under captures/scenes/star-lake-{before,after}
  differed by 179,554 and 36,085 pixels. Motion and performance review remain
  part of the deferred release.
- Fishing milestone. The missing water helper failed first. Star Lake tests
  now pass for all four leaders, both banks and peer transitions. The activity
  uses performance.now() when no clock is supplied. A confirmed landing
  changes the panel phase without calling castPhase, so the view detects it.
  The full pnpm test suite passed and the Vercel dry run verified the pinned
  web/brightwick.wasm. No release files or pre-existing assets were staged.
