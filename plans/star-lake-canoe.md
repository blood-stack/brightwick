# Star Lake canoe: Harry and Filippe paddle in life jackets

A red canoe lies tethered at a post west of the Star Lake benches. Choosing
**Paddle the canoe** starts a 20-second scene: Harry Pawter and Filippe zip
into life jackets, push off and paddle a loop past the string lights while
Kevin and Helen watch from the shore. Press **F** to wave hello. Three cards
on one branch build it in order: the models in Blood, the scene in JavaScript,
then the 3.8.0 release. Any of the four can start the scene, a second player
can join, and the release ships to both public hosts.

## Purpose and observable outcome

- In room 8, walking to the post at (−3.0, −1.0) shows **Paddle the canoe**.
- The scene runs 20 seconds with Photo, Replay and Done. Finishing records
  `canoe.done`. A second player sees **Join the paddle**.
- v3.8.0 is live on `brightwick-hp.vercel.app` and `bloodstack.dev/brightwick/`
  with the scene, verified by `node scripts/verify-live.mjs v3.8.0`.

**Non-goals.** Player steering. New quests, achievements or compass stops.
Outfit variants. New rooms. Any change to fishing, seats or the water shader.

## Settled decisions

- **Settled by Kevin, 2026-12-31:** a timed scene, not player-steered rowing.
  Ship as v3.8.0 to production, not a preview branch.
- **Settled by this plan:** life jackets are prop parts placed at the torso
  each frame, not outfits. The outfit look space is full (3 bits, looks 0–5:
  `web/runtime.js:78-82`, `brightwicknative/abi.blood:165-190`).
- One worker at a time on `feat/star-lake-canoe` in the main checkout. No
  worktree: the cards never run in parallel.
- Workers run on `opendesign/deepseek-v4.1-flash-eco`, the standing model for
  plan-card workers.

## Findings that shape the cards

| Fact | Evidence | Consequence |
|---|---|---|
| Star Lake is room 8. Water spans z −10.5 to −1.5 with its surface at y −0.06 | `brightwickcore/lake.blood:5` | The canoe floats at y −0.02 and the loop stays north of z −1.9 |
| West float x −7.25 to −4.75, z −5.49 to −1.65. East float x 3.75 to 6.25, z −5.6 to −1.5 | `lake.blood:29,37` | Loop waypoints stay in x −3 to 2.7 |
| Shore drifts reach z −1.85 | `lake.blood:10-17` | Every canoe corner must stay at z ≤ −1.9 |
| Fishing bobbers sit at (−3.5, −4.4) and (7.5, −4.4) | `web/star-lake.js:130` | Keep 0.3 m between any canoe corner and a bobber |
| Only the two floats are walkable over water; the shore is walkable from z −1.26 | `lake.blood:89-95` | The mooring post is unreachable, so the interaction zone sits on the shore |
| The pool lesson is the closest scene: 15 s, one **F** cheer, Photo/Replay/Done, join, replay with one participant | `web/swim-lesson.js`, `scripts/adventure-host.mjs:100-130` | Copy its shape and its `.ball-note` and `.swim-*` classes. No CSS change |
| A model family is registered in three places | `brightwicknative/abi.blood:70-71`, `web/runtime.js:36`, `tests/adventure-rooms.mjs:120` | Family 14 `canoe`, kinds 0–4. Any `.blood` change rebuilds the Wasm |
| The triangle cap 99,796 is tested on room 0 only | `tests/renderer.mjs:35`, `tests/village.mjs:102`, `tests/yard.mjs:64` | Room 8 gains about 40 triangles for the post |
| Save state registers from `features` | `web/village-state.js:92-98` | `canoe: {version:1, done}` is additive. Older clients ignore it |
| The host calls `nearby` on the feature module named by the scene kind | `scripts/adventure-host.mjs:103` | `web/canoe.js` exports `nearby`, and `web/star-lake.js` also returns `'canoe'` in the zone |
| `blood` is 0.0.26 and `package.lock` pins `math` v0.0.26 | `blood --version`, `package.lock` | Use the installed toolchain. Do not switch |
| Load is about 68 on 9 cores | `uptime` | One heavy command at a time. Full suite only in the release card |
| Baselines pass today | `node tests/star-lake.mjs`, `node tests/swim-lesson.mjs`, `node tests/adventure-rooms.mjs` all exit 0 | RED starts from green |

### Prior art

