# Shared outdoor time

Use the existing village clock for all outdoor lighting. Keep indoor lighting, photo filters and the 15-second tent sleep. No new save keys or network protocol changes.

- [x] Trace fixed trail times and missing town and beach shading.
- [x] Reproduce outdoor differences and check sleep against the real clock.
- [x] Share outdoor classification between sky and shader, then update the clock only on completed sleep.
- [x] Check the suite, rendered light and production build inputs.

Watch for indoor spill, a campfire changing the time and old trip phases overriding the clock. Revert the scoped change to roll back.

## Results

Before the change, town kept the same sky through dusk and tent sleep left the clock at zero. Chrome verified morning, dusk and night pixels in all six outdoor areas, stable hall sky and a forest save resuming at 161.8 seconds despite its old day flag. The isolated release passed pnpm test, node tests/multiplayer.mjs and the Vercel dry run. Verify the deployed modules against the pushed commit.

Run scripts/outdoor-light.cjs with Node, a running game URL and the browser CDP endpoint. It needs playwright-core. Use chrome for the last argument when Blood Browser cannot complete WebGL readback.
