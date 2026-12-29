# The Snow Ball

A snowball misreads its invitation. Any walker can help four friends prepare a dance in any order. Keep the invitation optional, recognize past play and leave every supply untouched.

- [x] Verify a failing story test before adding the module.
- [x] Track completed favors and skippable scenes in the village save.
- [x] Run the focused and existing suites, then hand staging and Chrome checks to the host.

## Contract

Register the module as story. Call update(data) after feature restoration and on each save. restore(raw) returns fresh done and seen ID arrays. Done preserves observed order, with cast order breaking ties for older saves. No saved text or new inventory. Only a harvested flower counts for Helen. Either a placed stone or furniture counts for Kevin, even after removal once credited.

Use favor(data,actorId) for an unfinished request with feature, label and text, or null. Pass 'decorating' as the third argument for Kevin indoors. next(data,feature) prefers a matching unread scene. scene(data,id) replays any unlocked one. Both return null or an id, numeric speaker, feature and text. Intro and party use speaker -1. Call mark(data,id) for read or skip, then save. ready(data) enables the party without reading anything.

The host handles quest routing, dancing, photos and persistence. Check a blank village and a completed save in Chrome at integration. Removing the module and host hooks leaves the other feature saves intact.

## Review

The first test exited 1 on the missing story module. The next run exposed an absent best map on fresh kitchen saves. Treating that map as empty keeps the first visit playable.

Both node tests/snow-ball.mjs and pnpm test exited 0. The focused checks covered every walker, four completion orders, replay, skipped scenes, legacy inventory and awards, malformed IDs, removed paths and wardrobe changes. The host still needs to wire in the module and check the party framing.

## Favor guide

- [x] Check real harvest, catch, cooking, furnishing and paving actions for every walker. Validate turnips, starter supplies, previews, corrupt entries, undo and consumption.
- [x] Add recommendFavor(data, preferredActorId) without storing a selection. Prefer an unfinished friend, otherwise follow cast order.
- [x] Recheck the story with the courtyard tree migration and Aurora pair harvest. Retain the original version 1 save contract.

The guide returns actorId, feature, label and text, or null when all four favors are done. The free Frostbell and snowberry starters keep the garden and stove available with an empty bag. The guide never spends supplies or changes the save.

The new test exited 1 on missing recommendFavor, then passed alongside pnpm test. The same story test passed with the village state, paving and achievement modules from dba5b66 and greenhouse from 675f82e loaded in memory. A ready pot alone earned nothing. Harvesting a turnip left Helen’s request open. Picking a Frostbell, Rose and neighboring Aurora still counted once. Every walker landed a fish, cooked a free meal, placed a chair and undid a path without losing credit. Invalid entries were ignored. Valid saved friend IDs remain authoritative after removal. The host owns guide presentation and Chrome checks.

## Winter compass

- [x] Test direction with real camera matrices, room routing, arrival and changing favor progress.
- [x] Reuse the existing quest button, tap preview and keyboard support. Keep explicit side quests available.
- [x] Verify focused tests and the full suite. Leave phone and Chrome walkthroughs to integration.

The original guide files matched preview/village. The guide now calls storyQuests(data,room,list) on refresh. It prefers the walking friend’s unfinished favor, then the remaining cast order. The house offers Kevin’s furniture option. Outside, the last invitation leads to the tree at (0, 7.4). Open Story to celebrate. Marking party returns to normal suggestions. Without a registered story save, all original quests stay available.

The existing button keeps N, focus, tap preview and side quest cycling. The dial shows four progress lights and a heart at arrival. Screen readers get an eight-way direction relative to the display. The camera projection accounts for screen aspect, tilt and rotation. Only the heart scales briefly, and only when motion is allowed. No additional art files or models.

The first compass test exited 1 on the absent module. Then node tests/story-compass.mjs, node tests/snow-ball.mjs and pnpm test exited 0. Compass checks covered 320×568 and 900×400 projections, four headings, diagonal tilt, the guide preview under reduced motion, side quest cycling, rooms and party arrival. Integration must register story, update it before guide refresh, include both focused tests and check the rendered button in Chrome.

## Walking hints

- [x] Test every room and arrival transition, including a different nearby action, preview, optional quests and the party.
- [x] Show a single warm cue on the walking control or corresponding menu item. Keep reduced motion steady.
- [x] Stage the verified changes for integrated checks before delivery.

The guide maps each current destination to one existing walking control. Matching F actions take priority over shortcuts. Outside furniture quests target the house door. Opening the menu transfers the rim to Paths, Decorate or Story. Preview and activity overlays suppress walking cues. Reduced motion keeps the rim still.

The new test exited 1 because the first edit cue was missing. The updated guide passed node tests/story-compass.mjs, node tests/snow-ball.mjs and pnpm test. The simulated walk includes all four favors, unrelated nearby prompts, exit transitions, the party action, ordinary quests and the outdoor furniture door. Check the rendered rim, reduced motion and the menu handoff in Chrome before delivery.

## Integrated story and playthrough

- [x] Connect the story to loading, each reward and the shared save. Give planting, watering, growing and picking distinct instructions. Prefer a useful local favor on entering a room.
- [x] Stage a skippable invitation and a four-friend finale with the real outfits and guest. Rotate the group camera around the middle. Test the roof line and short photo tray against the guest.
- [x] Check the walking compass and the full story at 1366×768, portrait, landscape, 320×568 and 568×320. Test reduced motion separately.

The native staging test first failed when the ensemble was missing. The geometry regression then caught the central roof and the phone test caught the guest crossing the photo tray. All three now pass. Chrome played paving, growing, cooking, decorating and fishing from a new save through the dance at the tree. Invitation, walking skip, indoor staging, four favors, photo download and restored position passed on all five layouts. With reduced motion the group holds a still pose.

## Next-step clarity in v1.8

- [x] Use the paving title for the first touch instruction and the existing close button for a highlighted Done when a new favor is earned.
- [x] Keep a selected kitchen quest on entering the cottage, prefer a flower over a spare vegetable and offer a replay after the finale or the last star.

The original narrow screen showed “Lay a path” without saying where to tap. A room reset replaced a selected supper with decorating. Both reproductions now pass, and a fresh 568 × 320 run earned four favors, reached the tree and danced.
