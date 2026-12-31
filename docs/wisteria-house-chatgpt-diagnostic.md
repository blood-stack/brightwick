# Wisteria House exterior fidelity

Paste file 01 into ChatGPT with files 02–09 attached. Use the images to choose one change and the source to make it practical.

## Question

1. Which single exterior change would most improve Wisteria House’s resemblance to 02 and 03 at Brightwick’s normal walking zoom, within the existing mesh budget?

## Constraints

Keep the original snowy, rounded low-poly style. Preserve the three-storey center, seven bays grouped 2 | 3 | 2, two-storey round wings and centered green door. These override the reference storey counts. Keep the steps, collision, camera controls and route through the gates intact. Kevin, Helen, Harry Pawter and Filippe must each be able to lead the other three through the entrance.

Judge the daytime approach first. Keep dusk, portrait play and oblique views legible. Avoid baking a frontal photograph into the mesh. Leave interiors and gameplay alone.

## Current setup

Checked 2026-12-30 at 19:21 EST against main 212f26f. The estate source matches v3.0.0. Counts below come from that release’s recorded checks, without a fresh runtime measurement.

| Evidence | Baseline |
|---|---|
| Center wall in estate_front | 10.2 units wide × 6.72 high |
| Wisteria per side | 16 paired hanging clusters and 8 climbing flower placements |
| Recorded triangle ceiling | 99,796 |
| Courtyard / full market | 81,096 / 96,284 triangles |
| Remaining by scene | 18,700 / 3,512 triangles before any reserve |
| Saved playtest frames | 1200 × 740 desktop and 320 × 568 portrait emulation |

## Files to attach for context

Open the [local upload folder](../prompts/upload-temp/wisteria-0YmyeB/) from the repo document. In the upload folder, the copied prompt sits beside the evidence. Paste 01 once and select these eight files individually.

| File | Use |
|---|---|
| 02-day.png | Target for cascading flowers, wing proportions and the garden approach |
| 03-night.png | Target for recessed windows, fanlight, warm light and ironwork |
| 04-play-day.png | Primary gameplay view for judging scale and contrast |
| 05-play-dusk.png | Compare the same approach under warmer light |
| 06-phone.png | Check what survives on a narrow screen |
| 07-close.jpg | Low-angle release portrait for inspecting depth, excluded from normal-zoom scoring |
| 08-estate.txt | Blood geometry for the facade, wings, entrance and planting |
| 09-rendering.txt | Renderer, lighting and atlas sources for checking material alternatives |

## What to calculate

Compare two plausible fixes using the same visible feature in target and game. Estimate its size as a fraction of facade width and in gameplay pixels. Mark occlusion and perspective uncertainty. Separate camera effects from missing geometry. For example, check whether the hanging blooms merge into a thin stripe at phone scale.

Estimate net extra triangles per affected scene, including repeated parts on both wings. Show arithmetic and remaining headroom. Check whether the market actually draws the change before applying its tighter limit. Flag missing primitive counts or scene evidence as unverified.

## Ask

1. Lead with the winning change and one visible reason the runner-up loses. Cite image numbers and specific landmarks.
2. Give the smallest implementation recipe with source symbols, proposed dimensions or colors, and what to remove if necessary. Distinguish estimates from measured facts.
3. Specify a matched-camera before/after test with a numeric pass threshold, a dusk check and a phone check. Include an orbit and doorway walk to catch clipping.
4. If external tools or assets matter, verify current prices, limits and license terms on the web. Cite primary URLs with access dates. Mark gaps unverified.

**Falsifier** — Which single measured number would have to be wrong to reverse your choice, and at what threshold?

Append dated captures only for this same decision. Start a new diagnostic if the target, camera or budget changes.
