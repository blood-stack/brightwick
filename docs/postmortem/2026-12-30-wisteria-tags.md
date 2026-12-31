# Release history check

The v3.0.0 production deployment reported Ready. Running the additional Python version command tests after tagging gave three passes and one failure in test_history. The local tag list includes v2.6.1, while the main changelog goes from v2.6.0 to v2.7.0. Check the tag’s origin and ancestry before deciding what belongs in public history. Keep the published tag intact.

The incident lookup returned unrelated container tag advice. Git confirmed that d60b88d is the remote v2.6.1 tag and that the next commit, 89357ab, promoted the same update to v2.7.0. The [release plan](../../plans/brightwick-2.7.0-release.md) explicitly keeps the internal tag and shows the swim update once. The old test treated every tag as public.

The history check now requires v2.7.0, rejects a duplicate v2.6.1 and still compares every public tag in order. All four Python checks and the JavaScript What’s New and preview tests pass. No game or published tag changed. Include the version command checks when validating future release histories.

During delivery another session edited an unrelated report. A local clone for a clean rebase failed to hard-link across filesystems. Use ordinary file copies for that clone. Verify its rebased commit matches the original and preserve the unrelated edits.

The copy-only clone rebased to the identical commit. Its history test passed. Its live CLI check exited 3 because a different update was already being served by the shared checkout. Use the history, news and preview tests in the isolated checkout and verify the published version against the tag. All four tests had already passed together on the matching local service.

The release history, watcher and recovery checks passed in the copy. Production reached Ready for d88e8e7 with no changes to the tagged game. The immutable deployment login page is unsuitable as a public test link. Use the verified public game address.
