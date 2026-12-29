# Multiplayer preview verification

The native comparison in tests/runtime.mjs stopped on the default Blood 0.0.26 toolchain. The unchanged v2.1.0 package.lock pins math 0.0.25. The installed memory query for “brightwick math toolchain edge” reported a missing reference. The December 29 dance toolchain report and README identify a matching compiler. Verify with a process-local PATH and keep the release pins intact.

The first Chrome sample saw Helen's original coordinate on Kevin's screen after walking. Check network replies and wait for observed propagation before drawing a conclusion.

The suite passed with PATH=$HOME/.blood/toolchains/v0.0.25:$PATH pnpm test. The tracked search returned unrelated results. The remote coordinate converged before the assertion. Wait for the observed pose in both directions.

The two-way path test reproduced “Reload to save” after a peer edit. The browser storage guard compares its last local write with getItem. Receiving a remote revision changed getItem underneath that guard. Keep the local snapshot stable and track server changes independently.

The “brightwick stale tab Reload to save” lookup returned unrelated browser findings. Separating the local snapshot removed the warning but the return to Paint timed out. The test save still contained Erase. Returning to the original local value bypassed setItem through the local no-change check. Network checkpoints need to compare against the acknowledged server revision only.

Network checkpoints now compare against the server revision directly. The four-context Chrome test observed Erase on Helen's side, Paint back on Kevin's, and successful takeover for each walker. The server tests also passed. Reload open preview tabs to activate the new client. Simultaneous edits to one activity can still conflict.
