# Refresh the Brightwick image in Blink

Make the Slack card for the existing Brightwick URL show the 4.0 family portrait in a tab that previously loaded the courtyard. Keep the game version, canonical page, original PNG, other sites and saves unchanged. Preserve the 4.0.0 tag and unrelated local files.

- [x] Reproduce in the existing Chrome tab. Pressing Preview again kept the courtyard. A clean Chrome tab and the CLI fetched the 834,528-byte fireplace PNG. Both releases used the same picture URL.
- [x] Fail the preview test on the missing content key. Give both image tags the same digest of the PNG. Sync on new capture and offer a dry run for existing artwork.
- [x] Verify the metadata, existing tests and unchanged release Wasm. After publication, compare both live copies to the deployed commit and check the same Blink tab without clearing its cache.

Rollback by reverting this commit. An old client may retain a rendered card until it requests another preview. See the [incident](../docs/postmortem/2027-01-01-blink-drawing-room.md).

## Release checks

Milestone `fix: refresh Brightwick link previews when the artwork changes`. The new regression failed on the Open Graph image URL before the change. The sync dry run preserved the file, a second sync produced no changes, and a new isolated Chrome capture matched both original images. The preview and What’s New checks, 65 scripts in pnpm test, and the Vercel Wasm dry run passed. The tailnet served the correct HTML and keyed image. The original game tag remains on the playable release. Compare production against this follow-up commit since the two metadata lines differ from that tag.
