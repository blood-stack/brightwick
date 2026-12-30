# Brightwick · Five family adventures

Give Kevin, Helen, Harry Pawter the teddy bear and Filippe the seal five new things to do together. Build a shared foundation, test each adventure in its own worktree, then integrate the five into one village. Every activity works solo and in the private two-player village.

## Why these five

Ranked by the moments players will remember, how often they will return, what two people can do together and what changes on screen. These are design judgments.

| Rank | Adventure | Why it earns a place |
|---|---|---|
| 1 | Harry’s first swim | Harry looks back for reassurance before trusting Filippe and swimming on his own. Both parents get to help. The hidden garden door makes the discovery part of the story. |
| 2 | Lantern Mine | A first strike reveals a seam. A second player can finish it. Three floors give the family a reason to come back and a shared goal beyond collecting more items. |
| 3 | Daytime adventures | Seeing Harry miss a basket and Filippe chase the rebound changes an ordinary walk home. These surprises reach players even on days they never open an activity. |
| 4 | Star Lake | Two people can fish side by side, compare discoveries and settle under the lights for a portrait. The existing rod, seats and camera make a visually distinct destination practical. |
| 5 | Family bedtime | The same warm ending fits a short visit and a long expedition. A shared bed and four small bedtime gestures make the cottage feel lived in. |

The beach would repeat fishing in this batch. Revisit it with shell collecting and ocean species. Move the shops when town has destinations of its own. Use the existing camping trails now and leave the permanent northern route to [its separate brief](../prompts/north-forest.md). Keep current decorating and saves intact. No gardening system, crafting economy or new shops in this release.

## Progress and ownership

- [x] Inspect the game at `ab17982`, review five independent Astra Medium assessments and confirm both play modes.
- [x] Prepare five local worktrees and test simultaneous builds, serving and save isolation on the existing game.
- [x] **Lead** — land and test the shared contracts below before starting writers. Fast-forward each clean feature branch to that same integration commit. Preserve any diverged work and reconcile it before launch.
- [x] **Five workers** — implement the five cards below. Record RED, GREEN and preview evidence per card.
- [x] **Lead** — review and integrate one branch at a time, update this checklist with each integration, run the full gates and publish the verified build.

Each ID is the value of `{{worker}}`. Each row depends only on the lead foundation. Five writers can work concurrently because their meshes, activity modules and tests are separate. Keep all five previews available through side-by-side review. The paths below describe the original isolated builds. To recreate a removed tree, use its local branch from the table.

| Card | Worktree | Branch | Port | Focused done-check |
|---|---|---|---:|---|
| swim-lesson | `.worktrees/swim-lesson` | `swarm/swim-lesson` | 4411 | `node tests/swim-lesson.mjs` |
| lantern-mine | `.worktrees/lantern-mine` | `swarm/lantern-mine` | 4412 | `node tests/lantern-mine.mjs` |
| daytime-play | `.worktrees/daytime-play` | `swarm/daytime-play` | 4413 | `node tests/daytime-play.mjs` |
| star-lake | `.worktrees/star-lake` | `swarm/star-lake` | 4414 | `node tests/star-lake.mjs` |
| family-bedtime | `.worktrees/family-bedtime` | `swarm/family-bedtime` | 4415 | `node tests/family-bedtime.mjs` |

### Test all five simultaneously

From the primary checkout, with Blood 0.0.25 first on PATH, use `node plans/family-previews.mjs --serve`. The [preview runner](family-previews.mjs) prepares each tree, starts five independent hosts and prints verified local and phone addresses with temporary codes. Keep the terminal private. Open each root for solo and append `/kevin` and `/helen` for co-op. Use a disposable Chrome profile. Ports separate browser saves. Each host has its own temporary directory. Ctrl+C removes the shared test saves. Browser saves remain in the profile.

