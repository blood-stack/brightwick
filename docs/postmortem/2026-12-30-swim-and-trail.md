# The swimmers walked and the forest had no path

Feedback on the separate swim and mine previews identified two gaps in the previous review. The swim used a walking stride on upright characters above static water. Camp was accessible from the menu, but no village trail led there. Previous tests started at saved interaction points, checked the family positions and verified that the destinations opened. Those checks could pass in both cases.

The incident search for swim and pool physics returned unrelated pacing and agent-routing guidance. The next checks need to sample actual joint and water motion, then walk from a fresh village to the forest. Keep both the separate previews and the integrated build under test.

The first trail pass put a fir across the direct walk from Starlight Ridge. The room test stopped at (4.079, -5). Moving the two trees south kept the westward route open. All four leaders reached the mine and came home in the Wasm test. The first version stayed on the separate forest preview during review.

A 10 ms motion probe caught an abrupt turn as the resting swimmers started their lap at 6.48 seconds. A zero velocity has no reliable heading. Check continuity at push-off, the stroke change and the return to the camera.

Swim now uses the tangent of each lap, independent arm and leg rotations and a fixed shoulder pivot. Blending the arm angles across transitions kept the paws from flipping. The new wardrobe, stroke and original lesson tests passed. All four leaders passed the 10 ms probe.

Chrome showed the trail sign outside the phone view and a fir covering part of the mine arch. Recheck the path from the plaza and the final approach after clearing these sight lines.

The held photo at 850 × 540 put the Copy button over the edge of Kevin’s head. The scene reserved space for the swim caption but assumed a clear screen in camera mode. The photo needs room for both toolbars. Two early screenshot reads raced Chrome writing files. Wait for the capture process to finish before review. The forest paver helper also needed the unsigned loop index type in both call sites.

A detached preview copy failed to build with “brightwick: is not a directory inside the checkout”. The running 4411 copy stayed intact. Check the copy’s directory layout and launch environment. The first cobble path also exceeded the yard budget by 136 triangles. Thinning overlapping paver rows brought the fully stocked village back under the ceiling. The forest landmark has to remain over seven units high at the documented spot, so only the lower branches should narrow.

The search for “Brightwick photo toolbar occlusion Copy face” returned unrelated app guidance. Reading the complete JSON avoided a broken pipe from a truncated diagnostic. The photo regression failed on desktop before allowing room for both toolbars and passed at all three screen sizes after the adjustment.

The detached preview lacked the workspace's CLI member. The incident search for “blood not a directory inside the checkout detached preview” returned no matching remedy. Copying the existing CLI package before compiling restored the build. Chrome finished the independent 4411 lesson with only swim enabled, loaded the fluid and showed the entire family between the photo controls. A truncated curl preview check closed its pipe early and the CLI wrapper lacked the visibility flag. Complete HTTP reads and the standard GitHub CLI confirmed the response and public repository.

A separate co-op check found that an invited player who joined bedtime from the stairs lost Replay after the initiator left. The client left and started over, so ordinary proximity checks rejected the guest. The search for “Brightwick multiplayer replay invited player proximity” returned unrelated playback reports. Both new host tests failed before the fix. Chrome also timed out waiting for Harry to say goodnight on the second run.

The host now restarts a completed scene only for its last participant in the same room. It preserves their place and the original leader, replaces the scene ID and rejects stale departures. Ordinary starts still check distance. Two Chrome players replayed bedtime in both exit orders and a guest replayed the swim from the doorway. No real player credentials were used.

The separate 4412 rebuild stopped before publishing because the staging copy omitted the tracked social card. Preparation copies it even for local web builds. Include just that card when staging. The existing preview stayed online.

The social card lookup found no matching remedy. Staging the tracked image with the game files restored the build. The revised trail starts right of the cottage and keeps an arrow in the portrait view. Blue star signs lead east to the lake. Trimming the landmark’s east boughs kept the tree tall and exposed the mine arch. The complete yard now renders 99,772 triangles against a 99,796 limit.

Run `node scripts/camping-chrome.cjs http://127.0.0.1:4412/ --trail --leader=0` with Chrome and playwright-core to reproduce the walk. The old right approach had no action. After the change Kevin walked to the fishing bank, the mine and home on 4412. Helen took the same route by touch in the integrated build. Run `node tests/adventures-browser.mjs` for the paired guest checks. Actual phone hardware, carrier latency and a signed-in production session remain outside the automated checks.

At rollout the host check tried the default loopback address for the game on port 4317 and received ECONNREFUSED. The batch wrapper reported the later Git push result, masking that failed check. The host was active and its PID owned two listeners. The browser route was bound to the tailnet, while the POST-only relay listened on loopback port 4318. A “Brightwick service 4317 connection refused” incident search returned no matching case. Verify both configured addresses and both public prompts separately.