| Source | Use | Keep |
|---|---|---|
| `web/swim-lesson.js` | Scene clock, cheer, finish, replay and key handling | The pool poses and `poolMotion` |
| `web/star-lake.js` | `stand`, `reach`, `mesh`, `modelAt` parts, the `water` impact shape | Fishing and seats |
| `web/bench.js:9` `sit` | Seated joint matrices | Chair height. Lower the plushes into the hull |
| `brightwickcore/bathroom.blood:101` `bath_prop` | Shape of a `kind`-dispatched prop builder | Bath props |

External prior art was not searched: the engine is bespoke and the scene reuses
in-repo helpers. No external asset fits the art style.

## Protected dirty state

Untracked in the main checkout before this plan: `.codex-attachments/`,
`assets/crops-petite-2.png`, `assets/crops-petite.png`,
`assets/harry-filippe-tree.jpg`, `assets/house-prototype/`, `assets/idea.ogg`,
`assets/images/`, `assets/inventory-stardew.gif`. No card stages, moves or
edits them. The repository is public: no voice file, Discord ID or message
text reaches a commit. `.blood/` and `web/*.wasm` are ignored
(`.gitignore:1,11`); `deploy/brightwick.wasm` and `deploy/brightwick.inputs`
are tracked.

## Order of work

1. **Publish the plan.** Commit this file and `prompts/star-lake-canoe-worker.md`
   as `docs(plan): add star-lake-canoe` on `main`. Fetch, rebase, push.
2. **Branch.** `git switch -c feat/star-lake-canoe` from `main`.
3. **Run the cards in order**, one process each: `canoe-models`, then
   `canoe-scene`, then `canoe-release`. The orchestrator reruns each
   done-check and reads each diff before launching the next card.
4. **Release.** Card `canoe-release` stops before merging. The orchestrator
   does the merge, tag, push, live check and Discord post after Kevin's go.

## Shards

| Card | Branch | Owned files | Depends on | Done-check |
|---|---|---|---|---|
| `canoe-models` | `feat/star-lake-canoe` | `brightwickcore/canoe.blood`, `brightwickcore/lake.blood`, `brightwicknative/abi.blood`, `web/runtime.js`, `tests/canoe.mjs`, `tests/adventure-rooms.mjs`, `package.json` | — | `blood check && blood test --release && pnpm build && node tests/canoe.mjs && node tests/adventure-rooms.mjs && node tests/star-lake.mjs` |
| `canoe-scene` | `feat/star-lake-canoe` | `web/canoe.js`, `web/star-lake.js`, `web/adventures.js`, `web/adventure-activities.js`, `web/adventure-network.js`, `scripts/adventure-host.mjs`, `tests/canoe.mjs` | `canoe-models` | `node tests/canoe.mjs && node tests/star-lake.mjs && node tests/swim-lesson.mjs && node tests/adventure-rooms.mjs && node tests/adventure-hooks.mjs && node tests/adventure-network.mjs` |
| `canoe-release` | `feat/star-lake-canoe` | `CHANGELOG.md`, `README.md`, `web/index.html`, `web/whats-new.js`, `docs/smoke-tests.md`, `docs/contract.md`, `docs/user/brightwick-3.8.0-testing.md`, `deploy/`, this plan | `canoe-scene` | `pnpm test && node scripts/prepare.mjs --vercel --dry-run && node tests/whats-new.mjs` |

Forbidden for every card: every file outside its list, the untracked paths
above, `main`, tags and production.

## Card canoe-models · hull, paddle, jackets and rope

- **Goal:** `game.model('canoe', 0)` through `4` return meshes, and
  `game.model('canoe', 5)` throws.
- **Files:** create `brightwickcore/canoe.blood` and `tests/canoe.mjs`. Edit
  `brightwicknative/abi.blood`, `brightwickcore/lake.blood`, `web/runtime.js`
  line 36, `tests/adventure-rooms.mjs` line 120 and `package.json`.
- **Contract:**

