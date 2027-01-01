# Outfit cleanup worker

Use when the player asks to clean up archived outfits, following
[the retirement contract](../plans/outfit-retirement.md).

The player archives looks in the fitting room (`Archived (n)` filter, then
Copy). Their pasted line looks like:

```
Kevin: 7. Outrun; 9. Gridlock [deleted]
Helen: 15. Last Light
```

Work rules:

1. Treat the pasted list as the only source of unwanted looks. Do not retire a
   look the player did not list.
2. For each listed look, replace its `sha256` line in
   `scripts/wardrobe.sha256` with `retired <name>`. Keep the line where it is:
   the source index fixes the six wardrobe rows and the look's id. Never delete
   the line and never reorder the file.
3. Add the exact look name to the matching actor row in
   `web/looks-retired.js`. Keep the name in the `looks` catalog in
   `web/boutique.js`; the slot and thumbnail stay.
4. Leave `bake()`'s empty-mesh path alone. `scripts/import-wardrobe.py` emits
   six empty rows for `retired` lines, so the 240-row wardrobe and the 2 MiB
   budget stay stable.
5. Do not regenerate `web/wardrobe-looks.webp` from a run that renders retired
   slots. Keep their existing pixels; the fitting room greys them and shows a
   Deleted badge.
6. Drop the retired name from `CUTS`, `MATCH` and the `fit()`/`bake()`
   special cases so no later rework touches it.
7. Run `node tests/boutique.mjs`, `node tests/wardrobe-import.mjs`,
   `node tests/wardrobe-fit.mjs` and `node tests/village-state.mjs`. Rebuild
   through `scripts/check-wardrobe` only when the player wants the model pack
   rebuilt too.
8. Update README, `docs/smoke-tests.md`, CHANGELOG and the release notes in the
   same change if a version ships.

Done means the retired tiles still appear as Deleted with their thumbnails,
archived tiles still Unarchive back to the live rail, and no build step
downloads or renders a retired outfit again.
