# Brightwick 2.7.0 release

Relabel the 2.6.1 swim and What’s New build as 2.7.0. The 2.6.1 tag and its
published guide stay in Git history, but `main` treats 2.6.1 as an internal,
unannounced build so players see one release instead of two near-identical
entries.

## Scope

- Bump the browser title, the What’s New release list and the changelog heading.
- Move the guide and its three screenshots from 2.6.1 to 2.7.0.
- Update the README, smoke test and release plan references.
- Tag `v2.7.0`, deploy to `brightwick-hp`, and post the update to the Brightwick
  Discord channel.

## Decisions

- Keep the gameplay identical: this is a numbering change, not new content.
- Keep the 2.6.1 git tag; only `main`’s public docs and release list change.

## Checks

- [x] `node tests/whats-new.mjs` and `node tests/preview.mjs` pass, and every other `pnpm test` entry passes. `tests/runtime.mjs` fails only on the pre-existing Blood 0.0.26 toolchain versus the pinned v0.0.25 `math` edge; no Blood sources changed in this release.
- [ ] Full `pnpm test` passes.
- [x] `node scripts/prepare.mjs --vercel --dry-run` reports `web/brightwick.wasm verified`.
- [x] PC, Wi-Fi and Tailscale previews verify the checkout and serve `<title>Brightwick 2.7.0`.
- [x] `v2.7.0` is pushed; `node scripts/verify-live.mjs v2.7.0` reports 88 matching files at brightwick-hp.vercel.app and bloodstack.dev/brightwick. The guide and changelog links return 200 and the update was posted to the Brightwick Discord channel.

## Rollback

Revert the release commit and retag the previous verified build. The 2.6.1
screenshots and guide remain available at the 2.6.1 tag.
