# Brightwick 4.2.0

Release Break from 62ef6fe on main as v4.2.0. The last release was 4.0.0. Keep earlier entries, saves, the seven dances and the approved gameplay code intact. Refresh the public card using the actual family dance in the game.

- [x] Check the published version, tag availability, main, Vercel Git connection and original Blink reports. Preserve existing loose files.
- [x] Require the new dance to appear in the preview, update the title, guide, release tip and changelog, and review the generated card at full and sharing sizes.
- [x] Run release checks and play the dance in Chrome. Confirm the Wasm and gameplay sources still match the tested implementation.
- [x] Confirm the staged patch, prepare the release notes and verify local links. After committing, fetch and rebase, recheck, push the branch and matching tag, then verify both live hosts before announcing.

Keep published tags immutable. Roll back a bad deployment to the previous working build and issue a new version. Back up the shared save before moving the host to the tagged directory. Release evidence belongs with the release changes.

## Verification and delivery

The refreshed preview check initially rejected the previous drawing-room title. After regenerating the screenshot with `node scripts/social-preview.cjs http://127.0.0.1:3002/`, both the 1280 × 640 PNG and the 400 px view showed all four dancers. The image is 960,791 bytes and the page uses its new fingerprint. See [preview notes](../docs/postmortem/2027-01-01-4-2-preview.md).

`blood check`, `blood test --release` (169 passed), `pnpm build`, `pnpm test` (65 scripts), `node tests/preview.mjs`, `node tests/whats-new.mjs` and `node scripts/prepare.mjs --vercel --dry-run` exited 0. The 390 × 844 Chrome run showed the new release note, accepted a tap on Break and returned to walking mode on Escape with no console or WebGL errors. Seven local files matched on the PC, Wi-Fi and tailnet links. Only the HTML and release list changed under web. The [wardrobe and choreography checks](breakdance.md) still apply to the same gameplay bytes.

Milestone `chore: release Brightwick 4.2.0`. Check the production SHA, run `node scripts/verify-live.mjs v4.2.0`, verify the shared village, compare the new image in the open Blink tab, then publish the release notes and play links. The catalog has its own deployment.
