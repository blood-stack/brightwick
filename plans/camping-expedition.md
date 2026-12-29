# Our first family campout

Take Kevin, Helen, Filippe the seal and Harry Pawter the teddy bear on an optional overnight hike. Pack food, walk the snowy loop, discover two frozen ponds, gather wood, pitch a tent, eat together and bring home illustrated memories. Any family member can lead. Keep all four involved at each stage without requiring character swaps.

## Progress

- [x] Inspect the simulation, rendering, save and kitchen contracts. Verify baseline kitchen, save, story and release checks.
- [x] Build trail, food and journal cards independently.
- [x] Integrate into the village, verify all leaders in Chrome and prepare v2.1.0.

## Shared contracts

Use Blood 0.0.25. Preserve the 32-group ABI, the original courtyard grid and save layout 4. The lead owns the ABI, renderer, runtime, host, camp props, controls, browser checks, release files and docs. Never save the forest as a village room. The host keeps the original place and restores an active trip at the trail entrance or its camp. Preserve the local journal when leaving early. Use a temporary outdoor room 4 in the running engine. Character IDs 0..3 are Kevin, Helen, Filippe and Harry. Two clearings at (-7,-6) Hollow and (7,-6) Ridge. Spawn (0,8) facing north. Keep the loop walkable via (-7,3), (0,-6), (7,3). Small frozen ponds centered at (-3,0) and (3,0), leave the central path open. Trail stops at (-6,5) berries, (-8,1) mushrooms, (-7,-2) wood, (6,5) pine nuts, (8,1) greens, (7,-2) wood, (0,4) tracks, (0,0) ice, (0,-6) pine. All stops use 2m reach. Each side supplies enough wood for either camp. Display the first useful next action without a timer. Interactions use F or tap, Escape closes, G returns home. Campsites support the same actions. Time advances by choice at camp.

## Worker cards

Each worker owns only the listed files. Start on the committed plan in .worktrees/<worker> on swarm/<worker>. No cross-worker dependencies. Launch from the corresponding worktree using its line below. Launch commands are templates, untested outside the native agent runner. Preserve the baseline lockfile. Each check must exit zero.

### forest-trail

- Own brightwickcore/{forest.blood,forest_tests.blood,sim.blood,rooms.blood}. Commit `feat: hike together around two frozen forest ponds`.
- Test room 4 entry, all leaders, walking, follower turns, pond collision, exit and restoration before implementation. The old set_room rejects 4.
- Implement pub fn forest(mut m: Mesh) for the whole static outdoor mesh, including original snowy trees, textured snowy path, clearings and two visibly blue frozen ponds with seams and banks. Keep stops accessible, camera sightlines open and model budgets bounded. The separate props card supplies all interactive models. Use existing set_room, tick, camera, pose and select_player APIs. Handle 4 as outdoors, preserve all four positions on return to room 0. Follow the leader around bends. No parked children. Keep Game within 3072 bytes. Tell lead about any checkpoint changes required. Done-check: blood test --release.

### camp-supper

- Own web/camping.js, web/camp-kitchen.js, web/camp-kitchen.css, tests/camping.mjs. Commit `feat: pack, forage and cook vegan meals for four`.
- Implement pure restore(raw) returning {version:1,trip:null|object}, start(state,protein), act(state,action,value), recipes array of {id,name,ingredients}, available(trip,recipe) and boolean act success. Trip fields protein ('sausage' or 'tofu'), gathered (unique node IDs berry, mushroom, nut, greens, wood-west, wood-east), site (null, hollow, ridge), split, lit, dish (null or recipe ID), morning (boolean). Actions gather(node ID), pitch(site), split, light, serve(recipe ID), sleep, leave. Cooking needs lit fire, sleeping needs dinner. Repeated actions cannot spend twice. Leave clears trip. Preserve supplies on cancel. Make a free packed meal possible for both proteins. Include skewers, woodland skillet, hash, berry oats and berry pockets. Use no honey, fish or other animal ingredients.
- Export pack(root,onStart) and cook(root,trip,onServe) from camp-kitchen.js. Render tactile, responsive, keyboard-friendly in-scene controls within #activity[data-feature="camping"]. Pass protein or recipe ID to callbacks. Include roles for all four. Lead owns the 3D stage beneath. Test missing exports first, then invalid saves, replay, both protein choices, all meals, early exit and compatibility. Done-check: node tests/camping.mjs.

### camp-memories

- Own web/camp-journal.js, web/camp-journal.css, web/camp-family.js, tests/camp-journal.mjs. Commit `feat: remember the family campout in an illustrated trail journal`.
- Journal exports restore(raw) returning {version:1,seen:[]}, remember(state,id) returning true on first sight, journal(root,state) for illustrated pages and hints, and memories array of {id,title}. Seven IDs tracks, ice, pine, tent, supper, stars, sunrise. Use original inline artwork with contributions by every family member. No paid, random or time-limited rewards.
- Family exports sitTogether(frame,w,h,x,z,ms,reduced) for four staged seats behind a fire at x,z, using bench.js and scene.js, group 6 ends with four actor shadows. Export conversation(root,onStars) with warm interactive family talk and a simple untimed constellation interaction calling onStars(). Both UIs live in #activity[data-feature="camping"]. Lead places tent, food, fire and backpacks. Test missing module first, then all IDs, duplicates, bad data, replay and seated poses. Done-check: node tests/camp-journal.mjs.

## Worker prompt

