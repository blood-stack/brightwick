# Brightwick 4.0.0

Release the drawing room on main and v4.0.0. Lead with a real family portrait in front of the OVO fireplace in the game preview, beginner guide and GitHub release. Bloodstack serves this app through the brightwick-hp rewrite. Its catalog thumbnail is a separate file.

- [x] Confirm 3.19.0 on both public addresses, inspect the prior card with Blink, and check the public repos and their Vercel main bindings. Protect the existing untracked files. Ship 3c6c58b with this release.
- [x] Check the title, image descriptions and guide against the newest release. Update the generator and inspect the full card and a 400 px copy. Keep the unbranded shot for the guide.
- [x] Run blood check, blood test --release, pnpm build, pnpm test and the release fingerprint check. Compare the local, LAN and tailnet builds. Check the actual drawing room and release notes in Chrome.
- [x] Review the public diff, confirm the upstream and prepare the tag. After committing, fetch, rebase and verify. Push main with the new lightweight tag, verify the Vercel SHA and compare both routes using scripts/verify-live.mjs. Publish release notes and rerun Blink. Announce verified links only.

Keep the 3.19.0 release and prior notes. No changes to saves or the Wasm inputs in this packaging step. If deployment fails, restore the previous production deployment and publish a corrective version without moving the tag.

## Verification and release handoff

The preview test failed first on missing matching image descriptions. The 4.0 catalog check also failed against the previous tile. Both passed after the updates. Blood check, 169 release tests, build, preview, What’s New, 65 pnpm test scripts and the release dry run exited 0. Compiled Wasm and the input stamp matched deploy/. The local, Wi-Fi and tailnet URLs passed scripts/brightwick-url.mjs. Chrome showed the 4.0.0 tip and opened the furnished room with zero WebGL errors. The full 1280 × 640 card and its 400 px copy show all four walkers and three fires. GitHub served the exact checked PNG after the Settings upload.

Milestone `chore: release Brightwick 4.0.0`. Back up the shared village before switching its pinned release directory. Check scripts/verify-village.mjs without signing either player in. Validate the production commit, both sites, release, catalog and private announcement after the push. The separate incident index has pre-existing validation errors. See the [preview checks](../docs/postmortem/2027-01-01-release-preview.md).
