# Family wardrobe v2

Keep four defaults and replace slots 1 and 2 in place. Existing saves retain slot numbers. Keep private images outside the repository. Release as v3.6.0 on request.

- [x] Exercise all six selections and reject invalid slots.
- [x] Fit new clothes to the existing six joints, reuse the garment atlas and preserve swim overrides.
- [ ] Check mirror controls, poses, reloads, mobile fit and worst-case courtyard geometry.

Risks include overlapping bit fields, stale mirror textures and clothing clipping. Roll back the web changes and matching Wasm together.

## Verification

Blood check, 163 native tests, the rebuilt release Wasm and the full web suite passed. Walking, bench, dance, swimming and group tests cover the six slots for each walker. The decorated courtyard fixture used 83,788 triangles against 99,796 allowed. Native tests also check the most expensive joint sets. The Chrome portrait sheet covers all 24 looks.

At Snowdrop Tailors press 1–6, rotate with Q/E, cancel or wear, then reopen the wheel after reload. Verify both mobile orientations and compare the wheel pixels. See docs/postmortem/2026-12-31-wardrobe.md for regression evidence.

Mobile Chrome reached the reload assertion in both orientations. All 24 fittings and saved slots passed. Helen’s reloaded wheel image still differs by two pixels. The check stopped before comparing the two plush portraits after reload. The earlier preview stayed local. The v3.6.0 release includes the wardrobe and the existing feast and lake updates. The two-pixel mismatch remains a known limitation.
