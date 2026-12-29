# Brightwick village expansion

Build a playable winter village in Blood, WebAssembly and WebGL2. Choose any of four walkers, grow flowers, cook a meal, fish at the pond, furnish the house and lay paths. Keep the characters, art, music and world original.

## Starting point and scope

- [x] Inspect main at f8cc98b, the existing web runtime, renderer, 32-group ABI, simulation, lessons, graphics plan and deployment contract. Keep the upgrade checkout and all existing untracked references intact.
- [x] Check the baseline and publish the six assignments locally with the [worker prompt](../prompts/village-expansion.md).
- [x] Establish shared state, controls, scenery and save contracts before independent work.
- [x] Exercise each MVP, then improve accepted features with the same workers.
- [x] Integrate walkable rooms, collision, player routing, camera, saved scenery and shadows.
- [x] Verify every character and loop, regressions, layouts and performance. Refresh instructions and the release module.
- [ ] Reserve 07:30–08:00 Toronto time on December 29 for the final integration checks and one production release. Confirm the remote SHA and live bytes.

The coordinator owns all shared files and production delivery. Use the eight assigned worktrees only. Push every working feature for a verified Vercel branch preview. Keep production delivery separate. Before creating any texture or model, look up open-source options, check the license and assess visual and performance fit. Document each chosen asset. Keep the cast and world original. No copied games, new engine, account or server-side save. No changes to the separate 0.0.26 migration. Use the pinned 0.0.25 toolchain throughout.

## Play and menu review

The user wants each pass to improve the fun, aesthetics, menu copy and controls. Judge a second run as well as the first. Record the choice or moment worth replaying, check what happens after a mistake, and trim text that competes with the action. Test one-handed touch, keyboard focus, reduced motion and small screens in the real scene. Keep the joy and visual scores independent.

## Play in the scene

The user prefers direct play with less text and fewer menus. Keep the real world and the active model visible. Put small controls beside things the player can use. Keep menus for collections or secondary options, and supply accessible names for visual controls.

- [x] Greenhouse — frame the native planters, target each pot on screen and grow crops in place.
- [ ] Kitchen — arrange six pickable plates around a preparation board at the real stove. Show the spoon and a finished dish. Keep guest requests, ingredient accounting and the timer.
- [ ] Fishing — aim in the water, cast a rod and float, animate the bite and reveal the actual catch. Keep line control, a compact collection and different spots.
- [ ] Furniture and paths — show a model before committing, touch to place or drag to pave. Keep rotation, protected cells and undo.
- [x] Walkers and tailor shop — keep the same model and clothes on the rug, in the mirror and on the wheel.
- [ ] Make indoor and outdoor destinations easy to find, with the character as the focus.
- [ ] Emotes — press B or use a touch wheel to start an original dance right where the player stands. Test all walkers and reduced motion.
- [ ] Use the existing WebGL2 shader and one shared set of on-demand props. Leave idle courtyard counts unchanged. Check every input path and the smallest phone sizes.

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