```blood
// brightwickcore/canoe.blood
namespace brightwickcore
// kind 0 hull, 1 paddle, 2 Harry life jacket, 3 Filippe life jacket, 4 bow rope
pub fn canoe_prop(mut m: Mesh, kind: i32)
// part(mut m, shape, x, y, z, sx, sy, sz, rx, ry, rz, color, tile)
// 0 hull, bow at +z, 2.0 long, 0.75 wide, 0.32 deep:
//   part(mut m,1,0.0,0.0,0.0,0.75,0.32,2.0,0.0,0.0,0.0,0x9c3b2e,17)
//   part(mut m,1,0.0,0.1,0.0,0.56,0.14,1.5,0.0,0.0,0.0,0x2b1d1a,0)
//   part(mut m,0,0.36,0.16,0.0,0.06,0.05,1.5,0.0,0.0,0.0,0xd9a066,17) and x -0.36
//   part(mut m,0,0.0,0.12,0.35,0.68,0.05,0.16,0.0,0.0,0.0,0xd9a066,17) and z -0.35
// 1 paddle, grip at the origin, shaft along +z:
//   part(mut m,2,0.0,0.0,0.45,0.03,0.9,0.03,1.5708,0.0,0.0,0xd9a066,17)
//   part(mut m,0,0.0,0.0,0.86,0.2,0.02,0.16,0.0,0.0,0.0,0xf3e3c3,17)
// 2 Harry jacket, torso centre y 0.34:
//   part(mut m,2,0.0,0.34,0.0,0.43,0.25,0.43,0.0,0.0,0.0,0xff6a1f,0)
//   part(mut m,0,0.0,0.34,0.2,0.09,0.25,0.04,0.0,0.0,0.0,0xffffff,0)
//   part(mut m,2,0.0,0.48,0.0,0.3,0.04,0.3,0.0,0.0,0.0,0xffffff,0)
// 3 Filippe jacket, torso centre y 0.193:
//   part(mut m,2,0.0,0.2,0.0,0.47,0.3,0.47,0.0,0.0,0.0,0xffc21f,0)
//   part(mut m,0,0.0,0.2,0.22,0.09,0.3,0.04,0.0,0.0,0.0,0xffffff,0)
//   part(mut m,2,0.0,0.36,0.0,0.32,0.04,0.32,0.0,0.0,0.0,0xffffff,0)
// 4 rope, 0.9 long along +x from the origin:
//   part(mut m,2,0.45,0.0,0.0,0.024,0.9,0.024,0.0,0.0,1.5708,0xe3d2a6,0)
```

  Follow `bathroom.blood:101-121`: one `end_object(mut m)` after each kind.
- **Mooring post** in `lake.blood`, after the lanterns at line 35 and before
  the float at line 37, with its own `end_object`:

```blood
    part(mut m,2,-3.0,0.22,-1.56,0.1,0.44,0.1,0.0,0.0,0.0,0x734638,21)
    part(mut m,5,-3.0,0.45,-1.56,0.14,0.04,0.14,0.0,0.0,0.0,0xc77a4c,17)
    end_object(mut m)
```

- **Dispatch** in `abi.blood` after the family 13 clause:

```blood
    } else if family == 14 && kind >= 0 && kind < 5 { brightwickcore.canoe_prop(mut m,kind) }
```

- **Registry:** append `'canoe'` to `families` at `web/runtime.js:36`. Add
  `['canoe',5]` to the list at `tests/adventure-rooms.mjs:120`. Append
  `&& node tests/canoe.mjs` after `node tests/star-lake.mjs` in the `test`
  script of `package.json`.
- **Steps:**
  1. Create `tests/canoe.mjs` with section 1 only. Load the Wasm with
     `owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))`
     from `web/runtime.js` as `tests/star-lake.mjs:133` does.
  2. Run it. Record the failure.
  3. Add the Blood file, the post, the dispatch and the two registries.
  4. Rebuild in README order: `blood check`, `blood test --release`,
     `pnpm build`. `pnpm build` runs `scripts/prepare.mjs --force` and rewrites
     `web/brightwick.wasm`.
  5. Run the done-check.
- **RED:** `node tests/canoe.mjs` exits 1 with `Unknown model`.
- **GREEN:** `node tests/canoe.mjs` prints `🛶 Canoe models passed` and exits 0.
  Section 1 asserts: kinds 0–4 each have indices; kind 5 throws; hull
  vertices lie in x −0.38 to 0.38, y −0.17 to 0.5 and z −1.0 to 1.0; the
  paddle's vertices lie in z 0 to 0.96; each jacket's vertices lie within
  0.26 of its torso centre in x and z.
- **Done-check:** `blood check && blood test --release && pnpm build && node tests/canoe.mjs && node tests/adventure-rooms.mjs && node tests/star-lake.mjs` exits 0.
- **Ask user:** nothing. Local build only.
- **Commit:** `feat(lake): add canoe, paddle, life jacket and rope models`
- **Report:** status, commit, files, each command with its exit code, the
  `git status --short` lines that `pnpm build` changed, risks.

## Card canoe-scene · the paddle scene

- **Goal:** `route(8, -3, -1)` returns `{action:'canoe', verb:'Paddle the canoe'}`
  and the 20-second scene runs solo and shared.
