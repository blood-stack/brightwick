# Brightwick village expansion

Build a playable winter village in Blood, WebAssembly and WebGL2. Choose any of four walkers, grow flowers, cook a meal, fish at the pond, furnish the house and lay paths. Keep the characters, art, music and world original.

## Starting point and scope

- [x] Inspect main at f8cc98b, the existing web runtime, renderer, 32-group ABI, simulation, lessons, graphics plan and deployment contract. Keep the upgrade checkout and all existing untracked references intact.
- [x] Check the baseline and publish the six assignments locally with the [worker prompt](../prompts/village-expansion.md).
- [x] Establish shared state, controls, scenery and save contracts before independent work.
- [x] Exercise each MVP, then improve accepted features with the same workers.
- [x] Integrate walkable rooms, collision, player routing, camera, saved scenery and shadows.
- [x] Verify every character and loop, regressions, layouts and performance. Refresh instructions and the release module.
- [x] Reserve the final phase for integration, release checks and production verification. The updated delivery budget takes priority over the original morning window.

The coordinator owns all shared files and production delivery. Use the assigned worktrees only. Push every working feature for a verified Vercel branch preview. Keep production delivery separate. Before creating any texture or model, look up open-source options, check the license and assess visual and performance fit. Document each chosen asset. Keep the cast and world original. No copied games, new engine, account or server-side save. No changes to the separate 0.0.26 migration. Use the pinned 0.0.25 toolchain throughout.

## Playable versions

The user requested versions, Git tags and changelog entries for working builds. Tag the accepted integrated commit only after verification. The published v1.2.0 homepage, JavaScript and Wasm matched 2bfb1d6. Start the new playable series with v1.3.0 for the quest guide and smaller HUD. Use a patch for refinements, a minor for gameplay and a major for a substantial overhaul. Leave rejected prototypes untagged.

## Overnight refinement loop

The user capped the swarm at two active Astra low workers on December 29 UTC. The user later assigned one additional Astra low worker exclusively to story progression. Keep the two gameplay slots and this dedicated story slot separate. Alternate texture and model improvements with short gameplay experiments. Compare every candidate with the strongest accepted version for enjoyment, appearance, clarity, response and integration. Keep the better version. Reject regressions even with a high score. Run independent browser checks before announcing a playable milestone.

| Track | Worker and ownership | Accept when |
|---|---|---|
| Story | story, web/snow-ball.js, tests/snow-ball.mjs and its own plan | Connect each friend to one optional contribution. Keep all four equally involved, with out-of-order credit, replay and a skippable party. |
| Texture | characters, web/atlas.js, garment tests and matching plan | Cloth reads as knit close up and at phone size. Hair pixels stay stable. Verify 12 outfits and original faces. |
| Mechanics | fishing, web/fishing.js, web/pond.js, web/fishing.css, fishing tests and matching plan | Aiming at a moving school rewards skill. Keep ordinary casts, pressure, recovery, accessible controls, catch records and free replay. |
| Choreography | emotes, web/emotes.js, tests/emotes.mjs and dance notes | Six distinct longer dance routines with multiple phrases, seamless loops and stable framing. Check all twelve looks. |
| Garden | greenhouse, web/greenhouse.js, web/greenhouse.css, garden tests and garden notes | Planting different flowers together changes the harvest. Teach with a compact visual cue. Preserve old saves, all existing crops and every walker. |

## Play and menu review

The user wants each pass to improve the fun, aesthetics, menu copy and controls. Judge a second run as well as the first. Record the choice or moment worth replaying, check what happens after a mistake, and trim text that competes with the action. Test one-handed touch, keyboard focus, reduced motion and small screens in the real scene. Keep the joy and visual scores independent.

## Play in the scene

The user prefers direct play with less text and fewer menus. Keep the real world and the active model visible. Put small controls beside things the player can use. Keep menus for collections or secondary options, and supply accessible names for visual controls.

- [x] Greenhouse — frame the native planters, target each pot on screen and grow crops in place.
- [x] Kitchen — arrange six pickable plates around a preparation board at the real stove. Show the spoon and a finished dish. Keep guest requests, ingredient accounting and the timer.
- [x] Fishing — aim in the water, cast a rod and float, animate the bite and reveal the actual catch. Keep line control, a compact collection and different spots.
- [x] Furniture and paths — show a model before committing, touch to place or drag to pave. Keep rotation, protected cells and undo.
- [x] Walkers and tailor shop — keep the same model and clothes on the rug, in the mirror and on the wheel.
- [x] Camera — open with V or the camera icon. Pan, pinch, zoom, recenter, frame with optional thirds, change the light and filters, hide all controls and copy a PNG or save a clean picture through the browser. Check the actual PNG, accessible keyboard commands and return to play.
- [x] Minimal HUD — keep the current quest, menu, walker and nearby interactions visible. Open one compact menu for less frequent actions. Keep hotkeys and an opt-in frame meter.
- [x] Dances — repeat until interrupted, hold the camera on the performer and let a nearby friend wave once.
- [x] Orbit — twist, pinch and tilt the village and camera view, with desktop controls, a reset and continuous motion at the angle seam.
- [x] Quests — offer a recommended next action from saved progress. Use a short, skippable view of its location, a world marker and a single tip when needed. Test all four walkers, replay, skipping, input interruption and reduced motion.
- [x] Make indoor and outdoor destinations easy to find, with the character as the focus.
- [x] Emotes — press B or use a touch wheel to start an original dance right where the player stands. Test all walkers and reduced motion.
- [x] Use the existing WebGL2 shader and one shared set of on-demand props. Leave idle courtyard counts unchanged. Check every input path and the smallest phone sizes.

## Achievement book

- [x] Add an achievement book with shared village goals and a page for each of the five minigames. Give each goal a short, specific instruction, visible progress and a lasting award. Include the new tailoring activity in the shared goals.
- [x] Restore credit from trusted progress in existing saves. A fitting preview, cancelled action or replay must not produce false unlocks. Keep older saves and unreadable future versions safe.
- [x] Check the first celebration, recognition of prior progress, replay, reload, controller focus, reduced motion and small phone layouts. Keep notices clear of gameplay and time-sensitive controls.

## Shared contracts

Each MVP card owns `web/<worker>.js`, `web/<worker>.css` and `tests/<worker>.mjs`. The model pass also owns the named Blood file and its focused tests. Coordinate release fingerprints and plan notes before pushing. Each card depends only on these interfaces and the existing game style. The coordinator integrates modules as ES namespaces and links the stylesheets. No dependencies. No module-load DOM access.

