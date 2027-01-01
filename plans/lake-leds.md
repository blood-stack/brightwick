# Star Lake Christmas LEDs

- [x] Reproduce glare in the night canoe shot and check daytime size.
- [x] Keep eight lights and the cable. Use tiny colored LEDs, staggered flashes and steady reduced motion.
- [x] Check the lake, canoe, both asset paths and release build.

Protect other room lighting and paddle audio. Revert this commit to roll back.

The old strand failed the halo check. Chrome reproduced the nighttime white band after Blood Browser returned WebGL 1285. At 960 × 640 the new night view showed eight distinct LEDs. Pixel comparisons confirmed alternating brightness and steady reduced motion. Daytime, both mesh paths, pnpm test, node scripts/check-canoe.mjs and Vercel input verification passed.