- **Files:** create `web/canoe.js`. Edit `web/star-lake.js`,
  `web/adventures.js`, `web/adventure-activities.js`,
  `web/adventure-network.js`, `scripts/adventure-host.mjs`, `tests/canoe.mjs`.
  Forbidden: every `.blood` file, `deploy/`, `web/runtime.js`,
  `web/village.js`, `web/renderer.js`, `package.json`.
- **Contract:**

```js
// web/canoe.js
export const enabled=true
export const duration=20000
export const starts=[0,2500,10000,17000,duration]
export const mooring=[-3,-2.95]               // canoe centre; bow (+z) at the post
export const route=[[-3,-2.95],[-2.75,-3.6],[-2.5,-5],[-2.2,-6.8],[-1,-8.2],
  [0.9,-8.6],[2.5,-7.6],[2.7,-5.9],[2,-4.3],[0.8,-3.4],[-0.9,-3.5],[-2.3,-3.4],[-3,-2.95]]
export const cues=[
  'Filippe unties the rope. Harry steadies both paddles.',
  'Push off! Harry and Filippe paddle out past the string lights.',
  'Harry splashes. Filippe splashes back. Both laugh.',
  'Harry and Filippe glide back to the post and raise their paddles.']
export function restore(raw)                  // {version:1, done:raw?.done===true}
export function apply(state,{kind,elapsed,leader})  // finish only, elapsed>=duration, leader 0..3
export function nearby(x,z)                   // 'canoe' when Math.hypot(x+3,z+1)<=1.1, else null
export function position(ms)                  // [x,z] along route by arc length at constant speed
export function heading(ms)                   // radians; 0 at ms 0 and 20000
export function moor(frame,ctx)               // idle hull, two resting paddles, rope → frame.parts
export function open(ctx)                     // {tableau:8, frame(), view(frame,w,h), key(e)}
```

  `heading(ms)` is the route direction as `Math.atan2(dx,dz)`, blended with 0
  by `smoothstep(0,2500,ms)` at the start and `1-smoothstep(18000,20000,ms)`
  at the end, along the shorter arc. `position(0)` and `position(20000)` are
  both `mooring`.
- **Beats.** The canoe floats at y −0.02 with a bob of
  `0.012*Math.sin(2*Math.PI*t/2.6)` and a roll of
  `0.03*Math.sin(2*Math.PI*t/3.1)`, both 0 under reduced motion. Harry (2)
  sits on the stern thwart at local z −0.35 and Filippe (3) on the bow thwart
  at +0.35, both facing the bow. Pose each with `stand`, then `sit`, then add
  `lift` to the y of all six joint instances as `swim-lesson.js:62` does.
  Start at `lift=-0.51` and tune it in Chrome until the plush bottoms rest on
  the thwart at y 0.12.
- **Paddles.** Stroke period 1.6 s. Harry paddles on side −1 with arm 2,
  Filippe on side +1 with arm 3, half a period apart. Each grip sits at the
  canoe centre plus 0.36 across on its side and its seat along, at y 0.42.
  Place each with `modelAt(paddle,gx,gy,gz,1,yaw,pitch)` so the blade tip
  (local 0, 0, 0.9) is below y −0.06 on the power half of the stroke and above
  it on the recovery half. Move the arm with `reach`. The oar and its arm stay
  on the same side.
- **Jackets.** After posing, read the torso joint translation at
  `frame.instances[(frame.scene[34]+id*6)*16+12]` through `+14` and the yaw at
  `frame.actors[id*4+2]`. Place kind 2 on Harry and kind 3 on Filippe with that
  translation and yaw.
- **Water.** Keep at most 10 `hits`. Each blade entry adds
  `{x,z,at:now/1000,power:.5}` at the blade tip. While moving, the bow adds a
  hit of `power:.35` every 800 ms. Write `frame.lakeWater={time:now/1000,reduced,impacts}`
  with hits younger than 1.5 s, the shape proven by `tests/star-lake.mjs:12-18`.
- **Shore.** Kevin (0) stands at (−2.0, −0.95) facing yaw π+0.25 and holds the
  rope with `reach(frame,0,1.0)` during beat 0. Helen (1) stands at
  (−3.75, −0.8) facing yaw π−0.25.
- **Interaction.** Copy `swim-lesson.js:83-148`. The prompt button reads
  `Wave hello<kbd> · F</kbd>` and is offered once between 3000 and 14000 ms.
  The response lasts 1800 ms: Kevin and Helen `cheer`, Harry waves with his
  free arm, `frame.smiling` is true, and the caption reads
  `Kevin and Helen wave from the shore. Harry waves back, grinning.`
  `frame.smiling` is also true from 2500 ms on. With two participants at the
  end, Replay is disabled and the caption reads
  `Harry and Filippe are back! Choose Done so the other player can replay.`