1. **greenhouse** — Plant, water, grow and harvest flowers from six pots. Show distinct stages, add one flower once, then allow replanting. Test no dry harvest, reload during growth, completed harvest, invalid saves and replay. Use scenery kinds sprout, bloom or vegetable. Commit `feat: grow flowers in the greenhouse`. Next consider breeding, rare flowers, vegetables and winter arrangements.
   The snow-capped porch, citrus trees, trailing baskets, seedling flats and garden tools replace the repeated display. Six labeled planters keep the original centers clear. Both mesh tests failed on the original model, then all 91 release tests passed. The rebuilt Wasm passed the Node suite and Vercel dry run. The outdoor scene grew from 95,792 to 96,248 triangles (+456).
   Free Frostbell and Rose harvests unlock Aurora. Grow and gather Aurora for the winter bouquet, or harvest a turnip for the vegetable bag. Legacy pots remain Frostbells. The locked-seed test failed before implementation. Release tests (91), Node tests including background growth and reload, and the Vercel dry run passed.
   Checked [Kenney Nature Kit](https://kenney.nl/assets/nature-kit) and [Quaternius Ultimate Nature](https://quaternius.com/packs/ultimatenature.html), both CC0. Original procedural petals, turnip, sprouts and a frosted evergreen fit the pot scale without asset imports. Crop silhouette and singular label tests failed on the old build, then 98 release tests and the Node suite passed. Six Auroras raised interior triangles from 32,184 to 32,892. Outdoors stayed at 95,324.
   The seed tray selects a plant. Each native planter is the actual touch target. After the bouquet, harvest a middle turnip between two blooming flowers first for two vegetables. Watered sprouts show a colour-matched bud. Rechecked the CC0 Quaternius pack above and kept the existing procedural mesh. New growth and bonus tests failed before implementation. All 108 release tests and the Node suite passed. An isolated Chrome editor check fit 1280×800, 390×844 and 844×390. At 320×640 the lower notes scroll.
   Checked [Isa Lousberg’s CC0 watering can](https://poly.pizza/m/hybuUvYsri). Original procedural meshes keep the nozzle and basket anchors precise without an FBX or glTF importer. The new bounds test initially failed on missing garden_tool. All 109 release tests and the Node suite passed. The can, droplets and basket use 1,416, 288 and 1,368 triangles respectively. Animation belongs to the host.
2. **cooking** — Choose ingredients, start a timed challenge, stop in a visible target zone to cook a meal and record a recipe. Test an early miss, a win, no double reward, cancellation, safe reload and replay. Starter ingredients are free. Commit `feat: cook timed meals at the stove`. Select honey with snowberry for cakes, or deselect snowberry and add fish and turnip for chowder. The animated stove gives 520 ms per pass, pauses while hidden and keeps the best rating per combination alongside 24 recent meals. The collection test failed on missing best ratings before implementation. Cooking tests, the Node suite and Vercel dry run passed. Cook again starts a known dish when stocked. Missing ingredients appear beside the saved recipe. Reviewed [Quaternius food](https://quaternius.com/packs/ultimatefood.html) and [Kenney furniture](https://kenney.nl/assets/furniture-kit), both CC0. Native shapes fit the small worktop without an importer. Turnip leaves and replay tests failed before implementation. Blood check, 98 release tests, Wasm rebuild, Node suite and dry run passed. The house reached 5,552 triangles and retained valid indices with 24 vases. Optional requests rotate among other walkers and four free pantry combinations. Choose Prepare to fill the selection, then serve for a personal thank-you. Rechecked the CC0 Quaternius pack. A native brass star matches the rug on the stove hood without importing food models. Both new tests failed before implementation. All 108 release tests, Blood check, Wasm refresh, Node suite and Vercel dry run passed. Isolated Chrome touch checks covered requests, start, cancellation and recipe replay without horizontal overflow at 320×568, 390×844 and 844×390.
   Kitchen model pass rebuilt the range, worktop, pantry, winter window and rug. A zero-based grate loop fixed the unsigned range check. The hood test failed before implementation and all 90 release tests passed afterward. Blood check, Wasm refresh, Node suite and Vercel dry run exited 0. The house rose from 2,112 to 5,432 triangles and reached 14,936 with 24 vases. All four furniture types passed the 24-item index check. Integrated visual review remains with the coordinator.
3. **fishing** — Cast, wait for a bite, hook on cue, then reel and release to manage visible tension. Record the catch and add fish to the bag. Test early, late, snapped line, success, cancellation, reload and recast with deterministic time. Commit `feat: fish at the winter pond`. Six illustrated species keep personal records across saves. Lantern dock and reed bed each offer three species. Free bread bites faster, while the gold lure raises rare catches from 10% to 25%. Winter pond model pass added a plank landing, rod, float and cattails. Courtyard triangles fell from 37,276 to 36,664. Blood check, 90 release tests, Wasm refresh, pnpm test and Vercel dry run passed. The lantern adds 212 triangles. All 95 release tests and Node checks passed. Chrome verified catch and reload at 1366×768, 390×844 and 844×390, with meters and actions in both phone viewports.
4. **decorating** — Preview and place, rotate, move and remove a chair, table, lamp or vase in the house. Use those lowercase kinds. Cap at 24 pieces. Test protected cells, occupied targets, moving without loss, every operation, reload, cancel and replay. Commit `feat: arrange house furniture`. Next add furniture collections, flower displays, wallpaper, lighting and room themes. Model pass added a spindle chair, pedestal tea table, pull-chain lamp and three-stem vase. The new grounding and rotation test failed before the rebuild and passed afterward. All 90 Blood tests, web tests and the Vercel dry run passed. Wasm accepted 24 of each kind separately, up to 780 triangles per vase and 84,878 total vertices. Pine, cranberry and moonlit finishes persist across sessions. Select a vase after harvesting a flower to arrange free greenhouse blooms. The floor map folds away. Checked [Ceramic Vase 03](https://polyhaven.com/a/ceramic_vase_03) and [Fabric Pattern 07](https://polyhaven.com/a/fabric_pattern_07) under [CC0](https://polyhaven.com/license). Kept original geometry because the vase alone uses 3K triangles and the 8K weave exceeds the atlas. Theme and bouquet checks failed first and passed after implementation. With the kitchen and 24 bouquets, Wasm used 90,867 vertices at 852 triangles per vase.
5. **paving** — Preview, paint, replace and erase up to 160 courtyard tiles. Use kind path with selectable colors. Test repeated painting, replacement, erase, protected areas, bounds, cancellation and reload. Commit `feat: lay editable courtyard paths`. Crowned stones now use 9 vertices and 8 triangles each, up from 4 and 2. Use Undo or Z for up to 160 edits per open session, including clear. Compact touch controls retain all six colours. RED confirmed missing Undo and flat geometry. Blood check, 90 release tests, WASM refresh, web tests and Vercel dry run passed. Browser visuals and frame timing remain for integration. Full-scene probe initially compared different scene states (95,324 before arrangement, 89,862 after 160 stones). Woodland groups 1 and 4 drop 6,742 triangles even on empty arrangement. Comparing like scenes gives 88,582 empty and 89,862 full. Worst case 95,324 + 1,280 leaves 3,192 spare. Cycle Stone, Round, Columns and Rows with the pattern button. Tiles save turn 0–3, defaulting to Stone. Hosts bracket cell commits with beginStroke() and endStroke() for one undo. Poly Haven [Cobblestone Floor 01](https://polyhaven.com/a/cobblestone_floor_01) is [CC0](https://polyhaven.com/license). Its muddy seams clash with snow, so no assets imported. RED confirmed missing stroke support and unchanged corners. All 98 release tests and web checks passed. Browser drag integration remains with the host.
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

- [ ] Independently play every candidate. Score enjoyment, visual quality, clarity, responsiveness and integration from 0–10 each. Reject broken builds regardless of total. Continue on the same session until at least 42/50 with no category under seven, then expand. Notify the designated Discord channel via Jarvis for every verified playable slice with checked local, Wi-Fi and Tailscale links. Keep private routing details outside the repository.
- [ ] Complete, cancel and replay all five activities with all four walkers. Test room edges, fixtures, blocked cells and exits. Reload and switch without losing progress. Deny storage and load corrupt or future data. Reset movement only.
- [ ] Verify existing conversations, orbit, footprints, snowball, adaptive graphics, touch and context recovery. Compare against the existing 99,796 courtyard triangle budget and ten steady calls. Check the two rooms and edits visually.
- [ ] Run `blood check`, `blood test --release`, `pnpm refresh-wasm`, `pnpm test` and `node scripts/prepare.mjs --vercel --dry-run`. Run the existing Chrome script against the local port with and without `--mobile`. Check desktop, portrait and landscape with the real controls.
- [ ] Confirm GitHub main, the Vercel deployment SHA, HTML, modules and Wasm on https://brightwick-hp.vercel.app/. Revert the integrated change or restore the prior Ready deployment if necessary. Leave browser saves intact on rollback.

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
