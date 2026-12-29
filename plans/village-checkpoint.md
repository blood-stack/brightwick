# Resume a village walk

Restore the selected walker after a fresh start, room selection and furniture replay. The caller owns storage and the Wasm interface.

- [x] Test all four walkers, camera samples, collisions, malformed coordinates and every exit.
- [x] Validate against simulation geometry. Keep a rejected save at spawn and return indoor walkers to the correct building.
- [x] Check native tests and release inputs. Review the scoped public diff before pushing.

A restore must never push the ball, move another actor or clear progress. Keep the normal room entrance free. Revert this slice and refresh Wasm to roll back.

## Verification and review

- RED on Blood 0.0.25. The release suite refused the new tests with unbound_name for resume_walk.
- GREEN. blood check passed and blood test --release passed 130 of 130. The tests exercise all twelve walker and room combinations with accepted and rejected saves.
- pnpm refresh-wasm changed only the input fingerprint. node scripts/prepare.mjs --vercel --dry-run verified the unchanged module.
- Reviewed the public diff for private data and unrelated changes. Only the coordinator adds the export, connects browser saves and verifies production.

Use room_clear for existing room fixtures and furniture. There is no separate ladder obstacle in this simulation. Outside, use clear and actor radii with a stationary ball check. The walking routine can displace the ball. Keep saved yaw within the simulation's signed half turn.
