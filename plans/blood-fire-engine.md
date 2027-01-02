# A reusable fire engine in Blood

**Planning milestone** · Fireplace verified at `80df610`. This plan and its [worker prompt](../prompts/blood-fire-engine.md) are ready for review. No implementation card has run. Start with `pulse` only after authorization.

## Result and boundaries

Build a pure `fire/` package inside Brightwick's Blood workspace. Any caller supplies bed parameters, local geometry and elapsed seconds. A native test with a fourth, unrelated emitter must run with no game state or browser. Wisteria House is the first real consumer. The renderer keeps the existing animated strips, sparks, heat gradient, correlated light, depth and freeze clock. Retain the room-specific OVO layout, owl, logs, furniture and tile encoding in Brightwick.

The existing art is an authored silhouette with real openings. A rising field transports heat up a fold while the root stays fixed. Lateral motion grows toward a free end. Bed pulses stay continuous and decorrelated. Preserve these observable effects. Defer interactive smoke, weather coupling, a full fluid solver, an asset pipeline and a separate repository.

## Prior art

GitHub observations on 2027-01-01. Read source and license at the pinned revisions. No third-party code or art was imported.

| Repository | Stars | Language | Pushed | License | Borrow as an idea | Avoid |
|---|---:|---|---|---|---|---|
| [PavelDoGreat/WebGL-Fluid-Simulation](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation/blob/a2d292931f19d9b3b9f564e23e6c32729d2121c3/LICENSE) | 17,179 | JavaScript | 2024-11-12 | MIT | [script.js:772–782](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation/blob/a2d292931f19d9b3b9f564e23e6c32729d2121c3/script.js#L772-L782) transports a value from its previous position. [Lines 848–865](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation/blob/a2d292931f19d9b3b9f564e23e6c32729d2121c3/script.js#L848-L865) reinforce local rotation. | Extra velocity, dye and pressure buffers and [repeated pressure solves](https://github.com/PavelDoGreat/WebGL-Fluid-Simulation/blob/a2d292931f19d9b3b9f564e23e6c32729d2121c3/script.js#L1231-L1294) |
| [Casual-Cynic/sconce-fire-test](https://github.com/Casual-Cynic/sconce-fire-test/blob/1e51ffa868c55c89563d8b092db7699214fc3a55/LICENSE) | 3 | GDShader | 2025-11-20 | MIT | [pixel_fire.gdshader:62–86](https://github.com/Casual-Cynic/sconce-fire-test/blob/1e51ffa868c55c89563d8b092db7699214fc3a55/pixel_fire.gdshader#L62-L86) separates moving detail from a shape mask. | Stepped motion and extra texture lookups |
| [jwagner/fluidwebgl](https://github.com/jwagner/fluidwebgl/tree/a567799d063c13842356cbd1a5d91e0c649529a1) | 194 | JavaScript | 2022-12-07 | No license identified | [shaders/advect.frag:9–11](https://github.com/jwagner/fluidwebgl/blob/a567799d063c13842356cbd1a5d91e0c649529a1/shaders/advect.frag#L9-L11) makes the time and spatial scales explicit. | Source reuse and a velocity texture |

Pavel's work helps explain how curls persist and advected detail decays. Preserve the current analytic upward phase, bounded bend and cooling as the inexpensive equivalent for this use case. Importing the default 20-iteration pressure solve would exceed the zero-extra-pass budget. Revisit a solver only with a separate performance budget and a use case that requires interactive flow.

## Shared contract and checks

- Start on `main` with `80df610` in history and this plan committed. Use the current checkout serially. No worktrees, parallel writers, dependency downloads, privileged operations or publication. Ask the user before any new network, paid, sudo or release action. Prior permission to pause jobs was limited to the completed benchmark.
- The orchestrator owns plan integration and reruns each check after each card. Save RED, GREEN, command status, risk and date under that card. Each commit includes its own plan update. Only the listed files and the shared plan may change. Leave `deploy/`, art, saved villages, network schema, unrelated files and release versions alone. A new workspace member with only local dependencies must leave the external math pin unchanged. Stop on unexpected lockfile churn.
- Use `brightwickcore/drawing_hearth.blood`, `brightwickcore/drawing_room_tests.blood`, `web/renderer.js`, `tests/renderer.mjs`, [the vertex contract](../docs/contract.md), [smoke checks](../docs/smoke-tests.md) and [the baseline verification](ovo-fire.md). Never treat previous timings as measurements of the future library.
- Preserve 36-byte vertices, ABI v1, unchanged geometry, room 11 tile 6 negative U tags, 450 ridge vertices, 520 tongue vertices and 270 spark vertices. No frame-dependent mesh edits, texture allocation, additional draws, triangles, passes or Wasm allocations. Existing shaders consume the same clock, per-bed pulse vector and detail factor.
- Keep `hearthClock` in the renderer. Feed its result to both the analytic vertex wave and the Blood pulse. A photo holds the last pose. Reduced motion selects zero. Leaving clears the hold. Preserve JS compatibility for older Wasm and direct callers. New code must exercise the native path and prove which path ran.
- Commands below are baseline-checked except for the explicitly unexecuted worker launches and future assertions. A separate scratch package passed `blood check` and `blood test --release` with `std.f64.sin` and `std.f64.floor`. Native-to-Wasm numeric parity remains a gate.

| Card | Checkout | Owned files | Depends on | Done-check |
|---|---|---|---|---|
| pulse | main, serial | workspace.blood, scripts/prepare.mjs, fire/package.blood, fire/pulse.blood | Plan commit | `blood test --release` |
| folds | main, serial | fire/fold.blood, brightwickcore/package.blood, brightwickcore/drawing_hearth.blood, brightwickcore/drawing_room_tests.blood | pulse | `blood test --release` |
| bridge | main, serial | brightwicknative/package.blood, brightwicknative/abi.blood, web/runtime.js, tests/runtime.mjs | folds | `pnpm build && node tests/runtime.mjs` |
| integrate | main, serial | web/renderer.js, tests/renderer.mjs, fire/README.md, docs/contract.md | bridge | `blood check && blood test --release && pnpm build && pnpm test` |

### [ ] pulse · Sample a repeatable flame bed without a game

**Files** are the pulse row. No native wrapper or renderer changes. Add `"fire"` to the workspace and to the directory loop in `fingerprint()` so edits invalidate the Wasm cache. Use `Package { name: "fire" }` and `namespace fire`.

1. RED. Add inline tests for a missing `sample` after declaring a copyable public `Bed` with public f64 fields `hz`, `phase` and `drift`. At t=0.125 the three reference values below must match within 0.00001. A constant or one shared phase fails the independent-bed test.
2. GREEN. Implement `pub fn sample(bed: Bed, seconds: f64) -> f64`. For finite positive hz and finite time and offsets, set u = 0.73 × seconds + drift, i = floor(u) and f = u − i. Smoothly interpolate sin(17.13i + 3.1) and the next integer's value with f²(3 − 2f). Mix 42% of this drift with 58% of sin(2π × hz × seconds + phase). No allocation or frame counter. Reject invalid parameters at the host boundary.
3. In the tests construct beds from lane b in −1, 0, 1 using hz = 2 + 0.08b, phase = 2.17b, drift = 37.4b. Expected samples in order are −0.6372146561, 0.6067294392, −0.0834733612. Check ±1 bounds, neighbor change below 0.15 and span above 1.2 over 600 ticks at 60 Hz. Check a fourth bed (1.6, 0.7, 11.0) for replay after out-of-order sampling.

**Done** · `blood test --release` exits 0, executes the new native tests and keeps the existing 170 green. Commit `feat(fire): sample independent flame beds in Blood`. Report files, test totals, exit codes and risks.

Launch after approval, unexecuted. Bind `{{card}} = pulse`.

```sh
opencode run -m 'opendesign/deepseek-v4.1-flash-eco' "Read prompts/blood-fire-engine.md with {{card}} set to pulse. Execute only that card."
```

### [ ] folds · Build reusable folded flame points once

**Files** are the folds row. Keep triangle emission, palette, tags, normals and the three log positions in the game. No web or native ABI edits.

1. RED. Extend the hearth tests to compare the ordered ten points produced by one `fire_lick` against the current arithmetic at two distinct origins and opposite lean directions. Add inline library tests of the missing function, including an exact base, two bends and a tip. Record the missing symbol.
2. GREEN. Add local `Dep { name: "fire" }` to brightwickcore. In `fire/fold.blood`, define copyable public `Tongue` with f32 fields x, y, z, lean, height and radius, and public `Point` with f32 x, y, z and lift. All fields public. Implement `pub fn point(t: Tongue, index: i32) -> Point` with a checked index in 0..9 inclusive. For 0–8 let row = index / 3 with integer division. Use the existing three width and bend coefficients, signs −1, 0, 1 and 0.009 forward keel from `fire_lick`. Preserve f32 operation order. Index 9 uses lean × 1.18, full height, depth offset 0.008 and lift 1. No heap storage.
3. Replace only the position and lift arithmetic in `fire_lick` with these ten samples. Retain vertex order, original colors and every index. An invalid index must fail before array access. Run the native tests including the 4,352-triangle hearth assertion.

**Done** · `blood test --release` exits 0 including exact point and tag tests. Commit `refactor(hearth): source folded flame points from fire`. Report files, test totals, exit codes and risks.

Launch after approval, unexecuted. Bind `{{card}} = folds`.

```sh
opencode run -m 'opendesign/deepseek-v4.1-flash-eco' "Read prompts/blood-fire-engine.md with {{card}} set to folds. Execute only that card."
```

### [ ] bridge · Sample Blood through the existing Wasm owner

**Files** are the bridge row. No ABI memory layout or renderer changes.

1. RED. In `tests/runtime.mjs` require a room 11 frame from a rebuilt module to expose a callable `firePulse`. It is absent on the baseline. Require the reference triplet and reject non-finite seconds and noninteger or out-of-range lanes before crossing into Wasm.
2. GREEN. Add the local fire dependency to brightwicknative. Expose `@export("fire_pulse") pub fn fire_pulse(seconds: f64, lane: i32) -> f64` in `abi.blood`. Map the three lanes to the parameters in pulse. Return zero for invalid raw lane values. Keep `version()`, `stride()`, `capacity()` and all offsets unchanged.
3. In `owner()` create one optional wrapper over `e.fire_pulse`. For the new module, throw RangeError on invalid host inputs. In `frame()` attach this same function to `data.firePulse` only in room 11, immediately after `views()`. Older modules without the export leave it undefined. Assert function identity across repeated frames, no function outside room 11 and stable memory length. Verify a clean return visit.

**Done** · `pnpm build && node tests/runtime.mjs` exits 0, the wrapper is callable, and the 30,000-tick runtime checks pass. Commit `feat(runtime): expose native fire sampling on hearth frames`. Report files, tested module hash, exit codes and risks.

Launch after approval, unexecuted. Bind `{{card}} = bridge`.

```sh
opencode run -m 'opendesign/deepseek-v4.1-flash-eco' "Read prompts/blood-fire-engine.md with {{card}} set to bridge. Execute only that card."
```

### [ ] integrate · Drive the room from Blood while preserving the renderer

**Files** are the integrate row. No unrelated materials, gameplay, assets or release edits.

1. RED. Add a spy sampler to the renderer tests. Require three calls in lane order −1, 0, 1 using one held time and the unchanged detail weight. The current path always calls the JS helper. Compare the new Wasm results to `hearthPulse` at 600 times per bed, plus 0, 1.25 and 9.95 seconds, with absolute error ≤0.00001.
2. GREEN. Extract the existing room-only uniform write as `export function setHearthPulse(gl, location, data, t, detail)`. Choose `data.firePulse ?? hearthPulse` once, call with (t, lane), and write the same vec4. Test the fallback, clock hold, room exit and reduced motion. Never allocate a per-frame object to pass the pulse. Document the public Blood API, units, finite domain, invalid inputs, native/Wasm contract and one non-OVO usage example.
3. Rebuild and check the game. Run the [baseline protocol](ovo-fire.md) against an isolated archive of 80df610. Use the local evidence harness when present. First run the supplied geometry probe unchanged against the original release. It must still find 1,240 tagged differences. In a separate external copy compare the rebuilt archive’s web Wasm to the candidate’s web Wasm, require deep equality of all vertex bytes in room 11 and require seen.size === 0 instead of 1,240. Retain every tag, index, pose and other-room assertion. Verify all four leaders, normal and close views, reduced motion, hold/resume, network, exact matched geometry, live clips and the full visual and paired performance matrix. If hardware or fixtures are missing, report the corresponding gate as unverified.

**Done** · `blood check && blood test --release && pnpm build && pnpm test` exits 0. Require 180/180 visuals, identical allocations and counts, and ≤+0.25 ms median paired GPU p95 per Low/Medium scenario across five alternating pairs before recommending release. Record evidence outside production files. Commit `feat(renderer): drive the hearth from the Blood fire library`. Report files, exit codes, hardware, evidence and risks.

Launch after approval, unexecuted. Bind `{{card}} = integrate`.

```sh
opencode run -m 'opendesign/deepseek-v4.1-flash-eco' "Read prompts/blood-fire-engine.md with {{card}} set to integrate. Execute only that card."
```

## Worker prompt

### Target

- Expert gap — isolate reusable geometry and time sampling while retaining an inexpensive GPU path.
- Raw material — use the pinned hearth, Wasm ABI and tests above.
- Method — run a failing contract check first, compare deterministic samples and replay matching camera inputs.
- Outside judge — use the Blood compiler, runtime assertions, pixel probes and hardware timings.

### Success Criteria

Use the selected card's done-check and the shared contract. Each card stops at its own boundary.

### External Context

Use the files in the card table and the baseline checks. Read the linked prior art only as background.

### Optimized Prompt

```prompt
Work only on card {{card}} in plans/blood-fire-engine.md. You are the 1214-eco worker in the Brightwick checkout. Read the shared contract, dependencies, card, named source and tests before editing. Check git status --short and protect unrelated changes. Stop if the prerequisites, branch or tested baseline disagree with the plan. Report the exact discrepancy.

Use the existing hearth at 80df610 as the reference. Make the card's first new assertion fail for the stated reason, record the output, then implement the smallest change inside its file list. Reuse the current simulation clock and renderer. Keep the library independent of rooms, characters, clocks and GPU resources. Preserve both O openings, the V, depth, all four leaders and the current mesh budget. Allow only the local fire dependencies named in the plan. No external code, extra passes or production assets.

Run the card's done-check. Compare the measured result with its explicit criteria and the edge cases in the plan. Never weaken a check to get a pass. If blocked, stop with the failing command, observed output and smallest next action. Update only this card's progress and evidence in the plan. Commit the card and plan together locally after checking the staged diff. Do not start another card, alter unrelated sessions, publish, post, deploy or refresh release files.

Return status, owned paths and line counts, commands with exit codes, RED and GREEN evidence, local commit, remaining risks and any unverified acceptance checks.
```

Saved in [prompts/blood-fire-engine.md](../prompts/blood-fire-engine.md).

### Adapter Notes

The launches specify 1214-eco, one fresh process per approved card, under 50k tokens. Never run them during planning. The checkout stays serial. Bind the one variable exactly as shown.

### Eval Set

Prepared cases include a fourth emitter, reordered timestamps, exact folded vertices, invalid lanes, legacy Wasm, the two adult foreground occlusions and the five-pair GPU gate. Only the reference fireplace and tool syntax were exercised during planning. No worker or prompt comparison has run.

### Optimization Log

Added explicit sample values, archive parity, cache invalidation, ABI compatibility, draw and allocation limits, plus a repeatable timing gate. Excluded a speculative fluid solver and unrelated game features.

### Residual Risks

Wasm math precision, hidden build inputs and host call cost require measurement. Paused sessions, old private saves and publication access are never assumptions. If a card fails, revert only its local commit after authorization, rebuild the local module and rerun its check against the last passing card.