- **Camera.** `frame.photoCenter=[cx*0.55,0.35,cz*0.6]` for the canoe centre
  `(cx,cz)` and `frameActivity(frame.camera,w,h,frame.photoCenter,[6.2,4.6],
  {tilt:.55,top:54,bottom:h<=440?88:112})`.
- **Registration:**
  - `web/adventures.js`: `import * as canoe from './canoe.js'`. Add `canoe` to
    `features`, `canoe:'Paddle the canoe'` to `labels` and `canoe:20000` to
    `duration`.
  - `web/adventure-activities.js:107`: add `canoe:'the paddle'` to the map.
  - `web/adventure-network.js:1`: add `'canoe'` to `actionOwned`.
  - `scripts/adventure-host.mjs:9`: `rooms={swim:6,bedtime:7,sit:8,bath:17,canoe:8}`.
  - `web/star-lake.js`: import `* as canoe from './canoe.js'`. In `nearby`,
    return `'canoe'` when `canoe.nearby(x,z)` is truthy, after the fish and
    seat checks. In `open`, return `canoe.open(ctx)` when
    `ctx.action==='canoe'`. In `draw`, call `canoe.moor(frame,ctx)` when
    `!frame.staged`, after `water(...)` and before the staged return.
  - `web/canoe.js` must not import `web/star-lake.js`. The pair would be a
    cycle. Import only `./scene.js` and `./bench.js`.
- **RED/GREEN, `tests/canoe.mjs` section 2:**
  - Zones: `route(8,-3,-1)` is `canoe` with verb `Paddle the canoe`.
    `lake.nearby(-6,-4.4)==='fish'`, `lake.nearby(0,0)==='sit'`,
    `lake.nearby(-1.6,-1)===null`, `lake.nearby(-5,-1)===null`.
  - Footprint: for ms 0 to 20000 step 100, the four corners at ±1.0 along the
    heading and ±0.375 across never enter the west or east float rectangle,
    all lie at z ≤ −1.9, |x| ≤ 9.5, z ≥ −10.3, and stay over 0.3 m from each
    bobber.
  - Endpoints: `position(0)` and `position(20000)` equal `mooring`;
    `heading(0)===0`; `Math.abs(heading(20000))<1e-6`.
  - Scene, for each leader 0 to 3, with the Wasm game and a `panel()` root as
    in `tests/star-lake.mjs:68-81`: at 6000 ms actors 2 and 3 lie within 0.6
    along and 0.2 across of the canoe centre; the joint 0 y of actors 2 and 3
    is 0.3 to 0.6 lower than in a walking frame; actors 0 and 1 stand at
    z ≥ −1.26; `frame.parts` holds kind 0, two of kind 1, kind 2 and kind 3
    with finite matrices; the jacket translation is within 0.02 of the torso
    joint translation. Kind 4 is present at 1000 ms and absent at 6000 ms.
  - Water: at 6000 ms `frame.lakeWater.impacts.length>=2`.
  - Blade: across one period the transformed tip is below −0.06 for half the
    samples and above it for the other half.
  - Finish: `frame()` at elapsed 20000 sends `finish` once.
    `apply(restore(),{kind:'finish',elapsed:19999,leader:0})` is false and the
    same call with 20000 is true.
  - Keys: F at 5000 ms hides the prompt, sets `frame.smiling` and returns true;
    a second F returns false. After the finish V calls `groupPhoto` with stage
    8, R calls `replay` and F calls `close`. With `participants:()=>[0,1]`,
    Replay is disabled.
  - Reduced motion: with `reducedMotion:true` the positions at 3000 and
    6000 ms are equal and the bob is 0.
  - Host: `places=[{room:8,x:-3,z:-1},{room:8,x:-3.2,z:-1}]`. `start` with
    `{kind:'canoe',leader:0}` gives `live.scene.kind==='canoe'`. `join` with
    the scene ID adds participant 1. `finish` is false at 19999 ms and true at
    20000 ms, then `data.canoe.done===true`. Two `leave` calls leave
    `live.scene===null`. `load().canoe` equals `data.canoe`.
  - Idle: `lake.draw(frame,{actor:0,casts:[],now:2000,model:game.model})`
    pushes kinds 0 and 4. The same call with `frame.staged=true` pushes neither.