Run without `--serve` for an automated isolation check that stops itself. A busy port fails the check. Never redirect a card to another worker's server. Restart after rebuilding Blood or changing the host. Avoid the production CLI's fixed secondary listener and never reuse the live village directory. See [manual checks](../docs/smoke-tests.md#five-adventure-previews).

## Shared foundation · lead only

The lead owns shared files, including room registration, simulation, rendering, save validation, multiplayer, fishing adapters, test registration, lockfiles, release artifacts and docs. Workers may edit only the files in their cards. Supply compile-safe, inactive hooks in the card modules before branching so each worktree runs alone. No unfinished entry points in production.

### Places, activity hooks and compatibility

- Preserve rooms 0–5, the 32-group render layout and layout-4 saves. Use 6 for the backyard and 7 for the bedroom from cottage 2. Use 8 for Star Lake east of forest 4 and 9 for Lantern Mine north of it. The mine floor is a per-walker variant 0–2. Gateways and returns use tap or F. G returns to the parent room. Keep the front door, kitchen, tent, tall pine and both camp clearings accessible.
- Replace broad room-number comparisons with explicit camp and destination checks in Blood, the native bridge, runtime, host and renderer. Reserve the slider and stairs along the cottage's protected back wall. Keep stored furniture. Check safe movement and return spawns for all four. Restore the last safe parent entrance on an invalid checkpoint. Never overwrite the home checkpoint on a forest detour.
- Follow [the simulation contract](../docs/contract.md), `brightwickcore/rooms.blood` and `web/village.js`. For each new area supply the card's named Blood functions `<area>(mut m: Mesh, variant: i32)` and `<area>_clear(p: math.Vec2, variant: i32) -> bool`. Register mesh, collision, props and four actors with matching shadows. Keep helpers and one-off models inside owned modules.
- Area modules export `nearby(x,z,variant)` returning an action name or null and `open(ctx)` using the existing activity lifecycle. Supply `ctx.action`, `ctx.leader`, `ctx.variant`, `ctx.elapsed()` in milliseconds and `ctx.send(kind,payload)` alongside existing photo, save, close and reduced-motion hooks. The lead routes entrances, exits and prompts. Use `frameActivity` and cloned poses for scenes. Never save staged coordinates.
- Register persisted card state through `restore(raw)`. Supply pure `apply(state,action)` reducers returning whether a legal transition occurred. Preserve unknown compatible fields and protect newer saves. Use the same reducers locally and on the host. Store completed swim and bedtime once, lake records and mine progress. Daytime play is transient. Keep downloaded photos local.
- Supply a fishing catalog and bank geometry option to `web/fishing.js` and `web/pond.js`, defaulting to the original pond. Preserve pond species 0–5, quests and achievements. Supply the lake card its own catalog, catch sink and model lookup.
- The lead wires a simulation pause for idle companions that yields to player control, carrying and dialogue. The daytime card supplies `daytime_prop(mut m: Mesh, kind: i32)` for ball 0 and hoop 1. The lead registers `model('daytime',kind)` and supplies the existing garden can and stream.

### Two-player behavior

- Preserve Kevin and Helen's sign-ins and independent walking. Either may initiate an activity and choose any family member as scene leader without changing account ownership. **Default** to a non-blocking Join invitation for the other available player in the same area and floor. Solo play starts immediately. Declining or leaving never moves the other player. Use staged family poses for the scene only.
- Extend the existing authenticated POST exchange in `web/multiplayer.js` and `scripts/multiplayer.mjs`. Return the host clock and active scene ID, kind, area, floor, leader, participants and start time. Process scene updates even with an activity open. Late joiners use elapsed host time. Coalesce simultaneous starts of the same scene. Leaving restores each participant's controls and own position. End the scene when no participants remain. On restart, discard transient scenes and preserve committed progress.
- Send ordered, validated actions with a per-role sequence number. Persist acknowledgments atomically with rewards. A retry returns the accepted result without repeating it. Validate location, floor, target, trip and legal transitions on the host. Keep new action-owned changes out of stale whole-feature writes. Reconcile pending bag changes against confirmed state. Preserve current conflict checks for unrelated edits.
- Keep fishing independent of group scenes. Track one cast per angler with a cast ID, bank, phase and host timestamp. Share casts and landings with nearby peers while inputs stay local. Each accepted catch consumes its cast ID exactly once. Mining likewise accepts independent strikes without a Join prompt.
- Use a single active expedition for the shared village. Returning home removes only that walker's participation. Keep the trip while either walker remains in the forest, tent, mine or lake. End it on the last explicit exit. Disconnects, floor changes, sleep and reload never reset rocks. Validate saved places on rejoin and hide peers on different floors.
- Start with failing integration tests for rejected new rooms, joining through an open panel, two concurrent rewards, loss of an acknowledgment and a walker leaving while the other remains. Verify these pass before splitting the work.

## Five worker cards

Each card owns exactly the listed files. All other files are forbidden. Follow steps 1–5 in order after recording RED. The table's focused command must exit 0 and assert every listed outcome. The launch lines below record the original assignments. See the integration record for results.

### swim-lesson · Harry’s first swim

Own `brightwickcore/backyard.blood`, `web/swim-lesson.js`, `tests/swim-lesson.mjs`. Use area `backyard`, action `swim` and `web/party.js` for ensemble staging.

1. Walk through the interior glass slider. Keep the yard invisible from the street.
2. Leave an open running loop around a solid pool and an empty future garden plot.
3. Start a 15-second lesson at the pool edge. Filippe demonstrates while Harry hesitates in the shallows.
4. Harry looks toward the deck. Kevin claps and Helen beckons. Filippe swims alongside Harry's first strokes.
5. Finish with a playful lap. Hold the final pose for Photo, Replay or Done. Only a completed lap records the first swim.

**RED then GREEN.** Show the missing lesson first. Sample the demonstration, glance and lap for every leader. Verify both parents stay dry, one completion, cancellation, replay and unchanged walking poses.

Commit `feat: teach Harry to swim in the hidden backyard`.

```sh
sed 's/{{worker}}/swim-lesson/g' prompts/family-adventures.md | codex exec --model gpt-6.3-astra --effort medium --no-subagents -
```

### lantern-mine · Lantern Mine

Own `brightwickcore/mine.blood`, `web/lantern-mine.js`, `tests/lantern-mine.mjs`. Use area `mine`, actions `strike` and `lift`. Follow `web/camping.js` for validated state transitions.

1. Follow copper flecks to the northern arch beside the tall fir. Always leave a clear way back.
2. Explore three floors with four fixed seams each. Distinguish copper, silver and crystal by silhouette and color.
3. Strike once to reveal a vein and again to break it. Either player can finish the other's work. Show a spent socket.
4. Award one ore per broken seam. Two copper unlock silver and two silver unlock crystal. Light a lift lantern for each step. Keep totals and unlocks permanently.
5. Reset seams only on a new expedition. Key strikes by expedition, floor, seam and expected crack stage. Reject stale or duplicate hits. Show shared totals at the lift.

Any leader strikes. Kevin braces the seam, Helen lights it, Harry finds hollow spots and Filippe rinses the ore. Let the leader perform their family job before striking.

**RED then GREEN.** Demonstrate the missing two-hit transition. Test same-stage races, different seams, early lift requests, reload, new trips and independent floor returns.

Commit `feat: explore three floors of Lantern Mine together`.

```sh
sed 's/{{worker}}/lantern-mine/g' prompts/family-adventures.md | codex exec --model gpt-6.3-astra --effort medium --no-subagents -
```

### daytime-play · Daytime adventures

Own `brightwickcore/daytime_play.blood`, `web/daytime-play.js`, `tests/daytime-play.mjs`. Use `chooseIdle(eligible,random)` returning an eligible activity or null and `drawIdle(frame,event,elapsed,reduced)`. Reuse `web/emotes.js`, garden props and the lead's pause hook.

1. Let idle Harry or Filippe water flowers without changing crop progress.
2. Let either break into a short solo dance.
3. When both are free, coordinate a catch with visible throws and returns.
4. Alternate basketball shots, rebounds and celebrations at a temporary hoop off the walking path.
5. Offer a nearby family member a pass. Kevin and Helen can take turns returning the ball and cheering. A player leading as Harry or Filippe can start a rally with the other.

Use the village clock from 06:00 inclusive to 18:00 exclusive. Randomize among eligible activities at patrol pauses. The host chooses one event and its timing for both screens. Use shared start positions for paired play. Never commandeer an active walker. Interrupt on dialogue, carrying, another activity or sunset.

**RED then GREEN.** Show independent pauses cannot guarantee a rally. Inject clock and random values to reach every choice, cover interruption mid-pass, leader changes, reduced motion and unchanged saves.

Commit `feat: give Harry and Filippe daytime games`.

```sh
sed 's/{{worker}}/daytime-play/g' prompts/family-adventures.md | codex exec --model gpt-6.3-astra --effort medium --no-subagents -
```

### star-lake · Star Lake

Own `brightwickcore/lake.blood`, `web/star-lake.js`, `tests/star-lake.mjs`. Use area `lake`, actions `fish`, `catch` and `sit`. Reuse `web/bench.js` and the group photo pattern in `web/playground.js`.

1. Follow the east trail onto a walkable shore with a lantern dock and a reed bank.
2. Give each bank one common, uncommon and rare lake-only species. Reuse casting, lures, tension and shoal bonuses. Both players can fish independently and see each other's casts and landings.
3. Keep a separate six-species lake journal with best weights. Each accepted catch adds one fish to the shared bag and updates the lake record together.
4. Choose one of four chairs beneath glowing string lights. Seat the rest of the family alongside the leader for a cuddle.
5. Frame seated or standing portraits over the lake. Restore everyone's prior positions and controls on exit.

The leader casts. Rotate the other three through spotting ripples, holding the net and celebrating. With two anglers, the two remaining helpers spot and net, then everyone celebrates.

**RED then GREEN.** Prove lake fishing initially lacks its own catalog. Exercise both banks, all six catches, simultaneous landings, old pond saves, unaffected pond stars, all four seats and photo exit.

Commit `feat: fish and take family portraits at Star Lake`.

```sh
sed 's/{{worker}}/star-lake/g' prompts/family-adventures.md | codex exec --model gpt-6.3-astra --effort medium --no-subagents -
```

### family-bedtime · Family bedtime

Own `brightwickcore/bedroom.blood`, `web/family-bedtime.js`, `tests/family-bedtime.mjs`. Use area `bedroom` and action `bedtime`. Follow the pose math in `web/camp-sleep.js` without changing its tent constants.

1. Walk upstairs from the cottage and return down the same stairs.
2. Explore a furnished room with warm lamps and one large bed.
3. Interact at the bed to gather everyone. Kevin dims the lamp and Helen lifts the quilt.
4. Harry snuggles in and Filippe settles beside him. Keep four faces visible under one quilt. The entire scene lasts 10,000 ms.
5. Wake together in the bedroom. Allow replay or the trip downstairs. Preserve both clocks and the separate 15-second tent routine.

**RED then GREEN.** Show the missing shared bed. Test 9,999 and 10,000 ms, late join, cancellation, one completion, repeat visits and reduced motion for all leaders.

Commit `feat: tuck the family into one upstairs bed`.

```sh
sed 's/{{worker}}/family-bedtime/g' prompts/family-adventures.md | codex exec --model gpt-6.3-astra --effort medium --no-subagents -
```

## Prior art

Reviewed on 2026-12-30. Use Brightwick's mesh, casting and activity code throughout. These examples informed the checks. No third-party code or assets are included.

| Repository | Stars | Language | Last push | License | Useful idea | Avoid |
|---|---:|---|---|---|---|---|
| [songkeys/little-flock](https://github.com/songkeys/little-flock/blob/main/src/world/Regions.tsx#L16) | 16 | TypeScript | 2026-09-08 | MIT | Keep scenery clear of walking paths in `Regions.tsx:16` | Adding a second renderer |
| [Asteri-eth/harvest-hollow](https://github.com/Asteri-eth/harvest-hollow/blob/main/app/game/scene.ts#L152) | 3 | TypeScript | 2026-09-06 | None identified | Separate scenery rebuilds from moving animals in `scene.ts:152` | Copying code or models |
| [Brage1025/DnD-Fishing-Minigame-Simulator](https://github.com/Brage1025/DnD-Fishing-Minigame-Simulator/blob/main/fishing-game.js#L454) | 2 | JavaScript | 2026-09-07 | None identified | Initialize each fishing session separately in `fishing-game.js:454` | Copying rules or replacing the rod with dice |

## Worker prompt

| Section | Decision |
|---|---|
| Target | Five independent Astra Medium tasks. The main risk is two clients disagreeing about a scene or reward. Start with actual room and save code, replay timed inputs and use independent browser sessions as the outside check. |
| Success Criteria | Each card's done-check and the shared integration gates below. |
| External Context | The card's owned files and named references, [game contract](../docs/contract.md), [beginner guide](../README.md) and [lessons](../tasks/lessons.md). |
| Optimized Prompt | [One compiled template](../prompts/family-adventures.md). Each launch line substitutes only the worker ID. |
| Adapter Notes | Use the specified Astra model and medium effort. CLI flags checked locally. Five isolated workers ran with this override. |
| Eval Set | Four leaders, solo, paired, one player absent, different rooms, late join, simultaneous rewards, reload, stale client and reduced motion. |
| Optimization Log | Narrowed eight ideas to five playable stories. Isolated worktrees and shared host checks replace duplicate integration work. No model comparison run. |
| Residual Risks | Independent card passes cannot establish merged save compatibility, real phone performance or behavior under network delay. |

## Verification and delivery

- [x] **Planning evidence.** At the starting revision, individual Node checks for fishing, camp sleep, camping, bench, peer motion and multiplayer exited 0. Blood 0.0.25 is installed alongside the default 0.0.26. Use 0.0.25 with Node 22 and wasm-ld-19. Preserve the pre-existing untracked attachment directory and tree photo.
- [x] **Parallel preview evidence.** Ports 4411–4415 served the baseline simultaneously. Loopback and tailnet returned each tree's HTML and Wasm. Wrong codes were rejected. Five distinct flower counts survived independent Kevin-to-Helen reads. Interactive mode accepted ten role logins and exited 0 on interrupt. See [the invocation check](../docs/postmortem/2026-12-30-preview-check.md).
- [x] **Automation.** The lead adds focused checks to the test script, inspects each diff and reruns each card. After each integration run `blood check`, `blood test --release`, `pnpm build`, `pnpm test` and the Node suites for multiplayer, peer motion, public village, village relay and multiplayer browser. Each must exit 0. Preserve takeover protection and the separation between local and shared saves.
- [x] **Chrome.** Use the Playwright skill and disposable saves. For each card exercise every leader, tap and keyboard controls, portrait 320 × 568, landscape 568 × 320, desktop and reduced motion. Check unobstructed faces, no clipping, correct handoffs, safe paths and no console or WebGL errors. Test two devices, reconnects, takeover, simultaneous catches, the same rock, different floors, leaving mid-scene and returning after a server restart. Record physical-phone gaps separately.
- [x] **Release.** Update the beginner guide, smoke checks, contract and changelog with the integrated behavior. Refresh the tracked Wasm and fingerprint together. Verify the deployment dry run and branch SHA. Test the new protocol on a disposable host. The production relay accepts only approved origins. Keep that restriction. Back up and upgrade the persistent village host with old-client compatibility before publishing the client. Verify both private roles through the relay and the tagged minor release on both Brightwick sites. Keep all five worktrees until comparison is complete. Remove only clean, integrated trees after review.
- [x] **Rollback.** Before shared-state rollout, back up the private village outside Git. On regression stop writes, retain the current save, restore matching host, web build and Wasm pair, and use a compatible snapshot only if needed. Verify both role logins and progress before reopening. Never discard newer player data silently.

## Integration record

- Native rooms · c39238c. The runtime rejected room 6 before the change. All 156 native tests, the build, the full Node suite, adventure room checks, the four multiplayer and relay suites and four Chrome sessions passed on Blood 0.0.25. Destinations remain inactive until their cards land.

- Shared play · 7df93e1. The initial host rejected new rooms. Eleven protocol tests passed with fixture cards, including two simultaneous rewards, a lost response, a restart and last-player exit. The native, web, relay and four-session Chrome suites passed after integration.

- Activity hooks · 6f3ae3e. Missing-module and clock-hold checks failed first. Routing, save, fishing, clock, invitation and movement tests passed. Full gates and four Chrome sessions passed. Card-specific hooks are inactive.

- Compatibility · 4231552. The legacy checkpoint reproduced HTTP 400 and now returns 200. Modern clients identify themselves at login. The merged foundation passed all 156 native tests, build and test scripts, 13 protocol checks, four Chrome contexts with zero page errors, the relay suites and Vercel dry run. Each card starts from this same tested revision.

- [x] Bedroom · f319528. The missing bedroom failed first. The new suite and all integration gates passed, including four browser contexts, 156 native tests and the deploy dry run. Chrome verified entry and return as all four leaders, joining and leaving, a 10-second wake and one completion. A follow-up will cover the shoes visible through the quilt.

- Five writers started from 6d86e03. The lead rebuilt every worktree and reran the room, activity and card tests. All exited 0. The preview runner proved separate saves and code rejection. All fifteen PC, Wi-Fi and Tailscale URLs returned matching HTML, Wasm and card JavaScript. The solo playtest links were posted to the configured channel.

- [x] Swim · 09fbcd8. The slider test failed against the inactive card. Room, action and swim checks now pass, as do all integration gates and the deploy dry run. Chrome checked the dry deck, mid-lesson, the final photo controls and saved completion, and a second player joining then staying after the first left.

- [x] Daytime · 9dd8959 and 9e8f233. The inactive chooser failed first. Chrome showed daytime props for all four leaders with no page or WebGL errors. A moved-passer regression test now passes. The host validates the walker and range and refreshes the shared ball origin. Full gates and the dry run passed.

- [x] Mine · d96d97e and 8b18faf. A missing strike and an obscured leader failed separately. Four leaders passed in Chrome. Simultaneous strikes followed by a peer finishing the same seam yielded a single copper. Tests cover all three floors, separate walkers and new trips. Full gates and the deploy dry run passed.

- [x] Lake · c888ac6, c34b9e0, 6c848ab and 46ade8d. Initial catalog, acknowledgment and first-frame tests failed as intended. Four leaders passed the bank and seating matrices. The two-client check landed 433 g and 530 g fish on opposite banks and added exactly two fish. The new Chrome regression for simultaneous casts and mining, full gates and deploy dry run passed.

- [x] Expedition join · 8e517a5. Reproduced the late join against an ended trip. A matching trip now reserves a place before moving the second player. All 14 protocol checks and full gates passed. A private backup was byte-compared before rollout.

- [x] Bedroom coverage · d60f241. The mesh test first caught an exposed arm. Chrome now shows all four faces above the quilt and both parents covered. See the [playtest record](../docs/postmortem/2026-12-30-family-playtests.md).

## Release checks for 2.3.0

All five integrations passed the native, build, Node, multiplayer, motion, public village, relay, four-context Chrome and Vercel dry-run checks. The combined build passed 156 native tests and 14 protocol tests. Both browser suites passed on that build, including paired lake casts and the same-stage mine race.

The four-leader Chrome runs used desktop, touch portrait at 320 × 568, touch landscape at 568 × 320 and reduced motion across the matrix. The checks used reachable saved positions, keyboard and touch entry, and parent returns. Timed scenes, paired casting, seating and mining were also exercised on disposable hosts. Reconnect, different floors, stale actions and restart used protocol fixtures. Physical phones, carrier routing and adverse network delay were not exercised.

The release adds a beginner guide, smoke checks, the expanded simulation contract, a versioned changelog and a matched Wasm pair. A private pre-upgrade save matched the original byte for byte. Host revision `5207617` has the same game tree as `7ac7c97`. Its multiplayer branch preview reached Ready. With no active connections, the host was upgraded first. Both roles signed in and synced through the public relay with legacy and adventure clients. Invalid origins and unauthenticated requests stayed blocked. The private village file still matched the backup after all four checks.

The release target is `v2.3.0` on main. The final publication check is `node scripts/verify-live.mjs v2.3.0` against Vercel and Bloodstack. It compares every tracked web file, the Wasm and the social card against the tag. The solo comparison servers can continue from separate copies after the reviewed worktrees are removed.

- [x] Published `v2.3.0` at `552fb85`. Both public sites matched all 83 release files. The [solo playtest guide](../docs/user/family-adventures-testing.md) covers the five separate saves. The host returned HTTP 200 for ports 4411–4415 and matched HTML, Wasm and activity scripts on all three networks. The channel received the five individual tests and the combined build. Keep private network addresses out of the public guide.
