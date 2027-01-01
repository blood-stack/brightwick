# Natural movement and face proportions in Bath time

Make Harry Pawter climb and laugh smoothly, and keep Filippe's familiar face visible without his hat. Test each problem independently, integrate both changes in the staged scene, then check the full family story in the browser.

## Contract and starting point

Base b832e23. Keep the 22-second host clock, four leaders, late join, Replay, Done, reduced motion, saved outfits and walking positions. Kevin runs the tap and wraps the towels. Helen adds foam and dries the pair. Filippe gives Harry a crown and Harry laughs. Preserve the shared meshes, normal town and pool animation, and all public interfaces. Leave the existing untracked assets and attachments alone.

See [measurements](../docs/postmortem/2026-12-31-bath-motion.md). Use the town gait in `brightwicknative/abi.blood` and `brightwickcore/sim.blood` as a reference. The bath has its own relaxed plush limbs. Use their pivots from `web/swim-motion.js` with `joint` and `frameActivity` from `web/scene.js`.

## Cards

Each test writer works in `.worktrees/<card>` on `swarm/<card>`. Only edit the listed test. The lead supplies the matching Wasm, confirms both failures, integrates the tests and records evidence with the fix. No worker publishes a failing branch.

| Card | Owner and files | Outcome and done-check |
|---|---|---|
| harry-motion | Test writer, `tests/bath-time.mjs` | Sample all four leaders at 10 ms intervals in normal motion. Bound jumps at the laugh, dryer and camera transitions. Require moving legs and connected shoulders and hips. `node tests/bath-time.mjs` fails on the original motion. Commit `test(bath): catch rigid strides and abrupt transitions`. |
| filippe-profile | Test writer, `tests/bath-profile.mjs` | Use the actual room 17 variant 1 mesh. Project the bare face through town and bath matrices. Check neutral poses within 5% of town and rigid head axes throughout. `node tests/bath-profile.mjs` fails on the original profile. Commit `test(bath): compare projected seal proportions with town`. |
| bath-integration | Lead after both tests, `web/bath-time.js`, `package.json`, deploy fingerprint | Ease actor motion in absolute time, articulate Harry, keep feet above the rim, follow his head with the crown, remove head deformation and ease camera changes over 450 ms. Register the profile test. Refresh the package-dependent Wasm fingerprint. Run both tests and `node tests/swim-wardrobe.mjs`. Expect exit 0. |
| playtest | Lead after integration, smoke tests, check script, incident and this plan | Check room 17 at 1280×720, 390×844 and 568×320. Verify entry, crown, paired towels, dryer and ending. Run `pnpm test` and `node scripts/prepare.mjs --vercel --dry-run`. Verify the pushed build at brightwick-hp. Commit `fix(bath): smooth Harry’s movement and preserve Filippe’s proportions`. |

## Worker prompt

- **Target** — Two independent regression writers. Compare real motion and projected vertices against the town rig. Use Node assertions as the outside check.
- **Success Criteria** — Each card's done-check must expose the named defect first, then pass unchanged after integration.
- **External Context** — Read the matching card, its files and the references above. Use the wardrobe test for the 36-byte vertex layout.
- **Optimized Prompt** — [Worker template](../prompts/bath-motion-worker.md). Set `{{card}}` to the exact card name.
- **Adapter Notes** — From each assigned worktree run the corresponding command below. The lead owns integration and playtest.
- **Eval Set** — Check the old and fixed scenes, late join at 11 seconds, reduced motion, and restored outfits on exit.
- **Optimization Log** — Measure visible shape independently of the hat. Test across transitions as well as at key poses. Avoid global changes.
- **Residual Risks** — Watch for rim, towel and crown clipping. Roll back the scoped fix and matching fingerprint together if needed.

```sh
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/bath-motion-worker.md. Set {{card}} to harry-motion.'
opencode run -m opendesign/deepseek-v4.1-flash-eco 'Read prompts/bath-motion-worker.md. Set {{card}} to filippe-profile.'
```

## Progress, evidence and review

- [x] Existing bath, wardrobe, swim motion, town and bench tests passed on the unchanged checkout. Both defects were measurable.
- [x] Confirm both new regression failures. The original scene failed at the camera cut at 8,000 ms and the 0.716 face ratio at 5,000 ms. The motion probe also found a 0.124-unit step at 13,000 ms.
- [x] Integrate the staged pose and framing changes. Both writers reached their time limits after drafting tests. The lead corrected the profile fixture to select actor 2 and the bath wardrobe, simplified the motion sweep and reran both on the original build before integrating the tests.
- [x] `node scripts/check-bath.mjs`, `pnpm test` (59 scripts) and `node scripts/prepare.mjs --vercel --dry-run` exited 0. The package change needed a new input fingerprint. The Wasm bytes stayed identical.
- [x] Blood Browser exercised captions and controls. Its 1.2-second WebGL limit cut off room geometry. Chrome rendered all seven beats and replay at all three sizes without GL errors. Reduced motion and Done passed in portrait. Host tests covered joins and replay.
- [x] Pushed the scene fix as 32dac94 on main without a version change. The automatic Vercel production deployment for that commit reached Ready. Both public routes and all three local routes served matching HTML, Wasm, bath, camera and activity modules. Chrome completed the live scene and returned Harry to room 17 with the completion flag saved. Posted the verified play links and steps to try.
