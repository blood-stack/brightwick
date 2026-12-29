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
