# Keep Helen available for chat

- [x] Reproduce the lost prompt after walking east from spawn.
- [x] Give Kevin time to talk after approach. Preserve yielding, idle patrol and speaker cycling.
- [x] Check the native simulation, Wasm selection and Chrome input.

Risk is a stuck patrol. Test departure after the visit and revert the scoped commit to roll back.

The simulation reuses the patrol pause and the web selector keeps near ties while stationary. Both tests failed before their respective changes. On an isolated snapshot of ed80a19 plus this fix, blood check, blood test --release (79), pnpm build and pnpm test passed. Chrome opened Helen’s dialog after a one-second wait with E and touch. Repeat the reset and walk-right check in docs/smoke-tests.md on release.

Milestone “fix: keep Helen available for conversation after approach” excludes concurrent courtyard edits. Publish only the committed web build to the CLI-managed project and verify the alias and greeting.