- **Pictures.** Start the preview with `pnpm start` and use Dev → Star Lake.
  Walk to (−3, −1) and choose **Paddle the canoe**. In installed Chrome take
  1280×720, 390×844 and 568×320 stills at 1000, 6000, 12000 and 18000 ms and
  one of the moored canoe. Save them under `/tmp/opencode/canoe/`. Name each
  check in the report: these are the pictures Blood Browser cannot take since
  the 15:04 gate cut its draws. Open every still and fix: a joint below the
  hull, an oar on the wrong side, a jacket off the torso, a hidden face at
  12000 ms, a caption over the canoe, a GL error.
- **Done-check:** `node tests/canoe.mjs && node tests/star-lake.mjs && node tests/swim-lesson.mjs && node tests/adventure-rooms.mjs && node tests/adventure-hooks.mjs && node tests/adventure-network.mjs` exits 0, and `node scripts/activity-view-chrome.cjs http://127.0.0.1:5345` exits 0.
- **Ask user:** nothing.
- **Commit:** `feat(lake): paddle Star Lake with Harry and Filippe`
- **Report:** status, commit, files, each command with its exit code, still
  paths, the final `lift`, changes needed outside your files, risks.

## Card canoe-release · docs, Wasm release files, 3.8.0

- **Goal:** the tagged build serves the canoe on both public hosts.
- **Files:** `CHANGELOG.md`, `README.md`, `web/index.html`, `web/whats-new.js`,
  `docs/smoke-tests.md`, `docs/contract.md`, new
  `docs/user/brightwick-3.8.0-testing.md`, `deploy/`, this plan.
- **Steps:**
  1. Run the Blink audit now and keep the output:
     `~/coding/blood/blink/target/blink https://bloodstack.dev/brightwick --all --audit`.
  2. `pnpm refresh-wasm`. Commit `deploy/brightwick.wasm` and
     `deploy/brightwick.inputs` as `chore(deploy): refresh wasm for 3.8.0`.
  3. Docs:
     - `CHANGELOG.md`: `## v3.8.0` above v3.7.0 with
       `**Canoe on Star Lake.** A red canoe lies tethered at the post west of the pier. Choose Paddle the canoe: Harry Pawter and Filippe zip into orange and yellow life jackets and paddle a loop past the string lights. Press F to wave hello and Harry waves back. Another player can join the paddle.`
     - `README.md`: line 3 link to `CHANGELOG.md#v380`; a new line 13
       `**Paddle the canoe in 3.8.0.** Walk to the post west of the Star Lake pier and choose Paddle the canoe. Harry and Filippe put on life jackets and paddle a loop while Kevin and Helen wave.` and the old 3.7.0 line below it; line 95 row adds
       `Choose Paddle the canoe at the post west of the pier.`; line 279
       `verify-live.mjs v3.8.0`.
     - `web/whats-new.js`: first entry
       `['3.8.0','Canoe on Star Lake','Walk to the post west of the Star Lake pier and choose Paddle the canoe. Harry and Filippe put on life jackets and paddle a loop past the string lights. Press F to wave hello.']`.
     - `web/index.html`: title and `og:title` say `Brightwick 3.8.0 · Wisteria House`.
     - `docs/smoke-tests.md`: line 9 names three new releases for a returning
       3.5.0 player. Add one row: *Approach the post west of the Star Lake pier as each leader. Choose **Paddle the canoe**. Press **F** once mid-loop, take a photo, replay with reduced motion, then finish in two browsers.* Expected: *Both paddlers wear life jackets and dip their blades on opposite sides. Harry waves back once. Every paddle finishes at 20 seconds and records completion only at the end. Replay works for the last player.*
     - `docs/contract.md:84`: append `Family 14 provides the canoe hull (0), a paddle (1), Harry's life jacket (2), Filippe's life jacket (3) and the bow rope (4).`
     - `docs/user/brightwick-3.8.0-testing.md`: model it on
       `docs/user/family-ideas-testing.md`. Steps: reach Star Lake, find the
       post, start the scene with each leader, wave, photo, replay, join from
       a second browser.
     - This plan: tick the checkboxes and paste the evidence.
  4. `pnpm test`, then `node scripts/prepare.mjs --vercel --dry-run`, then
     `node tests/whats-new.mjs`. One at a time.
  5. Play it: `pnpm start`, open the local URL and the printed `Phone` URL.
     Confirm both answer and the scene runs on each.
  6. **Ask user.** Stop and show Kevin the stills, the test results and the
     phone URLs. After the go: merge `feat/star-lake-canoe` into `main`, push,
     tag `v3.8.0`, push the tag. Then `node scripts/verify-live.mjs v3.8.0`,
     `scripts/executable_brightwick-version --once`, the Blink audit again,
     and a post to the channel in `~/.local/share/brightwick/update-channel`
     with what to try and the PC, Wi-Fi and Tailscale links. Never post access
     codes. If the link card shows a version, run
     `node scripts/social-preview.mjs` first.
