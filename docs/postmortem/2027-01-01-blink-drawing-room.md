# Brightwick 4.0 image in Blink

The web Slack preview paired Brightwick 4.0.0 text with the previous courtyard picture. The release checks compared the direct PNG and CLI audit, which both reported the new 834,528-byte image. They missed the picture rendered through Blink’s web path. Compare both paths before changing the release.

The query “stale Blink open graph social preview old image cache” stopped on the existing local-backup-restore-stdin-confirmation and local-hex-terminal-paste-keeps-dictation ledger errors. No stored fix applied.

The same destination in the original Chrome tab displayed the courtyard even after pressing Preview again. A fresh Chrome profile displayed the fireplace. Both used the same unversioned image URL. The proxy returned the new bytes with no-store, so a fresh fetch could not reproduce the old frame. The prior release and the new release reused one image URL. A content-specific URL lets the tab request the new artwork without clearing any browser data.

## Resolution

The release keeps the canonical game URL. Both social tags now name the same PNG with the first twelve SHA-256 characters as a query parameter. The generator updates both links every time. The existing image can be synced with `node scripts/social-preview.cjs --sync` or inspected with `--sync --dry-run`.

The regression initially failed on the unversioned Open Graph field. It now checks both tags, changed bytes at the same filename, dry run and two consecutive syncs. A fresh game capture in a separate directory produced the same 834,528 bytes and key 3413c6b7c54c. After publishing, repeat the Slack preview in the affected tab and compare its image with the release PNG.
