# Harry’s paw position

Keep Harry upright when walking. Show the blue fabric underneath each foot when the leg swings up to sit.

- [x] Compare the reference with the neutral mesh. The seated photo led to a forward-facing pad even at rest. No matching prior pose incident surfaced.
- [x] Check straight legs and underside placement against the previous build.
- [x] Adjust Harry’s default feet and verify standing, walking and bench views.

Keep the hip pivots, wardrobe and other characters intact. Check floor contact and bench clearance. Revert the mesh and paired Wasm together if needed.

The previous paw mesh failed the neutral depth check and the old stride failed the walk test. The first underside pass left a 16 mm blue edge. Flattening the foot around a 1 mm pad removed that edge. Chrome front and side renders at rest, both stride extremes and seated showed hidden pads, a sliver on the lifted foot and two full pads respectively.

Blood 0.0.25 check and 142 release tests passed. The full pnpm suite passed, including the bench, stride and 30,000-tick checks. Vercel build inputs verified.
