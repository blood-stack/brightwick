# Star Lake oars

- [x] Reproduce the overly wide blade in the compiled model.
- [x] Reshape the shared paddle without moving its origin or changing the stroke.
- [x] Rebuild the release and run the canoe tests. Width failed before the change and passed afterward along with grip, rail and water checks.

Review risk is visual clearance during rowing. Revert the model and test together and rebuild Wasm to roll back.
