# Outfit retirement contract

The fitting room archives a look without deleting anything. Archive is
player-local and reversible. Retirement is the later, permanent model cleanup:
it removes the archived looks from the Wardrobe bake so nobody spends tokens
reworking an outfit the family no longer wants.

Deliverable: a shortened model build plus tombstones, with every thumbnail,
slot and save still working.

## Where the data lives

- `web/boutique.js` `looks` — the permanent 19-slot catalog per walker.
  **Never reorder, renumber or shorten it.** Rail slots, saved wear indices and
  the 19-column thumbnail sheet all depend on this order.
- `state.archived[actor]` in the village save — ids the player archived,
  hidden from the live rail, reversible with Unarchive.
- `web/looks-retired.js` `retired[actor]` — names the cleanup removed.
  The matching name stays in `looks`, so the fitting room still draws the
  thumbnail greyed out with a Deleted badge.
- The fitting room's Copy button prints `Walker: slot. name [deleted]` lines
  ready for the cleanup prompt.

## Cleanup steps

1. Collect the archived list. In game, open the fitting room, press the
   `Archived (n)` filter, then Copy. Paste it into the cleanup prompt. Never
   guess which looks are unwanted.
2. For each retired actor/look, delete its line from `scripts/wardrobe.sha256`,
   its `CUTS`/`MATCH` entry and any `fit()` or `bake()` special case in
   `scripts/import-wardrobe.py`.
3. Mark the look name in `web/looks-retired.js`. Keep the name in
   `web/boutique.js`; do not renumber later slots.
4. Keep the wardrobe block count at 240 rows. `installWardrobe` in
   `web/runtime.js` validates exactly 240 rows, and `arrange` packs look ids
   into a fixed bitfield. Emit empty meshes (`nv=0`, `ni=0`) for a retired
   look's six rows instead of dropping rows or shifting offsets.
5. Keep the retired rectangle in `web/wardrobe-looks.webp`. That 19×4 portrait
   sheet is separate from the model atlas, so copy the old pixels into the
   regenerated sheet instead of rendering a look whose mesh is gone. Never
   resize or reorder the sheet.
6. `resolveWear` already remaps a worn retired look to the first live look, so
   old saves stay valid. Verify it in `tests/boutique.mjs`.
7. Update `tests/wardrobe-fit.mjs` and `tests/wardrobe-import.mjs` budgets for
   the removed meshes, keep `tests/boutique.mjs` green, then bump the version
   with a CHANGELOG entry and refresh `web/whats-new.js`.

## Done checks

- `node tests/boutique.mjs`, `node tests/wardrobe-import.mjs`,
  `node tests/wardrobe-fit.mjs`, `node tests/village-state.mjs`.
- `scripts/check-wardrobe` still passes and the served `wardrobe.bin` matches
  `web/wardrobe.bin`.
- Reload an old save wearing a retired look: the family wears the first live
  look, and the fitting room shows the retired tile with Deleted.
- Archiving then unarchiving returns the tile to the live rail with its
  original thumbnail and number.

## Never

- Delete a name from `looks`, or shift a survivor into a retired slot.
- Regenerate the thumbnail sheet with a different column count.
- Re-bake a retired look because its portrait is missing.
- Turn an archive into a retirement without the player asking for cleanup.