- Export `restore(raw)` returning a fresh validated JSON-compatible feature state with defaults for missing, corrupt or partial saves. Bound arrays and counts. Never trust saved HTML. Export `open(ctx)` which fills `ctx.root` and returns an object with any of `key(event)`, `point(x,z,commit)`, `frame(nowMs)`, `dispose()`. Return true from key for a handled key. Use performance time for challenges, pause when hidden and clean up on dispose. The coordinator owns Escape, cancel, event routing, prompts, game clocks, focus and DOM cleanup.
- `ctx.root` is the feature content div inside #activity, with data-feature set to the card ID on #activity. Use real buttons, text labels, visible focus, keyboard and touch. Scope CSS to `#activity[data-feature="<worker>"]`. The host supplies a heading and close button, a cream panel up to 380 CSS px wide, a scrolling body, and a compact dock for the two editors. The global span and section styling is for world labels and menus. Use divs and small or strong for inline text, or reset those styles. Match warm timber, honey, pine green, soft snow and original hand-drawn motifs. Use reduced-motion preferences.
- `ctx.state` is this module's mutable restored state. `ctx.actor` is 0 Kevin, 1 Helen, 2 Filippe, 3 Harry. `ctx.bag` holds shared integer counts for `flower`, `vegetable`, `fish` and `meal`, initially zero. Each game must have endless free starter choices. Call `ctx.save()` after a committed change to persist state and bag and refresh scenery. `ctx.close()` cancels transient work. `ctx.choose(id)` selects an actor and closes. No direct localStorage writes.
- Editors use integer world meters. `ctx.position` is the player's current {x,z}. `ctx.allowed(x,z)` checks floor, doors, fixtures and player clearance. Enforce these checks on every edit and maintain unique occupied cells. Host filters unsafe loads. `ctx.preview(prop)` accepts a single prop with optional boolean invalid, or null to clear. `point(x,z,commit)` receives rounded hover or tap coordinates. Support arrows and Enter too. Use a preview before placement. Export `scenery(state)` returning an array of {kind,x,z,turn,color}, turn = 0..3 quarter turns, color = integer 0xRRGGBB, optional defaults 0 and 0xffffff. Host draws in Blood. Path tiles are flat and never solid. Furniture is one cell per object.
- Greenhouse scenery uses six pot centers x = −2, 0, 2 on each z = −2, 0, in row-major order, from the back. Return plants for occupied pots only. House floor edits use x = −4..4 and z = −3..3. Central aisle x = 0, entrance, kitchen and player are reserved. Courtyard edits use x,z = −11..11 with existing obstructions and both doors protected. Never write outside the grid. Host owns the exact collision checks.
- The coordinator wires entrance prompts at the left greenhouse (−7,−5) and middle house (0,−6), the pond (6,3), pots, kitchen and exits. Keyboard shortcuts are C for the wheel, F for the nearest activity, P for paths or furniture, and Escape to cancel. Tap E and held Q/E keep chat and orbit. Every feature is reachable by touch. Reset movement independently of progress. A versioned save stores selection, bag and restored feature states. Preserve incompatible future saves and keep playing in memory when storage fails.

## Worker cards

Each row defines the sole value of `{{worker}}`, the branch, worktree, preview port and done-check (exit 0). Start in that worktree. First write the stated check and run it without the implementation, then implement the smallest complete loop and rerun it. Return changed files, RED and GREEN output with exits, limitations and next improvement. Commit with the listed subject. Only the coordinator starts the preview, verifies it in Chrome and sends a milestone.

| Worker | Branch | Worktree | Port | Done-check |
|---|---|---|---|---|
| greenhouse | swarm/greenhouse | .worktrees/greenhouse | 3421 | node tests/greenhouse.mjs |
| cooking | swarm/cooking | .worktrees/cooking | 3422 | node tests/cooking.mjs |
| fishing | swarm/fishing | .worktrees/fishing | 3423 | node tests/fishing.mjs |
| decorating | swarm/decorating | .worktrees/decorating | 3424 | node tests/decorating.mjs |
| paving | swarm/paving | .worktrees/paving | 3425 | node tests/paving.mjs |
| characters | swarm/characters | .worktrees/characters | 3426 | node tests/characters.mjs |
| boutique | swarm/boutique | .worktrees/boutique | 3429 | node tests/boutique.mjs |
| emotes | swarm/emotes | .worktrees/emotes | 3431 | node tests/emotes.mjs |
| photo | swarm/photo | .worktrees/photo | 3432 | node tests/photo.mjs |
| quests | swarm/quests | .worktrees/quests | 3433 | node tests/quests.mjs |

