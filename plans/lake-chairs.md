# Adirondack chairs at Star Lake

- [x] Keep four seats, their spacing, facing, family poses and collision bounds. Use the existing wood material with or without the optional pack.
- [x] Check the slatted backs and armrests, then rebuild and verify both render paths.
- [x] Review seating and release artifacts. Revert the scoped commit to roll back.

The packed bistro chair bypassed the offline geometry. Leave its pack slot intact for compatibility. Watch for overlap between adjacent arms.

Both geometry checks failed on the prior chairs. After pnpm refresh-wasm, node tests/openvfx.mjs, pnpm test and the Vercel input check passed on main. Blood Browser rendered the chairs but misplaced body parts in the photo. Chrome showed all four seated correctly with separate armrests. Publish the verified build and compare the live Wasm digest.
