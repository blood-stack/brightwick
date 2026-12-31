# Wisteria interiors patch release v3.0.3

Apply `assets/house-prototype/wisteria-interiors.patch` to the seven Wisteria House rooms, then ship it as the patch release v3.0.3. The supplied patch is the decoration pass from [the interiors brief](../docs/wisteria-interiors-chatgpt-diagnostic.md).

Scope: geometry and colour only in `brightwickcore/bedroom.blood`, `brightwickcore/estate_rooms.blood` and `brightwickcore/hearth.blood`. No save, collision, interaction or control changes. Keep the floor plan, cutaway view and every activity.

- [x] Captured `git status --short` first and kept the untracked reference assets, screenshots, supplied patches and private session records local.
- [x] Kept the uncommitted camera-crop work out of this release. It carried debug `console.log` lines and a separate `fit` ABI change, so it was stashed in `stash@{0}` and the six files were left at `HEAD` for the build. A dev server briefly rebuilt against that WIP and failed with `rejected unbound_name: fit`; the clean rebuild below replaced it.
- [x] `git apply --check` then `git apply` the patch applied cleanly with no fuzz.
- [x] `blood check` passed and `blood test --release` ran 160 of 160. `npm run build` and `pnpm refresh-wasm` produced an identical pair; `node tests/estate.mjs`, `node tests/estate-walk.mjs`, `node tests/village.mjs` and full `npm test` exited 0.
- [x] Bumped to 3.0.3: changelog entry, What's New tip, browser title, README link and production verify command, smoke-test row, plan. `node tests/whats-new.mjs` and `node tests/preview.mjs` pass, and `node scripts/prepare.mjs --vercel --dry-run` verifies the module.
- [ ] Review the shelf, moon, cocoa, cushion and bed changes at noon and dusk on desktop and portrait in Chrome before publishing.

Release: commit the source, deployment pair, docs and plan together, tag v3.0.3, push `main` and the tag, then confirm both public routes with `node scripts/verify-live.mjs v3.0.3`.

Risk: the reading desk swaps `TIMBER` for a darker board colour and offsets the page prints, so check the shelf reads correctly at walking zoom. The moon picture moves from the east console of the gallery to the west wall, so confirm it stays visible from the doorway. Rollback is the previous tag plus a single revert of the three room files; saves are unaffected.

## Release

- [x] `blood check` ok, `blood test --release` 160/160, `npm test` exit 0, `whats-new` and `preview` tests pass, `prepare.mjs --vercel --dry-run` verified the module.
- [x] The refreshed Wasm is byte-identical in `web/` and `deploy/` (`515b874d…`), and both were built from a tree that excluded the stashed camera work.
- [x] Chrome smoke check on the local preview: `Brightwick 3.0.3 · Wisteria House` title, no build error, the village renders with the family, game ready with no console failure. Room-by-room framing at noon and dusk remains the open manual check below.
- [x] Pushed main `9ea75ee` and tag v3.0.3. `node scripts/verify-live.mjs v3.0.3` matched 99 files at https://brightwick-hp.vercel.app/ and https://bloodstack.dev/brightwick/.
- [x] Blink audit on the live card served the 1280 × 640 PNG at 550,155 bytes with title, site, description, canonical and card variant read from the page tags.
- [x] A separate process kept rewriting the stashed camera-crop files during and after the release. They stayed unstaged and out of the tag; the stash is kept for the owner of that work.
