# Brightwick game feel: impact shake and sound drift

- [x] Record the dirty state and keep the untracked assets untouched.
- [x] Audit the eight browser-game-feel systems against the current code.
- [x] Add a force-scaled, frame-rate-independent camera shake that stops on its own.
- [x] Wire it to the hits that already exist: playground catches and drops, mine strikes, fishing hooks, landings and snapped lines.
- [x] Add a persisted **Impact shake** setting and honour reduced motion.
- [x] Give one-shot sound cues a few percent of pitch drift.
- [x] Cover the maths, mute paths and pitch range with tests.

## Result and non-goals

Real hits now nudge the camera, and repeated one-shots stop sounding like one
sample. Non-goals: no change to movement, colliders, camera framing, the fixed
timestep, the WebGL renderer's other uniforms, or the photo pipeline. Photos,
labels and picking keep the steady camera matrix.

## Audit before the change

| System | State |
| --- | --- |
| Fixed timestep | Already correct: `web/runtime.js` `clock()` accumulates 60 Hz ticks, clamps a frame to 100 ms and returns an interpolation alpha. |
| Pooling | Already present where it matters: canoe and lake splash hits use fixed-length ring buffers, and the renderer reuses buffers. |
| Spatial hash | Lives in the Wasm simulation, which already steps neighbours on a grid. |
| Predictive aim | No aiming entity exists in this cozy game. |
| State machines | Activities already keep explicit per-activity state; no overlap bug was found. |
| Screen shake | Missing. Added now. |
| Camera follow | Blood's camera already leads and eases per second; not touched. |
| Sound pitch | Every cue played at one exact rate. Added drift now. |

## Implementation

- `web/feel.js` holds the shake: six pixels at full force, exponential decay
  of 0.82 per 60 Hz frame, two sine axes at 17 and 23 Hz, a 0.4 px snap, a
  mute for the setting and for reduced motion, and `shiftCamera` to turn pixels
  into projection offsets.
- `web/main.js` computes the offset from the frame delta, copies the camera
  only while shaking and restores the steady matrix after the draw.
- `web/graphics.js` and `web/index.html` add the setting, default it on, and
  remember it under `brightwick.shake`.
- `web/audio.js` multiplies each cue's rate by 0.95–1.05, keeping deliberate
  pitch differences between callers.
- Triggers: `web/playground.js` (catch 0.55, perfect 0.85, dropped 0.35),
  `web/lantern-mine.js` (strike 0.9, lift 0.35), `web/fishing.js` (bite 0.25,
  landed 0.5, early/late 0.15, snapped 0.8).

## Verification

- `node tests/feel.mjs` covers force scaling and the ceiling, equal decay over
  the same elapsed time at 60 and 144 Hz, the stop time, the snap to zero,
  offsets inside the amplitude, both mute paths, projection offsets, and 60
  plain plus 24 forced pitch checks.
- `pnpm test` stays green.
- In GPU Chrome at `127.0.0.1:4319`, a temporary 120 px ceiling proved the
  renderer path: the main program's camera translation moved from
  `(0, -0.3285)` to `(-0.0486, -0.2936)` during the hit and returned to
  `(0, -0.3285)` after decay. The ceiling was reverted to 6 px.
- The same page shows `Impact shake` unchecked persisting as
  `brightwick.shake=0` after reload, and a hit then reports level 0.
- `tests/feel.mjs` proves the same decay at 30, 60 and 144 fps; a browser
  rendering-throttle pass still needs a human to judge comfort.
- `package.json` is part of the Wasm input fingerprint, so the test-list edit
  also refreshed `deploy/brightwick.inputs` with `pnpm refresh-wasm`. The built
  Wasm bytes stayed identical and `node scripts/prepare.mjs --vercel --dry-run`
  then reported `web/brightwick.wasm verified`.

## Risks and rollback

Shake can cause discomfort, so it is a setting, honours reduced motion and
lasts under 300 ms. If the effect reads badly, delete the offset block in
`web/main.js`; the module and tests stay harmless. Triggers are one line each
and can be removed per-activity. Photos are excluded already.

## Review notes

The first draft decayed at 0.86, which kept a full-force shake alive for
297 ms, past the 100–300 ms comfort range; 0.82 brings it to 233 ms. The
screen offset is applied to a copy of the camera matrix so the HTML labels do
not jitter, and the copy only exists on shaking frames.

## Delivery

- [x] Commit `6b83fff` on `main` with tag `v3.17.0` pushed to `origin`.
- [x] `node scripts/verify-live.mjs v3.17.0` matched 143 files byte for byte at
  both `https://brightwick-hp.vercel.app/` and
  `https://bloodstack.dev/brightwick/`.
- [x] Posted the 3.17.0 update to `#brightwick` with what to try and verified
  PC, Wi-Fi and Tailscale links from the always-on `brightwick.service` on
  port 3002 (all returning 200). Confirmed at
  `https://discord.com/channels/1582831201968980202/1586919848754028694/1588628962077319221`.