1. **greenhouse** — Plant, water, grow and harvest flowers from six pots. Show distinct stages, add one flower once, then allow replanting. Test no dry harvest, reload during growth, completed harvest, invalid saves and replay. Use scenery kinds sprout, bloom or vegetable. Commit `feat: grow flowers in the greenhouse`. Next consider breeding, rare flowers, vegetables and winter arrangements.
   The snow-capped porch, citrus trees, trailing baskets, seedling flats and garden tools replace the repeated display. Six labeled planters keep the original centers clear. Both mesh tests failed on the original model, then all 91 release tests passed. The rebuilt Wasm passed the Node suite and Vercel dry run. The outdoor scene grew from 95,792 to 96,248 triangles (+456).
   Free Frostbell and Rose harvests unlock Aurora. Grow and gather Aurora for the winter bouquet, or harvest a turnip for the vegetable bag. Legacy pots remain Frostbells. The locked-seed test failed before implementation. Release tests (91), Node tests including background growth and reload, and the Vercel dry run passed.
   Checked [Kenney Nature Kit](https://kenney.nl/assets/nature-kit) and [Quaternius Ultimate Nature](https://quaternius.com/packs/ultimatenature.html), both CC0. Original procedural petals, turnip, sprouts and a frosted evergreen fit the pot scale without asset imports. Crop silhouette and singular label tests failed on the old build, then 98 release tests and the Node suite passed. Six Auroras raised interior triangles from 32,184 to 32,892. Outdoors stayed at 95,324.
   The seed tray selects a plant. Each native planter is the actual touch target. After the bouquet, harvest a middle turnip between two blooming flowers first for two vegetables. Watered sprouts show a colour-matched bud. Rechecked the CC0 Quaternius pack above and kept the existing procedural mesh. New growth and bonus tests failed before implementation. All 108 release tests and the Node suite passed. An isolated Chrome editor check fit 1280×800, 390×844 and 844×390. At 320×640 the lower notes scroll.
   Checked [Isa Lousberg’s CC0 watering can](https://poly.pizza/m/hybuUvYsri). Original procedural meshes keep the nozzle and basket anchors precise without an FBX or glTF importer. The new bounds test initially failed on missing garden_tool. All 109 release tests and the Node suite passed. The can, droplets and basket use 1,416, 288 and 1,368 triangles respectively. Animation belongs to the host.
2. **cooking** — Choose ingredients, start a timed challenge, stop in a visible target zone to cook a meal and record a recipe. Test an early miss, a win, no double reward, cancellation, safe reload and replay. Starter ingredients are free. Commit `feat: cook timed meals at the stove`. Select honey with snowberry for cakes, or deselect snowberry and add fish and turnip for chowder. The animated stove gives 520 ms per pass, pauses while hidden and keeps the best rating per combination alongside 24 recent meals. The collection test failed on missing best ratings before implementation. Cooking tests, the Node suite and Vercel dry run passed. Cook again starts a known dish when stocked. Missing ingredients appear beside the saved recipe. Reviewed [Quaternius food](https://quaternius.com/packs/ultimatefood.html) and [Kenney furniture](https://kenney.nl/assets/furniture-kit), both CC0. Native shapes fit the small worktop without an importer. Turnip leaves and replay tests failed before implementation. Blood check, 98 release tests, Wasm rebuild, Node suite and dry run passed. The house reached 5,552 triangles and retained valid indices with 24 vases. Optional requests rotate among other walkers and four free pantry combinations. Choose Prepare to fill the selection, then serve for a personal thank-you. Rechecked the CC0 Quaternius pack. A native brass star matches the rug on the stove hood without importing food models. Both new tests failed before implementation. All 108 release tests, Blood check, Wasm refresh, Node suite and Vercel dry run passed. Isolated Chrome touch checks covered requests, start, cancellation and recipe replay without horizontal overflow at 320×568, 390×844 and 844×390. The nine native kitchen props use the same warm plates, a rotating scoop and a two-row timber counter. The CC0 Quaternius FBX, OBJ and Blend assets would need conversion to match the plate slots and pivot. Empty meshes failed the new test, which also caught a cake garnish above 0.58. All 109 release tests, Blood check, Wasm refresh, Node suite and dry run passed after lowering it. Each mesh stays below 2,400 triangles. Renderer integration remains separate. Six plated suppers reuse the 192-triangle kitchen plate. The [CC0 plate](https://www.cgtrader.com/free-3d-models/household/kitchenware/cc0-plate) uses 1,168 polygons with PBR textures and the [CC0 food pack](https://quaternius.com/packs/ultimatefood.html) would need conversion. Native meals keep the existing palette and fit the same slots. Empty meshes failed first. All six passed rim, height, footprint and sub-2,100-triangle checks, all 110 release tests, Blood check, Wasm refresh, Node suite and Vercel dry run.
   Kitchen model pass rebuilt the range, worktop, pantry, winter window and rug. A zero-based grate loop fixed the unsigned range check. The hood test failed before implementation and all 90 release tests passed afterward. Blood check, Wasm refresh, Node suite and Vercel dry run exited 0. The house rose from 2,112 to 5,432 triangles and reached 14,936 with 24 vases. All four furniture types passed the 24-item index check. Integrated visual review remains with the coordinator.
3. **fishing** — Cast, wait for a bite, hook on cue, then reel and release to manage visible tension. Record the catch and add fish to the bag. Test early, late, snapped line, success, cancellation, reload and recast with deterministic time. Commit `feat: fish at the winter pond`. Six illustrated species keep personal records across saves. Lantern dock and reed bed each offer three species. Free bread bites faster, while the gold lure raises rare catches from 10% to 25%. Winter pond model pass added a plank landing, rod, float and cattails. Courtyard triangles fell from 37,276 to 36,664. Blood check, 90 release tests, Wasm refresh, pnpm test and Vercel dry run passed. The lantern adds 212 triangles. All 95 release tests and Node checks passed. Chrome verified catch and reload at 1366×768, 390×844 and 844×390, with meters and actions in both phone viewports. Each native catch portrait uses 904 triangles and adds none to the courtyard. The east approach selects reeds. Manual overrides, the one-shot portrait callback and SVG fallback passed Node checks alongside 105 Blood tests. WebGL hookup remains with the coordinator. The native tackle set adds a float, broken ripple, bowed rod, line and swimming shadow. All 106 release tests and Node checks passed with unchanged courtyard geometry. Rendering and animation remain with the coordinator.
4. **decorating** — Preview and place, rotate, move and remove a chair, table, lamp or vase in the house. Use those lowercase kinds. Cap at 24 pieces. Test protected cells, occupied targets, moving without loss, every operation, reload, cancel and replay. Commit `feat: arrange house furniture`. Next add furniture collections, flower displays, wallpaper, lighting and room themes. Model pass added a spindle chair, pedestal tea table, pull-chain lamp and three-stem vase. The new grounding and rotation test failed before the rebuild and passed afterward. All 90 Blood tests, web tests and the Vercel dry run passed. Wasm accepted 24 of each kind separately, up to 780 triangles per vase and 84,878 total vertices. Pine, cranberry and moonlit finishes persist across sessions. Select a vase after harvesting a flower to arrange free greenhouse blooms. The floor map folds away. Checked [Ceramic Vase 03](https://polyhaven.com/a/ceramic_vase_03) and [Fabric Pattern 07](https://polyhaven.com/a/fabric_pattern_07) under [CC0](https://polyhaven.com/license). Kept original geometry because the vase alone uses 3K triangles and the 8K weave exceeds the atlas. Theme and bouquet checks failed first and passed after implementation. With the kitchen and 24 bouquets, Wasm used 90,867 vertices at 852 triangles per vase. The native room_finish layer frames four bays with pine trees, cranberry clusters or stars and two glowing sconces. Reviewed [Wooden Panels](https://polyhaven.com/a/wooden_panels) and [Industrial Pipe Lamp](https://polyhaven.com/a/industrial_pipe_lamp) under [CC0](https://polyhaven.com/license). Existing timber shading suits the recessed trim without an 8K texture, and shallow original fixtures clear the pantry better than a desk lamp. The missing function failed first. All themes then passed window clearance, paired emission and under 1,000 extra triangles within the 15,000-triangle house limit. Shared scene wiring follows separately. Save validation now excludes the rear row and west kitchen approach before applying the cap. The regression first failed at (1, −3). All 63 cells match Wasm plus editor restrictions, preserving 27 legal cells. A walker reached the stove and exit with 24 pieces placed.
5. **paving** — Preview, paint, replace and erase up to 160 courtyard tiles. Use kind path with selectable colors. Test repeated painting, replacement, erase, protected areas, bounds, cancellation and reload. Commit `feat: lay editable courtyard paths`. Crowned stones now use 9 vertices and 8 triangles each, up from 4 and 2. Use Undo or Z for up to 160 edits per open session, including clear. Compact touch controls retain all six colours. RED confirmed missing Undo and flat geometry. Blood check, 90 release tests, WASM refresh, web tests and Vercel dry run passed. Browser visuals and frame timing remain for integration. Full-scene probe initially compared different scene states (95,324 before arrangement, 89,862 after 160 stones). Woodland groups 1 and 4 drop 6,742 triangles even on empty arrangement. Comparing like scenes gives 88,582 empty and 89,862 full. Worst case 95,324 + 1,280 leaves 3,192 spare. Cycle Stone, Round, Columns and Rows with the pattern button. Tiles save turn 0–3, defaulting to Stone. Hosts bracket cell commits with beginStroke() and endStroke() for one undo. Poly Haven [Cobblestone Floor 01](https://polyhaven.com/a/cobblestone_floor_01) is [CC0](https://polyhaven.com/license). Its muddy seams clash with snow, so no assets imported. RED confirmed missing stroke support and unchanged corners. All 98 release tests and web checks passed. Browser drag integration remains with the host. Restore incident — 42 saved cells passed JS but failed native clearance on the 529-cell grid, including (7, −4). Mirrored all three door corridors and native obstacle clearance while retaining three extra snow-pile exclusions. The new grid guard failed before the fix and passed for restore and scenery against both the branch release and preview/village ad7d251 live WASM (325 valid cells). Mixed saves retained valid colours and patterns. Full web tests and Vercel dry run passed.
6. **characters** — Present a radial wheel with live game models for Kevin, Helen, Filippe and Harry. Show the selected actor, allow key navigation, direct 1–4 keys, Enter, mouse and touch. Use ctx.choose, keep selection in the host. Test stable IDs, navigation, cancellation and all choices. Commit `feat: select any village character`. Next refine transitions, expression and personal interactions.

   Model pass on 2bfb1d6 shaped both knits, adjusted hands, Kevin’s nose and Helen’s hair, rounded Filippe’s body, detailed his cap and fitted Harry’s cuffs and dark paw pads. Both new mesh tests failed first. Blood check, 91 release tests, Wasm refresh, Node suite and Vercel dry run passed. Chrome switched and moved all four on desktop, portrait and landscape. Courtyard dropped from 95,792 to 95,480 triangles across 32 groups. Integrated visual review remains with the coordinator.

   Second pass on 029a8a9 refined cuffs, fingers, laces, Helen’s flower, Filippe’s pin and Harry’s expression. The wheel now uses greeting(speaker, listener, bag) with numeric IDs and reacts to vegetables, flowers, fish and meals. New greeting and wrist checks failed first. Blood check, 95 release tests, Wasm refresh, Node suite and Vercel dry run passed. Chrome switched all walkers on desktop and touch, including 320×568 with reduced motion and no scrolling. Courtyard measured 95,960 triangles (+24) across 32 groups.

   Turnaround on d21f09c layered Helen’s hair over her knit, ribbed Kevin’s collar and removed snowflake bleed, draped Filippe’s scarf and shaped Harry’s hood and tail. Checked [Quaternius](https://quaternius.com/packs/universalbasecharacters.html) and [Poly Haven](https://polyhaven.com/license) CC0 assets. Kept the original six-joint meshes and atlas. Hair and scarf assertions failed first. Blood check, 100 release tests, Wasm refresh, Node suite and Vercel dry run passed. Chrome showed all four walking and turning at play scale and in static closeups. Courtyard measured 95,492 triangles (+144) across 32 groups.

   Wardrobe pass on c7513bf added eight fitted looks to `dressed`. [Quaternius fantasy outfits](https://quaternius.com/packs/modularcharacteroutfitsfantasy.html) are CC0 but use another humanoid rig. Original shapes keep all six pivots and require no new atlas tiles. The default-only stub failed the wardrobe test. Blood check, 105 release tests, Wasm refresh, Node suite and Vercel dry run passed. Chrome showed both sets from three angles in disposable builds. The largest mixed set adds 504 triangles across four walkers. The host still needs to route wardrobe choices to the new entry point.

   Portrait pass on 4b93b93 opened the painted eyes on the existing mesh, lifted Kevin’s closed smile, spread Helen’s waving fingers and refined Filippe’s cheeks and Harry’s eyes and fur. [Quaternius animated animals](https://quaternius.com/packs/ultimateanimatedanimals.html) are CC0 but replacing whole characters would lose the six-joint wardrobe fit. The two new eye and fur tests failed first. Blood check, 115 release tests, Wasm refresh, Node and the Vercel dry run passed. Chrome inspected all 12 looks and matched worn outfits to wheel pixels on desktop, portrait and landscape. Courtyard rose from 96,004 to 96,508 triangles in 32 groups. Full village with awards and outfits measured 98,868.

7. **boutique** — The user added an Astra low worker for a clothing shop in the right cottage. Own the boutique module, CSS, tests, `brightwickcore/boutique.blood` and its tests. Research open assets before modeling. Build a walkable fitting room with a rear display and side racks. Offer an original and two fitted alternatives per walker. Arrow keys, number keys and touch preview the actual 3D actor. Wear commits one choice, cancel restores the previous one. Test individual fits, invalid saves and reversal. Confirm a complete visit with all four walkers. Initial Blood check rejected the negative start of an unsigned range for the sweater diamonds. Three explicit offsets fixed it. Reviewed [Kenney’s CC0 coat stand](https://poly.pizza/m/8jXUm32dKW), [Poly Haven’s CC0 Wool Boucle](https://polyhaven.com/a/wool_boucle) and [timber and velvet in fashion shops](https://www.wallpaper.com/fashion-beauty/best-fashion-store-design-2026). A freestanding peg tree cannot show the knit fronts and the photographic weave would need atlas work. Snowdrop Tailors uses original mesh parts, a striped canopy, draped oval mirror, brass rails, dress forms and folded knits with no new assets or draws. The Node and Blood specs failed first, then passed with 106 release tests, Blood check, Wasm refresh, pnpm test and Vercel dry run. After integration at b0d5fd8, reviewed [Poly Haven’s CC0 carpet](https://polyhaven.com/a/dirty_carpet) and [Embossify’s free CC0 thread spool](https://www.embossify.com/models/spool). The faded olive surface and 1,664 triangles per spool were poor fits. Added an original rose rug with gold stitches and petals, six colored spools, numbered outfit swatches and shorter Keep and Wear buttons. New floor and control tests failed first. The full room stays below 16,000 triangles. 110 release tests, Blood check, Wasm refresh, Node suite and Vercel dry run passed. The next pass adds a staged camera and shared yaw for the walker on the rug and the pocket mirror, gated by ctx.stage. New pose tests failed before implementation. A temporary Chrome harness with a stub portrait checked 320×568, 390×844, 568×320, 640×360 and 1440×900. Both drags changed yaw, all targets were at least 44px and the dialog had no overflow. The coordinator wires the live actor and checks the integrated projection. After the branch update the ignored Wasm still had hash 63ca6495, so the 18-star check found zero ornament indices. Installing the verified deployment Wasm with node scripts/prepare.mjs --vercel restored all 18 stars and the complete suite passed.

### Clothing contract

- [x] Boutique exports `restore(raw)` with a four-element `wear` array of integer look IDs 0–2, and `open(ctx)`. Use `ctx.tryOn(look)`, then `ctx.portrait(ctx.actor,canvas)` for each preview. Only a confirmed choice updates `ctx.state.wear[ctx.actor]`. The host restores the saved outfit on close. Keep the room free to visit and all outfits available.
- [x] The character worker owns `brightwickcore/outfits.blood`, its tests and any necessary character mesh changes. Export `dressed(mut m, id, joint, look)`. Look zero is the original character. The other looks vary garment shape, surface and silhouette while following each actor’s existing joints. Preserve the original faces. Keep the courtyard under budget even with four dressed actors and 160 path tiles.
- [x] The coordinator connects the right door at (7, −5) to room 3, adds collision and prompts, and wires saved wardrobe changes to the same geometry in the world, conversation, shop and character wheel. Check walking, reload, cancellation and restoration of a previous outfit, as well as the untouched wardrobe of each companion.

| Walker | Original | Look 1 | Look 2 |
|---|---|---|---|
| Kevin | Heart knit | Pine ranger | Lantern coat |
| Helen | Snowflake knit | Berry cape | Aurora dress |
| Filippe | Dock scarf | Harbor watch | Starlight parade |
| Harry | Cream hoodie | Honey scout | Cocoa baker |

### Worker prompt

**Target.** A bounded feature for the active Astra low model. The raw inputs are the gameplay contract above and web/style.css. Test real state transitions, including cancellation and malformed saves. Chrome play and the focused test judge completion.

**Success criteria.** The row's command passes after an observed failure. Every input method can complete and repeat the feature. No writes outside owned files.

**External context.** Read this plan, [runtime](../web/runtime.js), [style](../web/style.css) and [ABI](../docs/contract.md). Shared integration and release work are out of scope.

**Optimized prompt.** [Saved template](../prompts/village-expansion.md).

**Adapter notes.** The six original eco sessions delivered the initial modules. The user then selected Astra low for every worker and added a seventh worker for the clothing store. Continue from the saved branch checkpoints on the same worktrees, with up to three concurrent writers. Preserve previous results. Push working feature branches after fetching, rebasing and checking the deployment fingerprint. The coordinator publishes dependent slices on the playable integration branch and verifies the Vercel SHA. Production stays separate.

**Model work.** Conservatory and plants belong to greenhouse, hearth and cabinetry to cooking, pond to fishing, standalone furniture to decorating, path material and borders to paving, bodies and faces to characters. The coordinator owns lighting, camera, renderer, shared rooms, ABI and interaction. Use the game meshes in all character selection views.

**Eval set.** Complete, cancel mid-action, reopen, replay, restore damaged data and switch players. Verify each editor at protected cells. Keep fresh device dimensions for integration.

**Optimization log.** Kept the supplied template. Clarified shared ownership, preview responsibility and reporting. No model comparison was necessary.

**Residual risks.** A module check cannot establish room access, layout or shadow correctness. Only the coordinator can accept a slice after the integrated browser checks.

## Prior art

The approved references were checked on GitHub. Use original implementations throughout.

| Repository | Stars | Language | Latest push | License | Technique | Avoid |
|---|---:|---|---|---|---|---|
| [Harvest Hollow](https://github.com/KrasimirKralev/harvest-hollow/blob/main/shared/rules/actions/farming.js#L86) | 28 | JS | Dec 25 | MIT | plot state, nearby effects | external assets |
| [Hook a Fish](https://github.com/dammafra/hook-a-fish/blob/main/src/components/FishingRod.tsx#L43) | 44 | TS | Oct 20 | AGPL-3.0 | bite phases, ideas only | code and assets |
| [Three.js](https://github.com/mrdoob/three.js/blob/dev/examples/webgl_interactive_voxelpainter.html#L137) | 123238 | JS | Dec 29 | MIT | ground projection and grid preview | engine dependency |

## Review and verification

- [x] Independently play every candidate. Score enjoyment, visual quality, clarity, responsiveness and integration from 0–10 each. Reject broken builds regardless of total. Continue on the same session until at least 42/50 with no category under seven, then expand. Notify the designated Discord channel via Jarvis for every verified playable slice with checked local, Wi-Fi and Tailscale links. Keep private routing details outside the repository.
- [x] Complete, cancel and replay all five activities with all four walkers. Test room edges, fixtures, blocked cells and exits. Reload and switch without losing progress. Deny storage and load corrupt or future data. Reset movement only.
- [x] Verify existing conversations, orbit, footprints, snowball, adaptive graphics, touch and context recovery. Compare against the existing 99,796 courtyard triangle budget and ten steady calls. Check the two rooms and edits visually.
- [x] Run `blood check`, `blood test --release`, `pnpm refresh-wasm`, `pnpm test` and `node scripts/prepare.mjs --vercel --dry-run`. Run the existing Chrome script against the local port with and without `--mobile`. Check desktop, portrait and landscape with the real controls.
After pushing the tag, require GitHub main, the production deployment SHA and the actual browser files to match. Check both public hosts. Keep receipts with the release handoff. Restore the previous verified deployment if necessary and leave browser saves intact.

### Progress

The initial compiler picked up a separate upgrade. With Blood 0.0.25 on PATH, check, 84 release tests, build, all six Node checks and the Vercel dry run exited 0. The 30,000-tick run reported 63,106 vertices, 199,650 indices and 98,720 full-scene triangles. GitHub and Vercel both identify the current repository and main branch. The plan and prompt commit precedes implementation.

The shared contract commit adds validated version-one storage, floor projection and location prompts. `node tests/village-state.mjs` exited 1 with the missing module, then 0. The test covers an untouched future version, malformed input, storage failure and a tilted camera. The six workers can now start.

On December 28 the captain asked for the production release ahead of the reserved window. Blood 0.0.25 check exited 0, release tests ran 89/89, the Wasm rebuild and all eight village Node checks exited 0, and the Vercel dry run verified the release. `scripts/village-chrome.cjs` passed walker switching, path edits, the conservatory and cooking on desktop, portrait and landscape with hardware WebGL2 on the GTX 1070. Fishing and decorating rely on their focused Node checks plus the integrated village check.


### Playable previews

The first integration combined the six module branches one by one. Each focused test and the existing Node suite passed after its merge. The shared scene recorded 95,792 triangles across 32 groups and the native suite passed 89 tests. A concurrent release commit included the new character test before its implementation. The replacement wheel now renders the exact six joint ranges from each walker with the game shader and fabric atlas. The test first found four missing models and now confirms all four IDs. Chrome on desktop, portrait and landscape verified five rendered views, four distinct images, movement, cancellation, reset and reload. No separate illustration remains.

| Candidate | Enjoyment | Visual | Clarity | Response | Integration | Total | Decision |
|---|---:|---:|---:|---:|---:|---:|---|
| Paving MVP | 8 | 8 | 8 | 9 | 9 | 42 | Paint, replace, erase and reload verified. Develop materials and undo. |
| Character wheel MVP | 8 | 6 | 8 | 9 | 8 | 39 | Replace illustrated portraits with game models. |
| Character wheel with game models | 9 | 9 | 9 | 9 | 10 | 46 | All four match. Improve the actual models. |
| Greenhouse MVP | 8 | 7 | 9 | 9 | 9 | 42 | Completed on three layouts. Improve repeated pots and plant variety. |
| Cooking MVP | 8 | 8 | 9 | 9 | 9 | 43 | Completed with honey on three layouts. Improve the room and stove. |

Each verified milestone has three checked preview URLs in the designated channel. Keep private addresses and receipts outside this repository.

### Touch and keyboard pass

The browser runner now plays all six cards. Decorating completed all operations in three layouts (8/7/8/9/8 = 40). Portrait crops the work area. Reframe the whole grid before promoting it. Fishing initially failed both keyboard and long touch release. The test detected a false second press after 1,701 ms and an inert pond illustration. With both fixes a full catch, cancellation, second cast and reload passed in three layouts (8/8/9/9/9 = 43). The six MVP milestones and the replacement model wheel were delivered with checked device links. GitHub and Vercel also exposed the integrated 2bfb1d6 through production during the concurrent release. Its 25 files matched byte for byte. Later work remains on previews until the final window.

Greenhouse model b6dd61e (8/9/9/9/9 = 44) passed three integrated layouts through harvest and replay. Confirmed its served Wasm and six usable pots. The new porch and shelf raised the courtyard by 456 triangles. Next, extend plant variety and breeding.

Kitchen model 18d45fd (8/9/9/9/9 = 44) passed a timed meal on three layouts. The full kitchen has 5,432 triangles with the new copper range and pantry. Frame the rear wall better on short screens. Rebuild the tracked deployment pair after each model merge because separate generated Wasm files cannot be combined.

Character model b1c74e5 (9/9/9/9/10 = 46) refined the knits, hair, cap, hands and paw pads. Four distinct game renders and the matching center model passed at all three sizes. Full outdoor geometry fell by 312 triangles. Next bring these models into a more personal selection and greeting flow.

Pond 4eb4b7e with the integrated release controls (9/9/9/9/9 = 45) adds a timber fishing spot, float, rod and reeds. Chrome landed a fish on desktop and both touch layouts. The new shape saves 612 outdoor triangles. Preserve the shared release fix when testing this branch.

Furniture aeda0c7 (8/9/8/9/8 = 42) passed placement, rotation, moves, removal and arranging all four models in each layout. The table now has a tea setting, the lamp and vase show clear silhouettes, and asymmetric accents show rotation. Improve the camera and switch to a true 3D placement preview next.

Paving 75e310f (9/8/9/9/9 = 44) passed painting, replacement, undo, replay, reload and erasure with keys and touch. Eight triangles per tile keep 160 edits inside the full courtyard budget. Add patterns and continuous strokes after checking the new camera.

The user requested an open-asset search before every modeling pass. Poly Haven’s CC0 Wood Table 001 fits the warm kitchen. The photograph supplies grain while the shader keeps Brightwick’s palette. The Chrome materials test first timed out waiting for the absent map. It then confirmed zero texture requests in the courtyard and one in the kitchen at all three sizes, with no WebGL errors. Desktop comparison showed finer grain on the floor and worktop. The room framing still crops the hood and outer cabinets on short and narrow screens.

Greenhouse 07ff433 (9/8/9/9/9 = 44) passed planting, watering, harvesting Turnip, crossing Rose and Frostbell, growing Aurora and completing the bouquet in all three Chrome layouts. The protected Vercel preview matched Wasm, CSS and JavaScript. Improve the distinct 3D shapes of ripe plants, show growth away from the pot menu, and make singular counts read naturally.

Recipe book 79d55f9 (9/8/9/9/9 = 44) passed Snowberry Honey Cakes, persistent stars, another round and cancellation in all three layouts. The Vercel release matched all checked files. Use the harvested crop’s actual name in the kitchen. Add visible 3D preparation cues and a quicker way to try previous dishes.

Walkers 6dfcfb7 (9/9/9/9/10 = 46) passed a personalized greeting, five real renders for the four identities, select, cancel, movement and persistence on all three layouts. Vercel served the checked modules and Wasm. Next use each speaker’s greeting in courtyard encounters and improve expression and silhouette at play scale.

Fishing 7868f9d (9/9/9/9/9 = 45) passed both shore choices, changing bait, catch and release input, the six-entry personal record journal, cancel, recast and reload at all three sizes. Wasm, JavaScript and CSS matched Vercel. The new dock beacon adds 212 triangles. Keep the modal short and allow the pond to signal which shore you approached.

Decorating 8fd83fe (9/9/8/9/8 = 43) passed three furniture finishes and a reversible greenhouse arrangement in Chrome at all three sizes. The focused check starts with one saved flower and verifies it stays in the bag. Full play earns the flower before decorating. The compact controls leave the low front row visible but the current camera still cuts off the back. Correct that in the shared host.

Paving c15b818 (9/9/8/9/9 = 44) passed all four patterns, replacement on the same cell, keyboard and touch undo, erasure and reload at three sizes. Vercel served the matched build. Each shape still takes eight triangles. Wire drag gestures to one history step in the host and keep the camera centered on a reachable floor area.

The first integrated run found a draw error when a crop ripened. Chrome returned 1282 with an insufficient index buffer on the first ripe bloom. A separate off-menu reproducer timed out after eleven seconds. Host clocks now run before obtaining the frame views, and watered pots advance in the background during visible play. The focused Chrome greenhouse run passed both paths at three sizes. The combined desktop run completed all six activities, the Node suite passed and the Wasm fingerprint verified. The next camera test placed the rear corner 41 CSS pixels above the desktop viewport.

Greenhouse ea49941 with the shared growth fix (9/9/9/9/9 = 45) passed a full set of six visible plants with the menu closed in all three layouts. Frostbell, Rose, Turnip and Aurora have separate silhouettes. The integrated 097cd1e run also completed all six activities in sequence across all three sizes with no reported WebGL error. Next let players tap the visible 3D pots while tending the shelf.

Cooking 0aa0567 (9/9/9/9/9 = 45) passed making Snowberry Honey Cakes twice through Cook again on three layouts. Turnips now match the harvested ingredient and fish recipes accept mixed pond catches. A knife, ingredients and berry bowl make the 3D worktop easier to read. Checked the branch Wasm and both cooking modules on Vercel.

Walkers 298a0f0 (9/9/9/9/10 = 46) passed the wheel, four unique avatars, movement and reload across all three Chrome layouts. The rear and profile review showed Helen’s layered hair, Kevin’s collar, Filippe’s scarf and Harry’s hood and tail with 144 extra triangles. The same mesh powers the selector and village. The updated Wasm and selector modules matched Vercel.

Interior framing (9/9/9/9/9 = 45) now includes walls, cabinets and steps beside the live editor. The full-room test initially projected the desktop corner at −41 px. Native coverage exercises 16 angles and 4 aspect ratios per room. Both the walking and editor projections passed on the three Chrome layouts. Entering a room keeps the exterior zoom for the return. The wider view revealed that paving patterns were affecting rotated rug motifs. Restricting patterns to stone restored an unbroken star. Blood check, all 106 release tests, Wasm refresh, Node checks and the deployment dry run passed.

Fitted rigs d9e2da6. The first Wasm test saw one model instead of three. After fitting, per-vertex checks distinguish all twelve, preserve every companion and restore the originals. The heaviest combination with 160 path tiles is below 99,796 triangles. All 107 native tests and the wheel checks on three Chrome layouts passed. Review of front, side, rear and motion captures shows the original faces and pivots. Score the playable fitting once the shop is connected.

Snowdrop Tailors ab0b646 and fitted clothes d9e2da6 (9/9/9/9/10 = 46). Every walker can preview, turn, cancel and keep outfits independently. Mixing a party of four and viewing their outfits together makes a second visit worthwhile. After the small-screen fix, Chrome matched the wheel and mirror pixel for pixel, verified persistence on reload and found no fitting overflow at five sizes. All 110 native tests and the full Node suite passed. The default courtyard has 96,004 triangles.

Hearth requests 432c701 (9/9/9/9/9 = 45). After making two batches of honey cakes, Kevin served breakfast buns to Harry and saw his personal reply. The initial compact check hid the stove below the basket. The two-column layout keeps it visible, including 568 × 320. Chrome passed the request, repeat and cancel paths at all five sizes. All 111 native tests passed. The next pass puts these choices onto the actual stove.

Greenhouse 42e2b73 (9/9/10/9/10 = 47). A touch at the projected rim initially missed the separate pot menu. The six 3D models now carry their own touch targets and harvest indicators. All five screen sizes passed planting, growth in and out of the activity, harvest and replanting. Filippe also grew a double-yield turnip, harvested two vegetables and went on to cook. The native suite passed 112 tests. Checked the [CC0 clay planter](https://polyhaven.com/a/planter_pot_clay) and [license](https://polyhaven.com/license). The existing faceted pots preserve the six rim heights, distinct glazes and mobile budget.

### Village stars

The village and five games each have three stars. The first tests could not load the awards module or the native ornament. A full receipt initially added zero tree indices. Rechecking after the new native call shows 18 folded paper ornaments, 32 triangles each. The full, unculled courtyard with 160 path tiles and the most expensive outfits has 98,364 triangles. The [CC0 star coin](https://poly.pizza/m/n5nJIQAozN) is a round collectible. The custom two-sided paper stars share Brightwick’s existing luminous material and hang between the baubles.

Village stars (9/9/9/10/10 = 47). A recovered save lights all 18 ornaments and does not replay announcements. A newly placed stone triggers one celebration, even after reloading. The first tree close-up cropped the party’s feet. The final group pose is temporary, uses the current outfits and fits the same five desktop and phone sizes. All 113 release tests, the full Node suite and the Vercel dry run passed. Use the star or J. The game keeps playing with no required journal visits.

Greenhouse tools (9/10/9/9/10 = 47). The native can tips over the planted pot, drops fall from its brass rose and the flower basket appears after harvest. The new scratch mesh call preserves room and shadow geometry. Checked five Chrome layouts including Harry at 320 × 568 and reduced motion for Helen at 568 × 320. Two failing lane tests caught an invisible 1.6 m barrier between active plush walkers. Both pass with body clearance and a gradual return to patrol spacing. All 116 native tests, the Node suite and the Vercel dry run passed.

Tailor swatches 392c3d7 (9/10/9/9/10 = 47). The stitched fitting rug, three spools and actor-specific swatches tie the outfit controls to the shop. The new graphics check caught smaller portraits on Low. All five Chrome layouts now compare all four levels, then inspect and turn the twelve outfits, cancel and wear them and match the saved pixels after reload. One earlier 390 px mismatch could not be reproduced, so the runner saves evidence on any future failure. Move the next fitting onto the rug with the full-size walker.

Face and gesture pass 5fe0cee (9/10/10/9/10 = 48). Confirmed 1:1 outfit pixels, turn and replay at five sizes, plus the full Chrome desktop and touch suite including context loss and the ten-draw orbit limit. The new native tests cover expressions and the Wasm checks isolate the speaking arm and neck. The four walkers add 504 triangles, with 98,868 total at maximum paving, outfits and stars. Rendering an activity pose now moves the active walker and its contact shadow for the frame only. The original orbit test exposed redundant shadow bakes on movement reset, now guarded by a revision test. All 118 release tests passed.

On the rug 15e9546 (9/10/10/10/10 = 49). Five layouts passed all twelve outfits, cancel, Wear, ten reloads, twelve atlas builds and four quality settings. Dragging the floor and the small mirror turned the same model on desktop and touch. A closer camera keeps both small walkers readable. A new test repeated the subtle stubble mismatch across Chrome reloads. The atlas readback change preserved exact image checks. [Quaternius base characters](https://quaternius.com/packs/universalbasecharacters.html) offer CC0 hairstyles on a separate rig. The existing wrapped close shave suits the original head. Both glancing snowball fixtures now pass on the shop approach along with 120 native tests and the full Node suite.

Stove play 030e8c3 (9/8/10/9/9 = 45). The first Wasm test rejected kitchen model 0, then Chrome counted zero props instead of seven. The live counter and six plates now match projected finger taps. Five layouts passed honey cakes, a tap on the 3D pot, replay, a guest order and cancellation. The nine native props fit the stand-alone mesh call. Non-cake dishes still show their main ingredient, so hold the combined kitchen notice until the six finished plates pass visual checks.

The supper pass scored 9/9/9/9/10. A good stir reveals an iced pastry, ruby fruit, a bowl of soup or another finished meal on the actual board. The guest request makes the second round different. The initial capture showed a honey jar for breakfast buns and the short screen hid part of the next request. Both are corrected. The seven models cover all 41 combinations by dish family. All 122 Blood tests and the full Node suite passed. Chrome tested the pot, repeated the recipe, cooked for a friend and cancelled with intact supplies at 1366×768, 390×844, 844×390, 320×568 and 568×320. The two most recent cooking pushes were rate limited on Vercel.

Winter emotes 9be61db (9/9/10/10/10 = 48). The smile and B open the same radial wheel over the actual walker. All six original gestures pass rigid motion and ground clearance checks across twelve fitted looks. All four walkers played in Chrome. The five screen sizes covered tapping, dragging from the center, arrows and Enter, an idle mouse over the last choice, natural completion, walking away, Escape, reduced motion and character switching. Follow up on a nearby friend answering a gesture. Vercel rate limited the worker push.

The fishing pass checked the [Animated Fish Pack](https://quaternius.com/packs/animatedfish.html) and [Fishing Rod](https://poly.pizza/m/lDlWQjn9Zg), both CC0. The six native models match the saved species and the native cane has a fixed line anchor, so the activity needs no external scene loader or animation skeleton.

On the dock d4015db (9/9/9/9/10 = 46). Tap near the landing or the reeds. The real float arcs out, a fish approaches and a splash marks the bite. Land the fish, change bait and recast without leaving the dock. The two compact phone runs and the three standard layouts passed tap, stop, gold lure, hook, release, landing, bait change, recast and reload. The reduced-motion run also landed a fish with Filippe. Native checks passed all 124 tests and the Node suite tested both line anchors and exact cast positions for all four walkers. The active rod replaces its parked counterpart until close.

Camera 0121e54 (9/9/9/10/10 = 47). Dragging, pinch, wheel, recentering, thirds, freezing a dance and a clean view support quick picture taking. The 124 native tests and Node suite passed. Chrome checked controls, all filters and twenty PNG downloads over five viewport sizes. Pixel comparisons also passed for image clipboard copies and for direct downloads on the two HTTP phone hosts. Vercel rate limited the standalone camera worker and the previous integrated pond commit. The standalone quest worker 0fa537e deployed and the Wasm and JavaScript bytes matched.

v1.3.0 · Guided play 0fa537e (9/9/10/10/10 = 48). A two-and-a-half second look at a real door or activity replaces a list of instructions. A gold compass tracks the goal. One compact menu holds the tools. The host verified 14 reachable targets, all four walkers, five layouts, movement and Escape interruptions, first planting, reloading, one exit and reduced motion. All 124 Blood release tests and the full Node suite passed. At 2560 × 1440 the orbit check measured 600 callbacks in 10 seconds with a 16.8 ms p99 and 1.92 ms GPU p95. Phone layouts recorded 240 callbacks each in four seconds. Full review and rollback notes are in [village quests](village-quests.md).

v1.3.1 · Dance loop 68de5eb (9/9/10/10/10 = 48). A real-time Chrome check showed the old camera returning after four beats. Each of the five screen sizes now repeats the dance in a steady frame. All four walkers passed, including reduced motion on short landscape and a photo session for Helen with four verified PNG files. The math checks exercise 1,000 repeat cycles, stable framing after one hour and an idle friend replying only once. The movement, interaction, Escape and photo checks all pass. All 124 native tests and the full Node suite passed. The guide version’s desktop benchmark was at 2560 × 1440, as corrected above.

v1.4.0 · Camera and courtyard 03d107f (9/10/9/10/10 = 48). All three doorways now face a clear plaza. The tree sits south of the group. Camera tilt, continuous heading, combined touch gestures, reset and a translucent foreground work indoors and out. The first reverse-angle frame hid Kevin. The corrected renderer passed pixel checks behind the tree, the same tree in a photo, a roof and an interior wall on all five screen sizes. Single-sample graphics and direct taps after a two-finger turn also passed. The full scene uses 96,508 triangles and 98,868 with all awards, fitted clothes and 160 paths. See the [camera review](village-photo-orbit.md) for timings and rollback.

### Minor release cadence and next independent checks

The latest tagged minor goes to main immediately after verification. Each later minor or major gets the updated beginner’s guide, changelog, tag, fast-forward integration, GitHub SHA check and live byte checks through both Vercel and Bloodstack. Release preparation still reserves the last half hour of the session. Continue sending each playable improvement with all three verified local routes.

| Goal | Owner and files | Acceptance |
| --- | --- | --- |
| New players can tell cottages apart from the plaza | Cottages owns the exterior in world.blood and dedicated exterior tests | Four viewpoints, doors and performance intact |
| An optional cooking challenge for returning players | Cooking owns cooking.js, cooking.css and cooking.mjs | A regular supper still takes one good stir, guest series rewards clean play |
| Friends ask for earned favors | Story owns snow-ball.js and snow-ball.mjs | Starter supplies give no credit, one actionable favor, any order |
| Safe saves, integration, scene controls and releases | Coordinator owns host files and release checklist | Reload, cancel, restart, group scenes, live version |

Each worker writes their own plan and updates their own branch. The coordinator refreshes the combined Wasm and evaluates the actual 3D scene before accepting a candidate.

The first release under the new cadence fast-forwarded main to v1.4.0. Both public routes matched all 45 tagged files after the provider accepted the production deployment. Send a distinct live announcement with the version, Bloodstack play link and three verified preview links after each verified production release. Branch preview notices stay separate.

v1.5.0 · Local saves and the beginner’s guide (9/9/10/10/10 = 48). The four walkers resumed safely, including all rooms and doorways. Five Chrome layouts passed four ways to cancel, rejected writes, delayed tab closure and a real restart retaining graphics settings. The public guide shows the actual game. Card and release tests rejected missing metadata, stale assets and broken responses before the verified build.

v1.5.1 · Longer dances 6d6c39f (9/9/10/10/10 = 48). Each of six gestures now previews live on the current walker, then loops through four phrases. Independent 96-pose review exposed a tree star across Kevin’s face. A new angle fixed it. Five Chrome layouts passed full loops, touch selection, photo and interruption. Reduced motion holds each preview still. All 12 fitted looks passed the full joint sweep.

## Space to explore and decorate

The village should let a player stroll side by side with a friend, roll a full-sized snowball and walk around a building without squeezing past its roof or trees. Use a 36 m square, up from 24 m, with open snow and small clearings around the plaza. Keep the three existing door coordinates and pond. Move the fixed bench, pines and snowmen off the main routes. Check routes with the largest walker radius and test the new perimeter in every quadrant. Avoid a maze of invisible walls. Preserve old saves, including paths, when relocating props.

- [x] Broaden the actual paved surface, route it to the plaza, clear the approaches and widen the perimeter. Keep automatic fading, collision, footprint, snow growth, placement and save validation consistent. Test with four walkers. Keep the full-scene triangle cap.
- [x] Use the existing contextual action for landmarks. Sit on the bench with a friend, toss snow back to either snowman, shake snow from pines, light up the tree and explore the garden stall. Step away or press Escape to stop. Preserve gameplay positions and autosave on cancel.
- [x] Add a free outdoor decoration stall outside the walking lanes. Preview, place, turn, move and remove real 3D pieces from small lanterns to a walk-through arch or pavilion. Keep the center of open structures passable. Protect doors, other landmarks and routes. Track decorations separately from paving, preserve placements across sessions and avoid full-screen catalogs while placing.
- [x] Prove unobstructed navigation after decorating. Try approaching from every side on keyboard and touch. Check frame rate, handling of old saves, undo and removal.

Astra low bench and snowplay workers own dedicated pose and volley modules, tests and plans. The coordinator owns map geometry, walking constraints, interaction prompts, runtime integration and the combined playable releases.

Checked [Poly Haven cobblestones](https://polyhaven.com/a/cobblestone_floor_13) and its [CC0 terms](https://polyhaven.com/license). The farm texture has packed earth between the stones. Reuse the village's beveled pavers and snowy seams so new walks match laid tiles. [Quaternius Market Stalls](https://poly.pizza/m/jSqGy8V0MQ) and the [Fantasy Props MegaKit](https://quaternius.com/packs/fantasypropsmegakit.html) offer CC0 market props. Compare their size, materials and fit with Brightwick's existing timber, bunting, parcel and fir pieces before making the stall.

The expanded map keeps 1,296 square metres inside the fence. The two original side approaches blocked 72 and 82 samples out of 243 for each human. All three approaches now clear every sample with all four actors. Layout 3 moves only tiles under relocated fixtures, preserving color and turn. Compare the entire 35 × 35 grid against native clearance. Roll back the executable by tag. Earlier layout-aware clients refuse to overwrite a newer save.

Next, guide each story activity with the existing compass and one unmistakable next action. Show a steady highlight with reduced motion. Match the target after camera turns and indoor transitions. Festival and trinkets own the large structures and smaller outdoor decorations respectively. Validate selection and placement in the integrated game.

v1.6.0 · Room to roam and paving 9c576b4 (10/9/10/10/10 = 49). A 36 m square, four-stone lanes, clear corners and a green and gold plaza make the approaches readable. Visiting friends yield without clipping. All 135 native checks, 56 continuous routes and 1,225 grid comparisons passed. Five Chrome sizes passed immediate reset, camera and paving checks. Fully dressed scene with 160 paths and 18 stars uses 95,356 triangles.

v1.7.0 · The Snow Ball. Enjoyment 9, visuals 9, clarity 9, response 9, integration 10 (46/50). One glowing step, skippable favors and a group dance with a camera that frames all five guests. Checked all five layouts and a fresh five-activity run through the tree finale.

v1.7.1 · Forward saves (9/9/10/10/10). Five Chrome layouts passed the two-load test and protected newer greenhouse data. Compatible older readers retain extra saves and allow ordinary play. Incompatible ones keep the original document untouched.

v1.8.0 · Five-minute winter day (9/10/10/9/10 = 48). Clock only in the menu, gentle effects on physical surfaces, brighter walkers in the plaza, frozen portraits and a frame-tested glow pass. A full five-minute browser run and an unassisted five-activity run in short landscape both reached the intended end. Keep the village readable at night as outdoor decorations arrive.

v1.9.0 · Bench portraits (9/10/9/10/10 = 48) and snow catch (9/9/10/9/10 = 47). Added fir flurries and floating wishes without adding a walking control. Improved the seat angle, moved short-screen cues and cleared the ball snag on Helen’s way to the tree. Five layouts passed the interactions. Three original layouts also passed group and solo photos. All 21 ornaments fit within the measured 95,452 triangle scene.

## Morning release

Freeze features at the work already under way. Close out the garden pairs, supper club, pond shoals, woven clothes, cottage and room details, outdoor store and interactive scenery. Keep the compact HUD, 36 m square, five-minute day, original four friends and protected saves. Use one Astra medium reviewer. Prioritize first-play clarity, touch, camera, collision and save checks. The final delivery budget now takes priority over the original morning window. Reserve time for production verification and the handoff. Roll back the web build by its verified tag if a release check fails. Keep players’ local storage intact.

- [x] Review each combined feature on desktop and small screens.
- [x] Verify navigation, performance, forward reads and old-save migration against the release build.
- [x] Refresh the beginner guide, changelog, screenshots, repository description and social card. Keep both live checks and the production announcement as post-push requirements.
- [x] Capture the [release handoff](../docs/handoffs/brightwick-2.0.md) and address the independent release review. Record the final hosted verification in the release receipt.

v1.9.1 · Greenhouse 675f82e (9/9/9/10/10 = 47), fishing 8dd4a99 (9/9/9/9/10 = 46), kitchen ea47f5c (9/9/9/10/10 = 47), knits 43820cd (8/10/10/9/10 = 47). The recipe table fills with real dishes. Pairs and feeding grounds reward an ordinary tap. A single knit texture feeds every original outfit. Chrome checked compact controls, matching garments and saved records. Keep only the finished changes for the release.

v1.9.2 · Cottage details 1e816ff (8/9/9/10/10 = 46). Kept the wide paths. The approach, room, exit and immediate return prompt passed at all three doors on desktop, small portrait and short landscape. Rebuilt native scenery with 240 fewer triangles than v1.9.1.

v1.9.3 · Furnishing 88ec106 (9/9/9/10/10 = 47), paths (9/9/10/9/10 = 47). Rebuilt the narrow phone palette and put direct rotation before the optional floor map. Real world-space drag previews passed in five layouts, with a single undo per path. The editor keeps storage warnings visible.

v1.9.4 · Structures (9/9/10/9/10 = 47), small decorations (9/9/9/10/10 = 47). Thirteen free models fit the 24-piece yard. The stall, full-map view, close-up controls and interactive seats passed Chrome. Use one name between browse buttons to switch between sizes. Making the yard festive also satisfies Kevin’s favor. Keep active paths and 1.7 m gaps between decorations.

v2.0.0 · Release review (9/9/10/10/10 = 48). All four walkers earned the four favors and reached the Snow Ball through play. End-to-end passes covered the three primary layouts and the smallest landscape. The 320 × 568 pass checked the compass, rejected writes, undo, the shop and all 13 interactions. An independent review caught a blocked walker, moved metadata and disconnected trails. Their regressions now pass. A half-metre flood over the native collisions reached 24 placed items, all doors, the pond and the stall for each walker.

The unaccelerated day lasted 300.014 seconds. The evening view now shares its particle draw with morning. See [costs](../docs/performance.md) for scope and limits. Blood 0.0.25 passed 142 release tests. The browser suite covered context restoration and stage transitions on the GTX 1070. Physical phones remain a separate check.

After the preview passes, push the annotated v2.0.0 tag and fast-forward main. Require the Vercel production SHA and both hosted file sets to match before publishing the release notes or sending a live announcement. The [handoff](../docs/handoffs/brightwick-2.0.md) has recovery steps.

### Release evidence

The independent check confirmed all three fixes and caught an inaccurate camera instruction. The story test closes Photo with the close control, and the keyboard handler closes it on Escape. The handoff now matches those controls. Keep the final evidence update documentation-only so the playable preview and public build remain identical.

The protected preview of `6ddc291` served the expected game HTML followed by Vercel’s feedback script. The game modules and Wasm matched the local build. All three two-minute 1440p reruns peaked at 10 draw calls and 77,118 triangles. The [full results](../docs/performance.md#brightwick-200-playback) keep frame timing separate from the maximum-yard geometry test. Production checks still require the entire page to match.
