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
- v1.0.2 — Softer smile, smoother companion heads and hair, clearer garment lettering, calmer water, foreground-first drawing. Ground ordering and companion tests failed on v1.0.1 and passed after the changes. Blood check, 61 release tests, Wasm build and Node suite passed. Full scene 98,640 triangles. Two matched 600-frame Chrome runs yielded 58.6–59.0 callbacks/s vs 56.9–58.6 originally, but p95 GPU queries increased from 29–33 to 37–38 ms. Hold promotion until isolated rendering and further optimization checks.

## Persistent testing

- [x] Keep the existing service on 3002. Verify all advertised endpoints, including the game module.
- [x] Build changed Blood sources before serving Wasm. Check concurrent reloads and failed builds without replacing the last good binary. Retain the health timer and avoid per-frame polling.


The service passed crash recovery, manual restart, enablement, linger and timer checks. Removing the build stamp and requesting all three addresses produced a new Wasm inode. A second check kept that inode and identical bytes. The health timer now probes HTML so a compiler error cannot cause a restart loop. Existing tabs update on reload.

- v1.0.3 — Two filtered shadow samples, 2× garment filtering and distant trees last. Two isolated 16-frame batch trials averaged 0.81–0.89 ms per frame vs 1.00–1.04 ms original. Asynchronous GPU timing still spiked, so keep testing.

- v1.0.4 — Restored original batch order and used a mip bias without anisotropy. Median GPU query returned to 1.04–1.19 ms. Compare knit detail before promotion.

## Photo reference pass

Use the two supplied photos privately to guide the couple, teddy and seal. Keep faces illustrated. Model the glasses and hair in 3D, paint the eyes onto the curved heads, and check silhouettes from both sides. Use unused fabric atlas cells, with no new per-frame draw or texture allocation. Preserve gameplay, heights, controls and framing.

- v1.0.5 — Photo-guided portrait trial. Kevin has a close crop and rectangular frames. Helen has a side part and chestnut ends. Harry wears red tartan. Filippe has an embroidered expression, bucket hat and striped scarf. The centered-face test went from red to green. All 62 Blood tests, build, Node tests and front/side Chrome captures passed. Full scene decreased to 93,672 triangles and the atlas uses half the texels.
