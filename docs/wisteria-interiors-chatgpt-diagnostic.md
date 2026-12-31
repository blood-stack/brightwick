# Make Wisteria House feel lived in

Paste 01 into ChatGPT Thinking and attach 02–10. Give an art director’s recommendation that a game artist can build and test.

## Question

1. Which single decoration pass would most improve the craftsmanship and sense of family life across Brightwick’s seven rooms at walking zoom, and which room should prove it first?

## Constraints

Keep the snowy Regency setting, rounded low-poly forms and original art. Aim for a home where you can tell who just left the room. Use the references for observation. Keep the existing floor plan, cutaway view, controls and activities.

Kevin and Helen are married. Harry Pawter is their teddy bear and Filippe is their seal. Any of the four can lead. Give each a recognizable contribution to a shared routine, visible through the objects they use. Preserve space for all four to walk, read, cook and get to bed. Keep door markers, stairs and action prompts legible. Distinguish scenery from things players can use or move.

## Current setup

Checked 2026-12-30 at 19:43 EST. The images come from the 3.0.0 Chrome playtest. The supplied interior sources match main ee2fc0f (3.0.2). Local camera fitting edits postdate the images. Confirm framing again before implementation.

| Evidence | What it establishes |
|---|---|
| 7 desktop frames at 1200 × 740 and 1 emulated portrait frame at 320 × 568 | Compare 07 and 09 at actual display size. Only the reading room has a phone reference here. |
| 4 round rooms | Dining, drawing, bedroom and reading share round_salon. Check whether one shared change would help all four. |
| Rooms 10–14 | estate_room repeats a brass-edged rug with 12 marks. Separate useful visual continuity from repetition that weakens room identity. |
| Hall editor | Up to 24 chairs, tables, lamps or vases across three themes. Keep existing saves, valid tiles and reserved routes intact. |
| Blood meshes, WebAssembly and WebGL2 | Local wood grain already exists. Recorded scene ceiling is 99,796 triangles. Per-room headroom and device performance are unmeasured here. |

## Files to attach for context

Open the [local upload folder](../prompts/upload-temp/interiors-48By2P/) from the repo document. In the copied set, select these nine siblings of 01 individually. Treat source as evidence only.

| File | What to inspect |
|---|---|
| 02-hall.png | Compare the detailed kitchen and shelves with the floor players furnish. |
| 03-dining.png | Check table settings against chair scale and the bare curve behind them. |
| 04-drawing.png | Judge upholstery, table contact with the rug and the wall behind the sofa. |
| 05-landing.png | Trace how the paired lamps and moon pictures guide the eye toward the stairs. |
| 06-bedroom.png | Compare the four pillows, window treatment and bedding with the family below. |
| 07-reading.png | Look at the shelf rhythm, open book and space for a shared story. |
| 08-observatory.png | Decide what should stay quiet around the telescope silhouette. |
| 09-reading-phone.png | Check which edges, patterns and objects survive portrait play. |
| 10-interiors.txt | Room builders, mesh primitives, furniture and placement rules for testing feasibility. |

## What to calculate

Compare two genuinely different approaches on the same view. For example, weigh better silhouettes and material separation against clusters of objects that suggest recent use. Choose your own alternatives if the images point elsewhere. Explain the visible cause of each problem before prescribing detail.

Measure a familiar object in 07 and 09. Use its apparent width to estimate the pixel size of the smallest proposed detail in both views. Show the arithmetic and uncertainty. Estimate net triangles per visible room from the primitive loops in 10, including repeats and replacements. Identify what needs a live measurement. Never add mutually exclusive rooms together.

## Ask

1. Lead with the chosen pass, pilot room and strongest evidence against that choice. Cite image numbers and source functions. Explain why the runner-up loses at play scale.
2. Art-direct one exact before-and-after view. Specify what to keep, remove or reshape, placement relative to existing furniture, proportions, light and dark areas, material cues and a restrained palette. Describe where the eye lands first and how the family moves through the frame.
3. Give a seven-row room table. Name one distinctive detail, one intentional empty area and one interaction to protect in each room. Explain how the family’s shared routine connects the rooms without repeating the same props.
4. End with the smallest reversible prototype and a pass/fail comparison at matched zoom, daylight and dusk, desktop and portrait, including a camera turn and a furnished hall. Give design guidance only. If proposing external assets, check open libraries and Quixel Megascans for models, verify current prices, limits and license terms on the web, and cite URLs with dates read. Mark gaps unverified.

**Falsifier** — Which single number would have to be wrong to reverse your choice? Give the threshold and how to measure it.

Reuse this brief for the same decision by appending dated, matched captures and measured costs. Start a new brief if the layout or decision changes.
