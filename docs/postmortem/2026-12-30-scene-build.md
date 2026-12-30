# Brightwick 2.5.1 build and playtest findings

The scene and movement pass exposed a compiler mismatch, camera problems and timing assumptions in the checks. The pinned build and local game checks now pass. Use the release checks below when switching the shared host.

## Build and local preview

The clean bedtime and swimming builds exited 3 before rendering. The default Blood 0.0.26 requested math v0.0.26 but package.lock pins v0.0.25. The memory search for “Blood math ref mismatch” returned unrelated UI input guidance. The December 29 dance build report documents the same compiler mismatch. Retry the clean builds with the installed 0.0.25 toolchain first on PATH and leave the system default and lock intact.

The three focused builds passed with the installed Blood 0.0.25. The woodland integration passed pnpm test using the same compiler. This is a verified per-checkout workaround, already documented in the README.

The temporary preview on port 3020 answered the tailnet probe and its launcher subsequently exited with signal 143. This repeats the detached preview symptom in the earlier swim and trail report. The memory search for “Brightwick local preview exited with 143” gave no project-specific remedy. Use the already managed preview on port 3002 after checking the served bytes.

The managed preview matched the checkout’s HTML and Wasm on PC, Wi-Fi and Tailscale. A one-off diagnostic read the next pair’s fixture before its first save, so it had no acknowledgement array. The browser regression instead waits for the host response and checks the actual scene ID and participants. Both normal and delayed bedroom checks passed.

## Cameras and the shared preview

In the first gameplay check, restoring a lake checkpoint showed the forest packing tip over the fishing seats. The expedition initializes in the forest before restoring the lake and its 4.2 second tip survives the transition. The forest gate previews also showed an edge-on arch and cropped the top of the mine. The search for “Brightwick trail note wrong room lake guide camera clipping” gave no applicable prior guidance. Limit the transient tip to its own room and check the camera with both destinations in Chrome.

The Chrome cheer check changed the caption and the adults’ poses, but Harry still faced the deck, hiding his grin. The shorter line also moved the pool during the action. Compare the same view with a visible reaction and stable framing. The earlier photo visibility case concerns toolbars and does not directly cover this response.

The first wake pose edit also called the local step helper from the outer view, raising a ReferenceError at family-bedtime.js line 138. The search for “Brightwick family-bedtime step is not defined” did not identify a project-specific remedy. Keep the eased pose calculation inside stage, where the timing helper lives. Check all four leaders.

The pre-release host check found the Kevin page on port 4317 still differed from the new 2.5.1 HTML. Check which service owns the listener and verify the previous bytes before updating its static files. The “Brightwick 4317 Kevin differs from release host copy” lookup found no relevant deployment procedure.

The running service reads files from the separate multiplayer checkout. Both role pages exactly matched its 2.5.0 HTML. No host rules or save format changed. Fast-forward that checkout and install the verified release module before checking the listener against 2.5.1. The preflight difference is expected until that step.

Restricting the tip to the forest cleared it on lake restore. Chrome showed both gate posts and the arch crowns. The family wake calculation now uses the local timing helper, the characters lower their arms after stretching and the early cheer turns Harry toward the camera. Desktop and both 320 pixel layouts kept the pool steady. All four leaders passed the scene tests and Chrome hike. The managed preview and pinned compiler are verified workarounds. The original launcher exit is unexplained.

## Browser timing and movement

The final disposable pair passed both bedtime variants and the shared swim but timed out in the separate fishing check at tests/adventures-browser.mjs line 134. Both players’ cast responses did not satisfy the simultaneous observation within 30 seconds. Inspect the casting timeline and frame cost before rerunning. Preserve the two-bank assertion.

The “Brightwick paired fishing cast waitForResponse timeout line 134” search yielded a CLI startup issue, a pinentry hang and a TypeScript guard. Those cases do not apply. The disposable clients have to see both lines waiting before either fish bites. Test simultaneous casting with controlled browser clocks while leaving the network and game rules intact.

The 2.4.0 preview reached the paddle, front crawl and ending. The verification script then looked for the newer swim-end container when tapping Photo. Inspect the original markup and use the accessible button in the temporary check. No change to that running preview.

The “Brightwick old photo swim-end selector timed out” search returned unrelated history, pointer and storage cases. The original lesson still presents the accessible Photo button. Match that button directly and leave the old preview intact.

