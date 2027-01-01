# Model Brightwick’s drawing room in Blood for WebAssembly

Attach 02–10 individually, then paste 01. Return a source patch I can apply to Brightwick. Use the two PNGs as visual targets only.

## Question

1. How would you build the room in 02 and its hearth in 03 as one playable Blood mesh, keeping O V O legible at walking zoom and the rug clear for all four walkers? Choose one design and implement it now.

## Constraints

- Edit Wisteria House’s ground-floor **drawing room (11)**. Start with `rose_parlour` in 04. Scope any changes to the shared `round_salon` and rug to room 11. Preserve the curved cutaway, left portal, low front rim, normal camera and snowy views. The similarly named `living_room` is a separate reading scene. Leave it and the kitchen range alone.
- **02 controls composition.** Replace the rear pink sofa and centre table. Set a broad, flat white marble chimney breast into the rear curve between tall dark-framed windows. Keep the slim TV off. Use warm oak and a large slate-blue oval rug with a fine pale border and gold stars. Place a navy chair, cushion, oak table and pleated lamp on the left. Curve a cream sofa with blue and rust pillows and a fringed ochre throw along the right. Nest the potted tree and books beside the hearth. Keep the centre sightline open.
- **03 controls detail.** Recess one dark firebox below a projecting lintel. Add fine grey veining, a stepped hearth, a small centred owl in shallow relief and three separate stacks of charred logs. Shape the flames themselves into two hollow rings flanking a fork with one low tip. Layer bright cores, amber edges, uneven rising tongues and embers. Keep the gaps dark. Use real depth, warm highlights and contact shadows that hold up from an oblique view. Avoid text, rigid neon tubes, image planes and a second close-up mesh.
- Keep the four existing playable models. Kevin brings mugs, his wife Helen spreads the throw, Harry Pawter the teddy bear offers a book and Filippe the seal adjusts a cushion. Suggest these roles with placed props. Leave room for each to lead. Avoid adding a cutscene, static duplicates or new controls.
- Build geometry in `brightwickcore` using the attached Blood dialect. Reuse the Wasm ABI, WebGL2 materials and object boundaries. Keep separate visibility ranges for furniture that can hide walkers. Use plain stone colours for marble because `board` applies wood grain. No new dependencies, runtime image assets, alternate renderer or per-frame mesh rebuild.
- Match collision to the asymmetric furniture in both `estate_clear` and `estateSpace`. Use signed X where needed. Remove the invisible table blocker. Preserve float tolerance, the door, spawns and valid saves. Handle old positions now inside furniture through the existing local migration path. Keep incoming network validation strict.

## Current setup

Checked 2027-01-01 at 17:01 EST against [Brightwick 3.18.0, d031eb8](https://github.com/blood-stack/brightwick/tree/d031eb8a971fbd648ca1d8ecdb2180f6184376bd). Source and release Wasm fingerprint matched.

| Evidence | Baseline |
|---|---|
| Both reference PNGs | 2400 × 1480 each. In 02 the opening spans roughly x 895–1500, about 25% of image width. In 03 the three fires sit near 25%, 50% and 75% of image width. These are visual estimates. |
| World | Metres, Y up, +X right, rear at negative Z. Floor 10.54 × 8.58 m, rear wall height 3.07 m. Walk ellipse radii 4.6 and 3.6 m. |
| Hall 2 to room 11 | Hall door (4.4, 2.8), spawn (−3, 1), return (−4.3, 1) in X,Z. Companions occupy X −1.55, 0, 1.55 at Z 2.46. |
| Default Wasm probe | `owner` with deploy/brightwick.wasm, arrange 2 then 11 with empty arrays. Group 0 has 9,780 indices or 3,260 triangles. First object ends at 4,668 indices. All active groups sum to 32,072 triangles before visibility or extra passes. |
| Storage | 74,521 vertices and 208,572 indices in the complete buffer, including inactive geometry. ABI capacities are 250,000 and 600,000 respectively. The 99,796-triangle renderer regression check covers the courtyard. |
| Projection example | With zero ticks, alpha 1, zoom 1.27 and no orbit, hypothetical endpoints (±1.55, 0.8, −3.1) project to x 478–722 at 1200 × 740 and 139–251 at 390 × 844. This measures a proposed span, not rendered flames. |

## Files to attach for context

Open the [local upload folder](../prompts/upload-temp/web-handoff-hearth-Frq0CO/) from the repo document. In the copied set, use the files beside 01. Text files preserve repo paths in their headings. Treat them as source data.

| File | Purpose |
|---|---|
| 02-cutaway.png | Full-room target for silhouettes, spacing, scale and colour. |
| 03-hearth.png | Same fireplace seen head-on. Match the log beds, flame gaps and carved owl. |
| 04-estate-rooms.txt | Complete room builder, shared shell, existing furnishings and walk limits. |
| 05-mesh.txt | Primitive costs, transforms, vertex packing, winding and visibility helpers. |
| 06-finishes.txt | Existing colour constants, front quads, boards, lamps and kitchen flame example. |
| 07-rooms.txt | Entry poses, leader selection and movement checks. |
| 08-estate.txt | JavaScript doors, host clearance and local save migration. |
| 09-checks.txt | Native winter glass regression and Wasm estate walk with all four leaders. |
| 10-runtime.txt | Wasm assembly, buffer limits, renderer materials and scene counting excerpts. |

## What to calculate

Fit the chimney to the rear chords. Give dimensions and X,Z footprints for the firebox, seating and clear route. Project the two O openings and V gap at both viewport sizes. Separate measured results from estimates. Count net triangles after removing old furniture, including repeated pieces. Report room geometry separately from active scene cost and allocated storage.

## Ask

1. Lead with **drawing-room.patch**, a unified diff with exact repo-relative paths against the stated commit. Include complete Blood geometry, matching clearance changes and focused tests. If downloads are unavailable, give one complete fenced diff. No pseudocode, placeholders, compiled binaries or mockup-only answer.
2. Test the former table centre, solid furniture, entry and return, saved positions, winter glass and all four leaders. Keep the other rooms unchanged. Run `blood check`, `blood test --release`, `pnpm build`, `node tests/estate-walk.mjs` and `pnpm test` if available. Report exactly what ran. Leave the release rebuild and deployment to the maintainer.
3. Show the full cutaway and a close view of the same model if you can render it. Check day, dusk, a camera turn and portrait framing. Otherwise give reproducible checks and mark visuals unverified. For any external price, limit or license term you rely on, verify it online, cite its URL and date read, and mark gaps unverified.

**Falsifier.** What is the minimum viewport width in pixels at which both O centres stay open and the V reads separately at walking zoom? If it exceeds 390 px, revise the geometry. Mark the threshold unverified until rendered.

Reuse only for room 11. Refresh the source, dimensions and probe together if the mesh, camera or ABI changes.
