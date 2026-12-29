# Village save compatibility

Keep compatible additions outside gameplay until a feature understands them. The older reader can update a known value without erasing a new feature, extra bag count, friend, goal, permanent record or decoration detail. Preserve fixed slot order. A removed or replaced piece must stay removed. Protect unsupported versions and layouts, stale tabs and the explicit new-game boundary.

- [x] Round trip a save with extensions through a smaller set of feature readers. Reopen it with a future reader. Prove normal edits, undo, stale storage and restart isolation.
- [x] Distinguish a newer format from blocked storage, disable destructive restart and leave the unsupported bytes intact.
- [x] Run a real two-load browser check, the save and full suites. Check the release against the source and document the rules for later features.

Compatibility covers additive object keys, new progress IDs and longer slot arrays. Incompatible item types, ID changes or array semantics must advance the owning feature's version. No remote storage is introduced. Restore the previous commit to roll back reader code, preserving the browser's key.

An older writer initially lost the added sledding score in Node and the mailbox in Chrome. After the wire-format change, the save test and full suite passed. Chrome kept the extra activity, quest album and acorns through switching walkers and two reloads at all five sizes. A later greenhouse version stayed byte-for-byte unchanged across reset and reload. Restart, quota and stale-tab tests passed.