- **Done-check:** `pnpm test && node scripts/prepare.mjs --vercel --dry-run && node tests/whats-new.mjs` exits 0 with `🧱 web/brightwick.wasm verified`. After the push: `node scripts/verify-live.mjs v3.8.0` exits 0 with a line that starts `v3.8.0` and ends `matching files`.
- **Commits:** `chore(deploy): refresh wasm for 3.8.0`, then `release: Brightwick 3.8.0 canoe on Star Lake`.
- **Report:** status, commits, files, each command with its exit code, still
  paths, both preview URLs, the Blink audit lines, risks.

## Worker prompt

See `prompts/star-lake-canoe-worker.md`. The only variable is `{{card}}`,
which takes a card name from the Shards table. The prompt file is the source
of truth and names this plan instead of copying it.

**Target.** One `opendesign/deepseek-v4.1-flash-eco` worker finishes
`{{card}}` from this file without asking. New prompt, user surface, run by
`opencode run` in the repository root. Non-goals: the other two cards and
launching any worker.

- Expert gap: the jackets cannot be outfits, so the prompt names the torso
  joint read that places a prop part each frame.
- Raw material: the Wasm frame buffers `instances` and `actors`, the route
  waypoints, and Chrome stills at three sizes.
- Methods and tools: a failing footprint test before any pose code, posing by
  writing instance matrices, then still review.
- Outside judge: the done-check rerun by the orchestrator, plus the footprint
  and blade-tip assertions that need no eyes.

**Success Criteria.**

1. The card's done-check exits 0 when the orchestrator reruns it.
2. `git diff --name-only main..HEAD` lists only the card's owned files.
3. Every exit code in the report matches the rerun.
4. The stills show no joint below the hull, the oar and arm on one side, both
   jackets on the torsos, and both faces at 12000 ms.

**External Context.**

| File | Status | Use |
|---|---|---|
| `plans/star-lake-canoe.md` | loaded | Findings, Shards, the card, Commands |
| `docs/contract.md` lines 80–90 | loaded | Additive save rule, shared scene rules |
| `web/swim-lesson.js` | referenced | Scene clock, cheer, finish, replay |
| `web/star-lake.js` | referenced | `stand`, `reach`, `mesh`, `water` shape |
| `web/bench.js` | referenced | `sit` |
| `web/scene.js` | referenced | `modelAt`, `frameActivity` |
| `tests/star-lake.mjs` | referenced | Wasm loader and `panel()` root |
| `scripts/adventure-host.mjs` | referenced | Start, join, finish, leave rules |
| `deploy/`, `main`, tags, production | out of scope | Release card excepted for `deploy/` |

**Optimized Prompt.** Saved: `prompts/star-lake-canoe-worker.md`.

**Adapter Notes.** Plain headings and bullets suit the eco worker. One owner
per rule: the prompt owns behaviour, the plan owns commands and contracts. No
persona and no reasoning instructions. The card name is substituted by the
launch command.

**Eval Set.** Prepared, not run. Per card: the done-check; a file-list check
against the Shards table; the report's exit codes against a rerun.

**Optimization Log.**

- Named the reusable helpers by file instead of "reuse the patterns".
- Added the footprint and blade-tip assertions as the outside judge.
- Listed the still defects to look for instead of "check the pictures".
- Kept the import-cycle rule for `web/canoe.js`.
- Rejected scope growth: player steering, a compass stop, outfit jackets, a
  profile README GIF refresh.
- Skipped Altitude and Range: neither would change the task.

**Residual Risks.** The eco worker may misread a rotation convention; the
bounds and tip tests catch it. The `sit` lift needs the still review. Load 68
slows `blood test --release`.

## Commands

Run from `/home/kevin/coding/blood/brightwick` after step 2 of the order of
work. One card per process.

```bash
# Launch one worker (card = canoe-models | canoe-scene | canoe-release).
opencode run -m 'opendesign/deepseek-v4.1-flash-eco' \
  "$(sed "s/{{card}}/canoe-models/g" prompts/star-lake-canoe-worker.md)"

# Scene card preview and camera check.
pnpm start                                   # prints the local and Phone URLs
node scripts/activity-view-chrome.cjs http://127.0.0.1:5345

# Blood Browser for DOM and state only, on its own ports. Stop it afterwards.
blood-browser serve --cdp --port 9445 --allow-origin=http://127.0.0.1:5345
```

