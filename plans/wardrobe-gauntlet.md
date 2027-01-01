# Wardrobe fit and fabric gauntlet

Keep source designs, old slots, save compatibility, generated Blood meshes and one shared actor draw. Compare 20 front portraits at 256 pixels using the release renderer and fixed rest pose. Select the bottom three per actor by total, breaking ties by lower fit then earlier slot. Reserve 135° for final validation only.

Score fit and texture separately from 0 to 5. Fit checks silhouette, limb alignment, hem, collar and lack of clipping. Texture checks sharp boundaries, material detail, motif, tonal separation and consistent shading. Each satisfied check earns one point. Higher is better. Compare anonymous shuffled pairs at identical scale. Keep a trial with at least six total points gained on the 12 and no individual total losses. No visual change to controls. Require a positive holdout gain, no individual loss, no WebGL errors, valid saves and the 99,796 triangle market limit. Stop at 108/120, three trials or two consecutive misses. Retain baseline if validation fails.

- [x] Capture baseline and select twelve.
- [x] Compare fit and texture changes separately.
- [x] Verify holdout, game suite and delivery. Roll back the entire change together if needed.

## Frozen baseline

Fit/texture, in slot order 7–11. Asterisks indicate the 12 tuning cases.

- Kevin 4/2, 2/1*, 3/3, 2/2*, 2/1*. Reissue shows a blurred chest and stray cuffs. Downpour exposes black sleeves. Night Market doubles the shoes.
- Helen 4/3, 2/2*, 4/1*, 3/1*, 4/3. Edamame has two pairs of shoes. Limonaia loses the lemons. Fresco blurs the apron and clips the wrist.
- Filippe 2/1*, 1/2*, 1/1*, 3/2, 3/3. Counterlight has blade-like shoulders, Thermocline has extra hands and Faceoff has two sets of arms.
- Harry 2/1*, 1/1*, 3/3, 1/1*, 3/2. Tall Story stretches off the paw. Apiary has a flattened hat and raised sleeve. Sunbreak flares sideways through the arms.

## Player controls added during the task

- [x] Replace numbered-only swatches with portraits from the real renderer for all 56 looks. Keep preview separate from Wear.
- [x] List every room and all mine levels under Teleport. Reuse the travel graph and existing progression, with fuzzy search and keyboard navigation.
- [x] Check saved selection, mobile layout, nested travel, trail confirmation and shared play code paths.
- [x] Add three Vegas looks per walker using fitted Blood shapes and hand-drawn cloth patterns. Use private photos only for design cues. Include the new looks in the preview and budget tests.

## First climb

The comparison order was randomized independently for each pair. Fixed rows are Reissue, Downpour, Night Market, Edamame, Limonaia, Fresco, Counterlight, Thermocline, Faceoff, Tall Story, Apiary, Sunbreak. Scores below are fit/texture. Totals out of 120.

- Original 2/1 2/2 2/1 2/2 4/1 3/1 2/1 1/2 1/1 2/1 1/1 1/1.
- Fit pass 3/1 4/2 3/1 3/2 4/1 4/1 3/1 3/2 2/1 1/1 1/1 2/1. Retain clear wins only. Discard the stretched Tall Story sleeve and tied Apiary brim. Limonaia hem clears the shoes.
- Nearest point bake 3/2 4/1 3/1 3/2 4/4 4/3 3/2 3/1 2/2 2/3 1/2 2/1. Reject for lining speckle and regressions on Downpour and Thermocline. The runner also included the discarded Harry changes on the comparison side. Judge these two against the frozen original.
- Facing-aware bake 3/3 4/3 3/2 3/3 4/4 4/4 3/2 3/3 2/3 2/3 1/2 2/2. Retain. Stop at budget. Holdout 135° original totals 3 3 2 3 5 4 2 2 2 3 2 2, winner 6 7 4 4 8 7 4 3 4 5 4 4. No total losses. Rear views still show duplicate footwear and poor sleeve alignment.

## Follow-up objective

The player specifically requested a deeper proportion pass on every import. Keep the first result as baseline. Use front and 135° for tuning, reserve -70° for a fresh holdout. Score all 20 for silhouette, limb alignment, hem, collar and clearance (one each). Require +6/100 with no individual fit losses or lost main garment motifs. Two trials maximum. Use source contours to refit plush torsos, tailor sleeves to the character rig and remove human shoes. Preserve original outfits and live game budget.

The latest request extends review to every outfit. In addition to the detailed import gauntlet, render the 24 existing and 12 new Vegas choices in the same engine. Check clearance, distinguishable chest designs and consistency with the preview. Reject duplicate shoes, detached sleeves, covered faces and hidden flippers. First pass baseline fit, front and rear combined, in actor order: 2 3 3 4 2 / 4 2 4 4 4 / 2 1 1 2 2 / 2 1 2 1 2. Retain the original source panels on human characters and fit plush contours to the game silhouettes.

## Proportion results and review

The first refit scored 4 3 4 4 3 / 5 4 4 4 4 / 5 5 5 5 5 / 5 4 4 5 5. Side checks showed flat projecting hoods, a dark cargo lining and ear intersections. The second pass folded the hoods, matched the lining, rounded the seal belly and raised the brims. Front and rear randomized pairs scored 5 4 5 4 4 / 5 4 4 4 4 / 5 5 5 5 5 / 5 5 4 5 5 against the original follow-up baseline. The final lining color was checked from four sides before validation.

The reserved −70° comparison replayed the first climb using its mesh pack, texture sheet and original underlayers. Shuffled winner positions in actor order were R L R tie R / tie L tie tie L / L L L L R / L L L L R. Decoding gave 16 wins, four ties, zero losses. Kept the second pass. These are single-reviewer judgments. The refits are recognizable even with sides shuffled. Fine trim on Tea Cosy and Wisteria is still softer than the source.

Inspected 224 views across all 56 looks at four angles, including the original 24 and all 12 Vegas additions. Exported 640 px per view using Chrome for WebGL because Blood Browser timed out on the mirror. Checked controls at 320×568, 390×844, 568×320 and 844×390. Marigold survived reload. Teleported through all 18 rooms in solo, including Copper and the return prompt. Live co-op and locked mine floor travel remain untested. The full pnpm suite and release dry run passed. The courtyard reached 97,304 triangles. Blood lint still reports eight diagnostics in unchanged simulation, forest and mesh files.