The configured browser listener served the current game, both relay routes challenged anonymous requests and both public role pages matched the tagged HTML. The host verification script now probes the two listeners separately and exits on a mismatch. All 87 files matched both live sites. Three simultaneous Chrome checks went more than a minute without showing their first result, even though direct HTTPS probes were responsive. Check browser startup independently before attributing this to the release.

The trail script reused its ten-second interaction budget for loading a cold public page. Chrome timed out before walking. The same query returned the correct HTML directly. The explicit Chrome channel was already in use, so the old sandbox finding does not apply. Separate the page navigation budget from the interaction budget and check the released client again.

The role and paired checks also ran out of their 30-second page budgets during the same batch. The two independent public POSTs returned 401 without credentials, as expected. Repeat the browser checks sequentially so they do not compete at startup.

Sequential Chrome showed both live login prompts and finished the public trail on a phone-sized screen. The paired production client replayed bedtime in both orders. A swim assertion read the disposable save immediately after the local caption changed, before the next 90 ms exchange. The log shows the second “Choose Done” at 18:51:16.647 UTC and immediate page close at 16.656. The test needs to observe the host’s completion response before checking the file.

The search for “Brightwick swim completion caption before save test” found no applicable case. Both timed checks now wait for an exchange confirming completion before independently reading the disposable save. The public client passed the complete forest walk, guest replay of bedtime in both orders, and the swim from paddle to finish and replay. Both production login forms correctly requested the private code. The paired checks routed all game writes to temporary storage.

During the 2.5.0 guide check, the public Chrome client walked the trail and saved the first bedtime. The second bedtime timed out after 90 seconds waiting for “Sweet dreams” following Kevin’s tap on **Join bedtime**.

The lookup for “Brightwick bedtime Sweet dreams replay join clock timeout” found a weather clock report and an unrelated pinentry repair. Neither covers the temporary host clock or the second join. The playtest advances that clock immediately after clicking the invitation, before checking that the host accepted the invitation.

Delaying Kevin’s next update after **Done** reproduced a stale invitation. Helen started a replay with a new scene ID while Kevin still saw **Join bedtime** for the previous round. The disposable host rejected the old ID. Once Kevin received the new invitation, a second tap succeeded. A separate run waited for the new ID on Kevin’s screen before tapping. The first tap then worked, both players replayed bedtime and the shared swim passed.

The original 2.5.0 guide recorded the second tap as a workaround. The 2.5.0 client could still show the old button. The fix needed to retire completed invitations while preserving mid-scene joins.

The gameplay follow-up targets that stale invitation. The memory search for “Brightwick replay old scene invitation second tap” returned unrelated replay and UI cases. The two-player recording above directly isolates the stale ID. Test the visible button before and after a held update, preserving legitimate mid-scene joins, and keep the host’s rejection of outdated IDs.

In 2.5.1 the client checks elapsed time when showing an invitation and again when accepting one. Bedtime expires at ten seconds and swimming at fifteen. Seats stay open. The host still verifies the scene ID. Run `node tests/adventures-browser.mjs` with Chrome and Playwright available. Both exit orders passed in disposable villages. On the first run, the test held the first poll after Done and the old button stayed hidden. The first tap after the response joined the new ID with both participants. The same test passed with normal timing. The [playtest guide](../user/brightwick-2.5.0-testing.md) now checks that behavior.

The final local Chrome run passed the normal pair, then exceeded 30 seconds waiting for Kevin’s join response in the delayed test at tests/adventures-browser.mjs line 93. An earlier run passed both. Pause release and inspect the held poll, current scene and attempted join before changing the test or retrying.

The “Brightwick waitForResponse join timeout delayed bedtime poll” search returned adapter error handling, media SDK and VM login guidance. Those cases do not cover the game’s own eight-second request deadline. The test holds Kevin’s unrelated idle fetch while Playwright waits for Helen’s replay and caption. Check whether that hold can stop the connection before a join can be sent.

Holding the idle request after Done reproduced a failed POST with net::ERR_ABORTED and the Connection lost dialog. No join could follow. The revised test serves the real leave reply to Kevin’s idle polls while Helen starts the next scene. It checks that an actual stale reply still contains the finished ID, checks the invitation is hidden, then restores normal replies. This exercises stale state independently of the eight-second network deadline. Leave the production timeout unchanged.

The revised Google Chrome check passed with ordinary updates and with repeated stale replies. It observed the completed ID without a visible join button, accepted the first new invitation with participants in the expected order, and allowed the other player to replay in turn. A genuine disconnect still requires the existing reconnection flow.