The speed branch reached the wrong speaking partner in tests/runtime.mjs. The previous 20-tick approach now runs past Helen and selects Harry. A forest ice test also assumes a 126-tick approach at the original Shift speed. Preserve the target and collision assertions, move by measured position or distance, and test movement speeds independently. The player chose 5.2 units per second walking and 10.4 with Shift.

The speed lookup “Brightwick speed fixed ticks approach wrong speaker ice” returned networking and chart normalization guidance. Neither applies. The approach fixtures now stop by position. The first combined run passed native/Wasm parity but the renderer test failed at tests/renderer.mjs line 106, previous > .48. Check all fixed-duration movement fixtures before retrying the suite. Preserve their original visibility and collision thresholds.

The lake diagnostic recorded the first screen seeing two waiting lines at 5689 ms. At 6282 ms the second already saw its own bite. Both casts were accepted with the right leaders and banks. Keep test animation time at the first waiting frame while allowing real polls to continue until both clients observe the same state.

The 2.4.0 mobile check reached Photo by accessible name. Harry also took the 2.5.0 trail through the lake and mine and returned home on Tailscale.

The “Brightwick renderer previous .48 opacity fixed ticks speed” search found unrelated networking and process supervision guidance. Tests measured 35 pickups along the old route and only 27 walking or 28 running after the change. More ground passed between samples than the pickup spacing allowed. The old native dry-plaza check walked into fresh snow under the new speed. The rest of the suite also reported unreachable destinations at tests/village.mjs line 274. Compare actual paths and stopping behavior with each leader.

The “Brightwick 56 village routes faster movement blocked crossings” search returned unrelated server and deployment guidance. At full speed three ticks travel 0.52 m, enough to jump across the 0.46 m arrival circle. The village check now samples individual ticks near each target. The browser driver tapers stick input near the destination. All 56 village routes passed with the same thresholds. All 158 native tests passed after updating the snow collection path. The next suite stopped in tests/decorating.mjs at the 0.04 m target. Check whether the walker oscillates even with one full-speed tick, and keep the narrow target intact.

The “Brightwick decorating walkTo .04 movement overshoot” search returned unrelated GTK and i3 cases. This check reads deploy/brightwick.wasm, so a local build alone still exercises the previous speed in that test. After the refresh, one full walk tick spans 0.0867 m, enough to overshoot the entire 0.08 m target. Brake at the target with analog input and retain the original tolerance and step limit.

## Verification

The corrected fishing test kept the rods in their first waiting pose while network polls continued. Both browsers observed the correct banks and leaders without lengthening timeouts. The unchanged four-context sign-in and takeover check also passed. This check covers simultaneous lines. The separate fishing tests cover a bite and landing.

The snowball now samples the ground along its step. Walking and Shift each picked up 35 patches and reached a 0.495 m radius, matching the original walking route. Target-based movement preserved the greeting, ice and kitchen assertions. The decorating driver uses a partial final step. After refreshing the release pair, all 158 native tests, all 49 game checks, the 30,000-tick parity comparison and all four full Chrome hikes passed. Keep the updated module and fingerprint in the same release.

## Interrupted final browser checks

Two command sessions ended with signal 143. Five paired gameplay messages were present, but there was no successful exit status or keyboard log. The memory search for “browser test terminated 143 signal session logs” covers observing command completion. It does not establish the origin of this signal. Recheck the keyboard and paired flows serially and record each exit code before treating either as verified.

The separate keyboard probe recorded both movement modes and reached z = −3.49 at night. Reading the main action label returned an empty string where the probe expected Forest. Check the visible camp control and actual key handler before changing game behavior.

While retiring a temporary checkout, Git rejected a reverse patch with “does not match index” immediately after reversing the worker's unstaged delta. The baseline patch matched the index byte for byte and Git reported no unstaged content difference. The memory result for malformed hand-written hunks does not apply to this Git-generated patch. Refresh index metadata and recheck the baseline before removing only clean, merged worker checkouts.

The engine rejected the probe's starting point (3.5, 2.5) and kept the default (0, 3), outside the entrance lane. The browser wrapper memory result was unrelated. At (3.5, 1.25), the probe verified the starting coordinates, both speed modes, Shift release, Forest at night, packing and return home. The keyboard and five paired checks each exited zero. The original interruption had no game error. Refreshing index metadata also let the two saved, verified patches reverse cleanly. Both temporary checkouts were clean before removal.
