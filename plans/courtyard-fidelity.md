# Courtyard fidelity

Refine the existing illustrated village through matched Chrome captures. Keep the four likenesses, controls, camera and adaptive limits intact.

- [x] Inspect the reference and existing portrait and courtyard captures. Flat paving, faceted faces, segmented glasses and open oval mouths dominate close-ups.
- [x] Test smooth silhouettes, curved smiles and rounded paving before implementation.
- [ ] Compare portrait, courtyard and mobile captures after geometry and shading passes. Reject distracting detail or artificial shine.
- [ ] Check Blood, Wasm, browser recovery and frame budgets. Review the diff and push the verified change.

Risks include mesh limits, floating details in profile and texture shimmer. Revert the single app commit and rebuild to roll back.

Performance gate added after the initial inspection. Compare identical 2560 × 1440 Chrome sequences against the original build on the GTX 1070. Keep draw counts, pixel dimensions and quality fixed. Offset smoother contours with continuous glasses and open-bottom stones. The two new release tests failed on the original mesh and mouth as expected.

## Visual versions

- v1.0.0 — Original courtyard at 2b8a084. Saved its renderer and Wasm for matched measurements.
- v1.0.1 — Geometry trial. All 59 release tests, Blood check, Wasm build and Node suite passed. Full scene decreased from 99,796 to 96,600 triangles. Chrome front and side views show smoother rims and faces. Corners of the smiles still look sharp. Next pass should soften the expressions and restore contrast in the paving.