The launch command is unverified until the first card runs. The preview
command is the repo's own `scripts/serve.mjs` through `pnpm pns`.

## Progress

- [x] Plan and worker prompt written
- [x] `docs(plan): add star-lake-canoe` committed and pushed (`d816190`, `origin/main`)
- [x] Branch `feat/star-lake-canoe` created from `main`
- [x] `canoe-models`: done-check rerun by the orchestrator, diff read
- [x] `canoe-scene`: done-check rerun, stills reviewed
- [x] `canoe-release`: docs and Wasm release files committed
- [x] Kevin's go: merged, tagged `v3.8.0`, pushed (`8bd3e3d`, tag `v3.8.0`)
- [x] `node scripts/verify-live.mjs v3.8.0` passes on both hosts
- [x] Discord post with PC, Wi-Fi and Tailscale links

## Verification

| Command | Expected | Status |
|---|---|---|
| `node tests/star-lake.mjs` | exit 0 | Passed 2026-12-31 |
| `node tests/swim-lesson.mjs` | exit 0 | Passed 2026-12-31 |
| `node tests/adventure-rooms.mjs` | exit 0 | Passed 2026-12-31 |
| `blood check && blood test --release && pnpm build` | exit 0 | Unverified until card 1 |
| `node tests/canoe.mjs` | `🛶 Canoe models, loop, scene, shared paddle and host passed` | Passed 2027-01-01 |
| `node scripts/activity-view-chrome.cjs http://127.0.0.1:5345` | exit 0 | Unverified until card 2 |
| `pnpm test` | exit 0 | Passed 2027-01-01 |
| `node scripts/prepare.mjs --vercel --dry-run` | `🧱 web/brightwick.wasm verified` | Passed 2027-01-01 |
| `node scripts/verify-live.mjs v3.8.0` | `v3.8.0 <sha> <base> <count> matching files` | Passed 2027-01-01 on both hosts, 109 files each |
| `git ls-files --error-unmatch plans/star-lake-canoe.md prompts/star-lake-canoe-worker.md` | exit 0 | Passed 2026-12-31 after `d816190` |

Live evidence: `v3.8.0 8bd3e3d https://brightwick-hp.vercel.app/ 109 matching files`
and `v3.8.0 8bd3e3d https://bloodstack.dev/brightwick/ 109 matching files`.
The Blink audit resolved the new relative favicon, and the live tab title is
`Brightwick 3.8.0 · Wisteria House`.

## Risks, edge cases and rollback

- **Load.** `blood test --release` runs the native and Wasm parity checks.
  Run it alone. If it exceeds 20 minutes, report the elapsed time and stop.
- **Pose.** A `sit` pose is built for a 0.65 chair. The lift is the only
  tuning value; change nothing else in the pose.
- **Rotation conventions.** `part` takes rx, ry, rz and `modelAt` takes yaw
  and roll. The vertex-bounds and blade-tip tests decide, not the eye.
- **Shared paddle.** The host rejects `finish` before 20 s and `replay` with
  two participants. Those are existing rules; do not change them.
- **Two anglers.** A player fishing on the west float sees the idle canoe
  through `draw`, never a running scene. That matches fishing today.
- **Save.** `canoe` is additive with `version:1`. A 3.7.0 client ignores it.
- **Rollback.** Revert the card commits in reverse order. The save key stays
  harmless. A released 3.8.0 rolls back with `release: Brightwick 3.8.1` that
  reverts the scene, never by rewriting the tag.

## Evidence and review notes

- 2026-12-31 21:15 Toronto. Helen's voice memo in the Ideas thread, 28 s,
  transcribed locally with Whisper `small`. The plan paraphrases it. The
  file `assets/idea.ogg` stays untracked.
- Helen's preference reader ran: farming, fishing, cooking and flowers stay
  central; hold and eat meals; unlimited inventory; the decorating tools are
  gone. The canoe adds none of those and removes nothing.
- Two read-only explore agents mapped the model pipeline and the scene
  registration. Their file and line citations were spot-checked against
  `lake.blood`, `swim-lesson.js`, `adventures.js` and `adventure-host.mjs`.
- Baselines: `node tests/star-lake.mjs`, `node tests/swim-lesson.mjs` and
  `node tests/adventure-rooms.mjs` exited 0 at load 68.
- Kevin settled the scene type and the release target before this file was
  written.
