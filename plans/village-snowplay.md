# Snowman catch

Give either snowman a quick three-return rally. The village host owns entry,
input, HUD, exit and cancellation. The rally owns timing and a detached pose.

- [x] Exercise both locations and four walkers against real Wasm.
- [x] Reuse group 5 and the existing star pose. Keep the rolling ball intact.
- [x] Check timing, misses, reduced motion and the detached frame.

Use volley(index,x,z,reduced). Call step(ms), hit() for a tap or F and
view(frame,width,height) before drawing. Read label, score and finished.
A miss ends play without changing saves. Drop the session to restore walking.
Check for foreground obstruction and HUD overlap during host integration.

Verified with `node tests/snowplay.mjs` against deploy/brightwick.wasm and
`node --check web/snowplay.js`. Initial checks failed on the missing module
and the round ground impact before the splat. Both pass. The integrated checks below cover host input and framing.

The host uses the two actual snowman positions, shows “Tap on gold”, tracks a three-catch run and allows instant replay after a splat. Real catch scores and all three prizes survived reload at both snowmen. A shader offset makes the chosen snowman bob on the return. Reduced motion retains status and score without jumping.
