# Wisteria canopy patch

Apply the supplied `assets/house-prototype/wisteria-canopy.patch` to the estate gate wisteria, then ship it as the patch release v3.0.2.

Scope: geometry only in `brightwickcore/estate.blood`. No save, collision or interaction changes. The patch replaces the formula-driven bunch heights with a fixed 16-entry drop table, raises the canopy, seats the foliage deeper into the wall and swaps the second tip to the rounded flower form.

- [x] Capture `git status --short` first. Keep the untracked reference assets, screenshots and supplied patches local.
- [x] `git apply --check` then `git apply` the patch. It applied cleanly with no fuzz; `git diff` matches the supplied hunk.
- [x] Reproduce the pre-existing build blocker: the local Blood default is 0.0.26 while `package.lock` pinned `math` at v0.0.25. The same error occurred with the patch stashed. Ran `blood pkg update`, which changed only the math ref, commit and hash.
- [x] `npm run build` built `web/brightwick.wasm`. `node tests/estate.mjs` and `node tests/estate-walk.mjs` passed.
- [x] Bump to 3.0.2: changelog entry, What's New tip, browser title, README link and production verify command, smoke-test row, release tag.

Verification to run before tagging: `blood check`, focused tests, full `npm test`, `pnpm refresh-wasm`, `node scripts/prepare.mjs --vercel --dry-run`, `node tests/preview.mjs`. Then commit the source, lockfile, docs and the deploy pair together, tag v3.0.2, push main and the tag, and confirm both public routes with `node scripts/verify-live.mjs v3.0.2`.

Risk: the drop table is per-side symmetric by index, so the west and east canopies mirror. Review at noon and dusk in Chrome before publishing. Rollback is the previous tagged build plus this single-file revert; saves are unaffected.

## Release

- [ ] Push main and tag v3.0.2.
- [ ] Verify https://brightwick-hp.vercel.app/ and https://bloodstack.dev/brightwick/ against the tag.