**Target** — Astra low. Preserve family involvement through the whole outing. Read raw simulation and feature sources. Use deterministic interactions and executable checks. Native and browser tests judge the result.
**Success Criteria** — Each card's done-check and integrated four-leader playthrough.
**External Context** — Card files above, docs/contract.md, tasks/lessons.md and README.md.
**Optimized Prompt** — [Shared template](../prompts/camping-expedition.md). Substitute worker with each card heading.
**Adapter Notes** — One isolated writer per card. Equivalent launches from each assigned directory:

    codex exec -m gpt-6.3-astra --effort low "Read prompts/camping-expedition.md with worker=forest-trail. Execute its card."
    codex exec -m gpt-6.3-astra --effort low "Read prompts/camping-expedition.md with worker=camp-supper. Execute its card."
    codex exec -m gpt-6.3-astra --effort low "Read prompts/camping-expedition.md with worker=camp-memories. Execute its card."

**Eval Set** — All leaders, both campsites, both proteins, all discoveries, interrupted meals, reloads, early exit, repeated outing, reduced motion and smallest phones.
**Optimization Log** — Replaced the original two-person date with four active roles. Added ponds and safe crossings. Kept the chapter story, household recipes and achievement count separate.
**Residual Risks** — Camera occlusion, saved placement, frame budgets and accidental credits. Roll back source and matching Wasm together.

## Prior art

| Repository | Stars | Language | Last push | License | Idea | Avoid |
| --- | ---: | --- | --- | --- | --- | --- |
| KrasimirKralev/harvest-hollow | 28 | JS | 2026-12-25 | MIT | Illustrated journal, public/js/ui/panels/journal.js:185 | Extra currencies |
| StarKnightt/firefly-jar | 21 | JS | 2026-12-06 | Unspecified | Constellation layout, src/fireflies.js:28 | Copying code or art |
| InternalConsensus/Campfire | 0 | TS | 2026-01-31 | Unspecified | Bounded embers, src/components/EmberSystem.ts:91 | Extra render engine |

Use ideas only. Reviewed the CC0 [Survival](https://quaternius.com/packs/survival.html) and [Nature](https://quaternius.com/packs/ultimatenature.html) packs. Their FBX, OBJ and Blend formats require conversion. Prefer existing Blood primitives for matching geometry, small meshes and the native renderer.

## Follow-up for existing activities

Review the greenhouse, stove, pond, wardrobe, decorating, paths, market, playground and bench separately. For each, define visible family actions, keep any walker playable and test all four leaders before release. Preserve existing controls, chapter progression and save data.

## Integration review

- The same three Astra low workers also supplied original native camping props, illustrated meal steps, family eating poses, a short story, a landmark fir, shrubs and a real Chrome walk-through. The lead owns release integration.
- Checked [Snow 02](https://polyhaven.com/a/snow_02) and [Ice Texture](https://www.publicdomainpictures.net/en/view-image.php?image=31780&picture=ice-texture), both CC0. Their photographic detail competes with the small stylized models. Use the village’s winter materials and low-poly ice instead.
- Keep the campout self-contained. The wider world direction reserves forest north of town, lake to its east and a mine to its north. Town, beach, lake, mining, expanded inventory and old activities are separate projects.
- The original runtime rejected room 4. The new checkpoint test also caught a dropped trip on R and checked safe return to the cottage. Test all four leaders, both sites, prior saves and release fingerprints together.

## Release checks

- Blood 0.0.25 passed type checking and all 151 release tests. The full web suite passed, including the 30,000-tick parity probe, old saves, both proteins, five dishes, seven pages and solid campsite furniture. The Vercel dry run matched the committed build inputs.
- Chrome returned all four leaders home with seven memories at 1366×768, 390×844, 320×568 and 568×320. The last two used reduced motion. Both camps, both proteins, the story, a camera turn and the cottage reset/reload path passed. These are emulated phone sizes.
- The first camera turn hid Kevin behind a fir. Lower crowns cleared the view. The README shows the corrected in-game photo. Trail messages now credit the writer of each memory.
- Publish from the verified integration with the latest main, tag v2.1.0 and compare both public routes with the tag using scripts/verify-live.mjs. Keep other work in progress separate. Roll back the complete camping change including deploy/brightwick.wasm and its fingerprint together.

## Walk-in tent extension

- [x] Add a cosy interior with four bedrolls. Enter a pitched tent from either clearing, choose any bag and return outside. Allow sleep before cooking and on repeat visits.
- [x] Use a 15-second tuck-in, sleep and wake sequence. Flip the visible time between day and night only on completion, keep cooking progress and award the sunrise page on waking to daylight. Remember the phase on reload and leave the village clock alone.
- [x] Check four leaders, all bags, two successive sleeps, early exit, reload, both sites, reduced motion, Chrome and local release bytes.

The forest worker owns tent mesh and bedrolls, the memories worker owns the sleeping poses, and the supper worker owns phase changes and save validation. The lead owns room entry, walking, controls, host rendering, browser checks, integration and release. Keep the ABI and home checkpoint safe. Use the merged plush Filippe model from 254ac05. Restore the same source, deploy bundle and build inputs together on rollback.

The dedicated Chrome tent pass walked to Kevin’s bag, cancelled a nap without changing the time, then slept twice and reloaded both phases. The camera showed all four faces, closed eyes and separate quilts. The release integration includes upstream through ef07cbf. Keep the drawstring models in family 8 and the camping models in family 9. The rebuilt package fingerprint passed the deployment check.

The integrated build passed Blood type checks, 156 release tests, all web checks, the deployment dry run and four complete Chrome playthroughs. Each leader started a 15-second sleep from a different bag and came home with all seven memories. Verified mobile layouts using Chrome emulation. The deployment step compares the tagged site to both public URLs.
