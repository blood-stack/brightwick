# Brightwick village expansion checks

This record tracks build and preview issues during the village expansion, along with the checks that establish recovery.

## Compiler selection

The baseline on December 28 stopped at dependency validation. Blood 0.0.26 expected a different math ref from the v0.0.25 entry in package.lock. Check exited 1, release tests 2 and build 3. The existing release fingerprint passed. No game sources or dependency pins had changed.

The postmortem search for “Blood package.lock math ref pin version mismatch” returned unrelated benchmark guidance. The README and the installed toolchains point to 0.0.25. Next, retry in a shell scoped to that version and keep the separate upgrade checkout intact.

Blood 0.0.25 passed all 84 release tests, the Wasm build, six Node checks and release fingerprint. Use the project compiler on PATH before running the preview or tests. Leave the global default and package.lock unchanged.

## Integration checks

A first patrol check passed 85 tests and refused one. The existing test read the old scalar pause timer after the implementation split the two human timers. Read Helen's timer at her stable index, keeping the route and pause assertions. The earlier version pin and this migration have different causes.

The search for “blood refused type_mismatch scalar array” found no Blood-specific remedy. The migrated Helen assertion and all 86 native tests passed. The new Wasm test passed with all four actors.

## Configuration delivery

A scoped dry run rejected the live .agents path. The sync list uses the tracked dot_agents path. Refreshing that path succeeded and both live instruction symlinks and the managed reference matched. The unrelated audit baseline already reported a stale gh-publish cost, instruction size overruns and 27 catalog differences.

A local delivery copy stopped at “Invalid cross-device link” between the repository and temporary storage. The original checkout contains unrelated work and must stay intact. Use an independent clean copy without hard links to rebase and push only the scoped commit.

The “git clone invalid cross-device link” lookup found local-git-index-same-filesystem-publish. This was a clone hard link rather than index replacement. A clean --no-hardlinks copy rebased, passed the scoped test and trigger gate and pushed 1b225d7b. The delivery checkout and GitHub matched without altering unrelated work.

## Browser checks

The default browser automation session showed the WebGL2 fallback on the first preview. Check with the project's dedicated GPU-enabled Google Chrome runner before diagnosing the game.

The WebGL2 lookup and the existing preview-webgl report distinguish a headless bridge from the dedicated browser runner. The latter confirmed hardware rendering on the GTX 1070. The initial command-owned baseline server later exited 143. Use dedicated terminal sessions for the feature ports and independently verify the three URLs again before each notification.

The initial paving state test passed, but the screenshot showed no cursor. The new Chrome assertion reproduced a null bounding box. The SVG retained its hidden attribute and the portrait dock also covered the active cell. The “SVG hidden preview element viewport clipping” lookup found no direct guidance. Toggle the attribute explicitly and frame the active grid away from the dock. The first frame after edits also briefly drew usually culled pines. Retain the full initial shadow transforms separately from normal frame culling.

## Timing and touch

The first cooking pass completed on desktop and portrait. On a short landscape layout the tap on the hot band left no saved meal. A test that only checks the meter would not have caught this. Inspect the initial screen, clipping, event timing and the saved result before accepting this build.

The timing lookup returned an unrelated video workflow. A screenshot showed the meter and button both visible. The selector-based wait could return late in the short target interval. A frame-based check followed by a genuine click or touch passed all three layouts without changing the recipe or success condition.

## Concurrent release

While the character model test was red, a second writer committed the shared integration and the new test on preview/village in 62c3441. Preserve that commit, attach the matching model implementation immediately and verify the complete tree before publishing a preview. Keep the requested final release checks independent.

The concurrent index lookup supports staging only the verified paths. The scoped commit restored coverage before publication. After the first fetch and rebase, the published tree matched the local one. Vercel reported Ready for 2bfb1d6. An anonymous fetch returned the normal 302 Vercel Authentication response. Use the authorized project CLI to check the preview and keep protection enabled.

The CLI authenticated and the Wasm bytes matched. The environment safety check rejected a force-removal command while tidying the disposable CLI directory. Keep the directory private, remove only the newly created temporary file with a plain single-path command and continue the asset comparisons.

CLI cleanup succeeded. The fetched preview HTML contains bytes after the expected 5,312-byte file. Compare the response suffix separately from the application to distinguish platform toolbar injection from a source mismatch.

The preview adds only the Vercel feedback script with its own deployment ID after the app HTML. Check the complete source prefix and permit only this identified preview tag. Production should serve the unchanged document.

## Fishing controls

The first end-to-end keyboard test cast successfully, hooked a fish, then failed the release assertion. The panel still reported reeling after Space was released. The game routes keydown to the current session, but its keyup handler only cleared movement keys. The fishing game already handles keyup. Route releases to the active fishing session and verify a full catch on keyboard and touch.

The release lookup covered a different terminal. Forwarding keyup allowed desktop to land a catch. Touch then failed on the separate long-press path. The pointer filter measured 600 ms from pointerdown, shorter than a reeling hold. Inspect the generated click after pointerup and make the same release survive a long press.

The touch lookup concerned a different X11 issue. A focused test reproduced the extra click 1,701 ms after pressing. Filter pointer clicks by input type and click count, preserving assistive activation. The same test passed. A separate test showed that tapping the illustrated pond did nothing despite the hint. The scene now shares the button's press and release handlers. Chrome passed casting, cancelling, hooking, easing, catching, recasting and reloading on desktop, portrait and landscape. The preview CLI verified Wasm and both wheel files against the pushed SHA. Production matched all 25 files without a toolbar.

## Open assets

Quaternius lists the Ultimate Food Pack under CC0. The published storage provider returned a quota page for individual OBJ assets and the license text. No response was treated as a model. Check alternative independently licensed assets, verify provenance and compare with the existing procedural meshes. The downloaded Poly Haven Wood Table 001 texture matched the published hash and byte count.

The kitchen now uses that verified 215,573-byte texture. Its SHA-256 is `460dd08d240f4a1f02982415048c3c5c200f385db212da18dc7e2df68bf4d0be`. Chrome verified that walking outdoors does not fetch it. Entering the house loaded the image locally and produced no WebGL errors at desktop, portrait and landscape sizes. The food models remain original until an alternative passes the same provenance and visual checks.

## Interior framing

At 390 × 844 the camera crops the stove and pantry. Opening the furniture panel also cuts off the back wall. At 1366 × 768 the chimney is missing its cap. The existing browser tests interact with a floor map, so they can pass even when a room is partly hidden. The incident search returned unrelated loopback advice. Check the projected room bounds at walking and editing scale, including the actual area left by the panel, before changing the camera.

The first Chrome reproducer projected the back corner at y = −41 CSS pixels. The initial zoom-aware fix still clipped a corner at an oblique angle. A native sweep through sixteen angles, four aspect ratios and every interior vertex reported a normalized extent of 1.00463 against the 0.99 limit. A 90° turn showed the steps extending 4.96 m along the new horizontal axis. The camera now takes the larger projected extent of steps and walls. The room fits even while a separate dock is open. All 16 angles passed for both rooms at four aspect ratios. Chrome checked the room bounds against each live viewport and dock.

## Growth during drawing

Chrome’s first combined run at 85fb676 passed walker changes, paving and the winter bouquet. The next WebGL error check returned 1282 (INVALID_OPERATION) after entering the house. The isolated kitchen test passed at the same size. The incident lookup concerned software WebGL startup, while this occurred during play on the GTX 1070. Check errors just before and after timed growth and make sure the scene, index buffer and revision describe one frame.

The focused greenhouse run reported an insufficient buffer in `glDrawElementsInstanced` on the first bloom. The activity callback updated the shared scene count after the engine had exposed a shorter index view for that frame. The host now runs activity timers before obtaining any Wasm views. A separate reproducer timed out at eleven seconds when the player closed the pot menu. Only the menu used to tick its plants. The host now advances watered plants outside that menu, checkpoints remaining time once per second and saves the ripe stage immediately.

The greenhouse runner passed the dry, growing, first bloom and off-menu growth checks on desktop and both touch sizes. The full desktop run also completed all five activities and the selector without a WebGL error. Reproduce with `node scripts/village-chrome.cjs http://127.0.0.1:3002 greenhouse` against a built preview, with Playwright Core and Chrome available.

## Rotated rug inlays

The new full-room view showed unexpected splits in only some rays of the woven star. The kitchen calls the same kind-9 plate as path stones. Its decoration angles were being decoded as paving pattern IDs. Check an inlay at a half turn and gate stone shapes on material 22.

The lookup found unrelated cache guidance. The first rotated inlay test reproduced a smaller corner radius before reaching the split shape. Material 22 now owns both pattern variants. The eight-angle test and both courtyard stone checks passed with the new guard.

## Overlapping compiler checks

Two checks started on the same checkout during boutique integration. Blood refused one with “source was superseded by a newer owner” and the other completed successfully. The memory lookup found no applicable game guidance. The release check stopped before tests or deployment. Run the complete sequence serially and confirm it finishes.

The serial run passed 110 of 110 release tests, refreshed the module, passed Node and verified Vercel inputs. Run one compiler command at a time in each checkout.

## Small fitting room

At 320 × 568 the new Chrome fitting check found 5 pixels of vertical overflow. Snowdrop Tailors wrapped onto a second line. The same outfit name appeared three times. The memory lookup gave no applicable guidance. Keep the action targets at least 44 pixels, remove the repeated text and check all twelve fittings at the two smallest sizes.

A narrower heading and compact gaps keep the title on one line. The mirror identifies the walker, and the selected button names the garment. The Chrome test passed all twelve looks with no overflow at 320 × 568, 568 × 320, 390 × 844, 844 × 390 and 1366 × 768. Both touch layouts kept full-sized controls.

## Preview lookup during branch publication

The first lookup of the new kitchen meshes (030e8c3) found no matching deployment in the latest Vercel results. The other matched preview passed. The memory search suggested checking deployment state against the exact commit. Verify the new SHA after the GitHub deployment arrives, before relying on it.

GitHub reported “Deployment rate limited — retry in 24 hours.” The integration works and the two preceding deployments match. The account had 100 deployments since 19:55 UTC, including other projects. [Vercel’s documented daily limit](https://vercel.com/docs/limits) explains the failure. Continue testing each pushed SHA on the three reachable local networks. Recheck GitHub statuses to find when the provider accepts the next deployment, and never advertise an earlier build as current.

## Harry’s greenhouse route

The 320 px Chrome greenhouse run as Harry stopped at (−2.45, 2.56) for 16 seconds on the left path after reset. He was facing west despite the northward waypoint. Kevin and Filippe had completed the route. No applicable match came from the memory lookup. Use a headless Wasm input trace to isolate actor routing, movement collision and the snowball before changing the game or its route. The browser reproducer is `SMALL=1 SCREEN=small WALKER=3 node scripts/village-chrome.cjs http://127.0.0.1:3428 greenhouse`.

The Wasm trace repeated this on one, three and six ticks per frame. The snowball stayed at (1.42, 4.33) while Filippe stood about 1.6 m from Harry. The minimum separation between their autonomous routes exceeded the 1.25 m visit and sidestep radius. This explains why walking into the invisible perimeter never made a companion move aside. A controlled plush now uses its body clearance, and two plushes resume their spacing after a switch. The two release tests failed at 2.35 m of lane position and 0.8 m of separation before the change. Both pass with the other 114 tests. The original 320 × 568 run then planted, watered, picked and exited as Harry. Helen completed the same sequence at 568 × 320 with reduced motion. Keep exercising the non-default walkers on real approaches.

## Preview notice

A shell filter inside a temporary JavaScript helper ended its string early, so the parser stopped before it could publish the greenhouse notice. No delivery occurred. Check the previous receipt first and separate the quoted query from the command. The memory search found no directly applicable fix.

After correcting the nested quotes, the helper verified all 31 local, Wi-Fi and Tailscale files twice before one confirmed channel delivery. The deployment check reported a rate limit, so the message contained only the verified local previews.

## Tailor portrait after reload

The portrait Chrome pass on the merged swatches failed only at the last Kevin wheel pixel comparison. All saved outfit IDs matched. Desktop and both compact sizes passed. The memory search returned unrelated PDF guidance. Inspect the portrait rendering and frame readiness before repeating the 390 × 844 case. Preserve exact outfit checks.

Forcing a quality change isolated one real problem. At 320 × 568 on Low the game drew a 347 px portrait after using 384 px on Epic. The portrait host now preserves a 384 px square only during portrait sessions, within the 2× device cap. Epic, High, Medium and Low output identical portrait pixels on the compact profiles. The initial 390 px failure did not recur when explicitly changing quality or in the full rerun. There the drawing surface remained large enough for 384 px. Its exact cause is unconfirmed. Keep the test strict and capture both PNGs in ignored test output for any future mismatch.

## Greeting transforms

Adding a greeting amplitude to the native joint helper left the seal animation test calling the earlier three-argument signature. The checker stopped at seal_tests.blood line 5 before producing a build. The memory search found no related issue. Update all ordinary gait assertions to supply zero gesture and independently test the speaker’s arm and neck with nonzero amplitude.

## Right lane traffic

The route audit reached the greenhouse, house and pond with all walkers but reported a long stall near (2.39, 0.04) for Kevin on one variable-tick walk to the right shop. The normal Chrome run and fixed-tick Wasm runs reached the shop. Track actor and ball positions to distinguish traffic from a fixed obstacle, then keep a regression for any confirmed jam.

## Orbit batch limit

The original desktop Chrome benchmark sampled 14 draws, exceeding its 10-draw limit after greetings. The five-layout village test passed but does not measure the full orbit. No relevant memory hit. Inspect reset and shadow invalidation in the first measured frame, then verify the complete orbit against the unchanged ceiling.

The outdoor reset called arrange twice and invalidated the baked shadow map after the benchmark warm-up. An isolated regression saw the geometry revision rise from 40 to 41 with no edits. Resetting now preserves the existing outdoor mesh, paths, stars and wardrobe while clearing movement and the snowball. The revision and geometry assertions pass. The original ten-draw orbit check passed without changing the limit or warm-up. It measured 599 callbacks in ten seconds, 16.8 ms p99 intervals and 1.94 ms p95 GPU time on the GTX 1070. These are local Chrome measurements. The seal gait tests and all 118 native release tests passed after supplying zero amplitude to normal gait calls. The new Wasm tests check the speaker’s arm and head only, and that activity poses and shadows leave the walking state unchanged.

### Fitting capture follow-up

After enabling the full-size fitting pose, the 568 × 320 test caught the same Kevin reload mismatch. Both PNGs are 384 px squares and the saved IDs still match. The 9,139 versus 9,143 unique pixel colours rule out an empty image. Inspect the changed pixel locations and atlas before choosing a fix. The second memory lookup had no match for the renderer.

Across ten page reloads the same portrait originally produced two PNGs. Only 42 pixels changed by one colour level, all within Kevin’s short hair. The seeded, overlapping translucent strokes were rasterized on a default canvas before upload. Requesting consistent 2D readback for the atlas removed the observed variation in Chrome. All five layouts now pass twelve atlas rebuilds, ten fresh page loads and the unchanged full outfit comparison. This checks repeatability on this browser and hardware, not identical rasterization across GPU vendors.

### Right lane resolution

A variable-frame Wasm replay of 36 input schedules for each walker hit four stalls. A snowball with nowhere to roll made both the intended step and its axis fallbacks fail. Two native fixtures reproduced the pond and tailor wall contacts before the fix. The blocked walker now keeps the component of their step tangent to the ball, after checking the new destination with normal collision rules. Both new fixtures, the solid fence, ball spin and snow growth tests pass. The 144 route replays then finished in at most 342 simulation ticks. The store itself did not move.

## Serving the requested dish

The Chrome meal test correctly counted Snowcap Breakfast Buns and Harry’s thanks but showed a jar of honey. The first kitchen set had a single finished dessert and displayed the first ingredient for other recipes. The memory lookup found no directly related incident. The stove now loads the finished plate once at service, using the original ingredients even if the last supply was spent. The model check failed on raw snowberries and unknown model 9 before integration. All 41 combinations now return prepared plates, all seven plate variants have distinct geometry and the Chrome captures show the intended iced buns.

### Short phone layout

The new 568 × 320 gap check caught a 12 px overlap between the next order and Harry’s thank-you message. Stacking both on the right rail left too little space for long names. The screenshot confirmed that the last word of the order was obscured. The next request now uses the free upper left corner in landscape after service. All five viewport checks pass, including a bound on the free space between request and feedback.

## Restored paths at doorways

The independent cell audit found that the saved path filter admits tiles on the right threshold (7, −4) and other cells blocked by the engine for new placements. A tile is traversable, but can hide the door landing. A similar discrepancy at the kitchen fixtures warrants a loaded-layout test with real furniture. Reproduce both against live Wasm during editor integration and apply the same restrictions on load and edit. Neither memory search found a project-specific fix.

## Keyboard dance selection after a click

Touch passed at 320 × 568 and 568 × 320 but desktop failed after clicking Snow hop, reopening the wheel and pressing Left and Enter. The test timed out waiting for Wave. A stationary mouse can enter a newly inserted button without any pointer movement. The memory search returned no matching browser-wheel incident. Check the default highlight under an idle pointer explicitly before switching hover to intentional motion.

The focused default test read 2 under the parked mouse instead of 0. Highlighting on pointer movement and focus fixed selection on the three main layouts. The two compact layouts also passed drag selection, walking away and closing. A further screenshot review found Helen facing the scenery and Kevin overlapping Filippe. No applicable memory hit. Give the active walker a temporary front-facing pose and allow for a shorter walker when framing the dance. Preserve the real direction and all positions after the gesture.

The reduced-motion Helen run measured a 0.09 mm difference from the first frame after switching characters. Investigate the interpolation interval from Helen’s last autonomous step and compare poses from the same simulation boundary. Mode 7 also needs to preserve the footprint buffer. Raising the camera above Kevin exposed too much of Filippe’s cap. A side view should clear the sight line while keeping the face visible. No matching memory entry.

At the first tick after switching, Helen’s X still interpolated between 1.550 and 1.560 m. Selecting her outdoors now commits her last patrol step before the first player frame. Render mode 7 turns only the active pose toward the camera, retaining live ticks and the existing tracks. A three-quarter view places Filippe beside Kevin and Harry beside Helen. Both new regression tests failed before the fixes. Blood, Node and all five Chrome sizes passed, including the reduced-motion Helen run. Keep the parked mouse and between-ticks switch in the test suite.

## The second fishing pole

The first 3D cast left the static dock rod visible under the live one. Chrome showed two floats and a dark line across the water. The 568 × 320 test also timed out waiting for a bite after selecting a lure. The other three runs to that point saved the catch. Check whether the compact rail moves between touch and click, add an assertion after starting the cast and remove the parked rod for the duration of a fishing session. No applicable memory entry. The photo, decorating, paving and friend-response worker pushes were rate limited. The integrated dance build was accepted and verified byte for byte.

The Chrome event trace on the short screen showed pointer down and up on Cast at y=273, followed by a click on Stop at the very same coordinate. Putting Stop above the persistent Cast button keeps the action under the finger. The native courtyard omits the displayed rod just during fishing, including when earning a new ornament. The regression tests passed at all five sizes. A subsequent 568 × 320 test exposed that a persistent catch view also kept both bait choices hidden. Keep the controls available for another round. The memory search found no related incident.

The landing view now keeps both selectors and shows the catch clear of the lantern. The new Chrome check changes bait after landing without closing the activity. It passed on all five layouts.

## Photo zoom after dragging

Both compact phone layouts displayed the camera and accepted a pan, but a tap on zoom-in did not increase the measured scale on the immediately following frame. The controls remained fully visible in both screenshots. Check pointer events and the next few camera samples before changing gesture handling. No matching memory entry. At 320 × 568 the settings tray also covers the walker's feet. Refine the initial framing to keep the subject clear.

The narrow-screen trace recorded pointer down and up on the plus icon, with no click even after 350 ms. Ordinary taps worked. Preventing the browser’s native touch gesture on the draggable viewfinder preserved pointer tracking and restored all four test taps. It no longer competes with a native fling. The portrait frame now raises the walker above the control tray.

## Blank filtered photos

The first desktop and narrow phone exports used the right dimensions but the monochrome file failed the nonblank check. Chrome reported GL_INVALID_OPERATION copying an opaque default framebuffer to an RGBA texture. The final image matched the broken preview, so agreement alone was insufficient. The memory search found no matching graphics issue. Align the texture format with the RGB canvas and check both distinct colors and local contrast for every download.

Changing the temporary image format to RGB8 restored all four exported images with no GL errors. The camera regression samples downloaded PNG colors against the final WebGL buffer and requires a minimum contrast range. It checks warm sunset, blue moonlight and a neutral monochrome image across all five sizes. The actual Chrome clipboard also contained a matching PNG. HTTP Wi-Fi and Tailscale sessions offered the local download and passed all four image checks.

## Preview branch ancestry and recipe suggestions

The photo worker reported a generated input conflict while preparing 03d107f. Plain rebase replayed a merged pond branch even with the upstream already included. No published history or world files were lost. The existing fetch-before-ancestry guidance applies. The worker will abort the replay, fetch and rebase preserving merge topology. Verify the pushed SHA before integration.

The quest audit found that a turnip already used with snowberry was suggested again because the stored recipe uses sorted ingredient names. No saves changed. Check a real restored mixed recipe, compare the canonical key and leave the cooking scores intact. No matching advice appeared in the memory search.

## Arrival guidance

At 320 × 568, walking into the greenhouse showed a second exit action beside Exit. The tip also disappeared as soon as the walker reached the pots. The input path was hiding all tips on every walking frame. No relevant memory entry appeared. Cover one exit and a visible arrival hint in Chrome, then separate cutscene interruption from movement through an interaction zone.

The photo push resolved at 03d107f after a merge-preserving rebase with bfd11dc as the direct parent. The canonical recipe key and distinct reed-bank test now pass alongside full-vase and full-path recommendations. The Chrome arrival assertion initially failed in the small portrait layout. Walking now cancels only an active camera tour. One exit and a visible arrival tip passed at all five sizes.

## Quest framing immediately after reset

The expanded Harry and Filippe checks showed a small camera translation after reset, including on a reduced-motion phone. The first two tests used Kevin, whose starting position matches the camera. No matching past incident surfaced. Inspect the actual reset and follow paths. Verify that a reset centers the selected walker immediately and preserves the intentional easing on a normal character switch.

All four walkers now initialize both camera samples at their real spawn on reset. A new Wasm assertion reproduced the offset for Helen. The corrected test checks the first frame and six ticks later. The Harry, Filippe and Helen walkthroughs then passed, including skip, reload and reduced motion.

## Half-turn hides the walker

The first complete touch rotation passed the heading, tilt and camera-only reset assertions. At 180 degrees the small portrait screenshot showed the roof and tree covering the player completely. The same camera path is available when taking photos. The memory search found no game occlusion guidance. Add a rendered visibility check for several angles and address foreground scenery in both modes without painting characters through the floor or changing world collisions.

## South tree and snowball fence tests

After moving the holiday tree, 123 of 125 release tests passed. The pinned-ball sidestep and long fresh-snow strip used the old straight run through the new trunk. Check those initial positions and move any blocked fixtures to a nearby open lane. Retain the sidestep, pickup and fence assertions and add a direct stop against the new tree. No matching snowball memory entry was found.

The fence fixture is now three meters from the center and starts with assertions for both occupants. The pickup run occupies the open west lane. All 126 release tests passed, including a new rolling collision at the south tree. The Node party check still assumed left-to-right world coordinates for a camera looking north. The group now faces north with the lens looking south from the courtyard. Verify screen order with the actual camera and confirm the lineup leaves the world poses alone. No matching prior guidance surfaced.

At 320 × 568 the first south-facing group picture put the entire roof between the lens and the posed walkers. The orthographic activity camera extends 32 meters ahead of the tree. Test that foreground buildings are outside this particular studio shot, every actor is in left-to-right screen order with visible feet, and the full crown still fits. A separate obstruction check is needed for free cameras.

## Home reset while decelerating

The first GPU orbit run after adding object labels reported a position mismatch on the walk-then-Home check at script line 72. Compare the captured coordinates with simulation input and easing and ensure a stationary walking character never teleports. No matching game input memory was found.

The position differed by 0.00017 m because the first sample used the interpolated frame from the last walk input. Sample immediately before and after Home once the walking frame has settled. The strict position assertion then passed at five sizes. The new camera test samples the actual red trousers through four surfaces, and the south-facing photograph clips distant roofs before staging the party.

## Non-multisampled visibility

The normal four-sample Chrome output resolved a quarter-transparent foreground correctly. A forced zero-sample context passed the visibility assertion but the phone capture had a striped tree. Reducing the pattern to noise left visibly grainy edges. No matching memory incident was found. Compare the same coverage against the normal rendering and use a depth prepass to blend only the nearest obstructing surface on these devices.

The forced zero-sample pass now resolves the nearest surface with a depth pass and normal alpha blending. Chrome sampled 54% red around Kevin’s trousers behind the tree compared with 42% in the speckled version. Both ordinary and photo views are smooth, and the cottage and wall checks pass too.

## New story checkout needs the staged module

The fresh story worktree passed the Vercel dry run but its quest tests could not open web/brightwick.wasm. The dry run validates the deployment copy without installing the ignored web copy. Use the normal Vercel preparation before testing a new checkout, then compare the installed file to the release inputs. No additional incident memory applied.

The installed copy matched deploy/brightwick.wasm. Both the 14-destination quest test and all 18 achievement checks passed before the story assignment began.

## Phone reset after a camera turn

The desktop orbit benchmark passed with 600 callbacks. The mobile regression then timed out waiting for the menu’s reset button to become visible. The new contextual camera button is near the menu. Observe touches and popover state during a walk-and-turn sequence before changing input handling. No matching memory entry surfaced.

A trace recorded menu pointer-down and pointer-up 79 ms after the second finger lifted. There was no click even after another 380 ms. The menu now takes one in-bounds touch release and suppresses its duplicate synthetic click. Native keyboard and mouse activation remain. Ten consecutive immediate taps opened the menu, as did both compact rotation suites. The legacy phone regression then passed in portrait and landscape with 240 callbacks each.

### Minor releases on both public URLs · December 29

The fast-forward of main to v1.4.0 (dba5b66) passed the release checks. The GitHub integration reported the daily deployment limit and both the project domain and the Bloodstack proxy still served v1.2.0. The signed-in Vercel project is linked to this repository on main. Check the supported promotion path for the existing verified preview and verify both URLs independently. A Git tag or a preview alone cannot prove production is current.

The supported promotion request also hit the free daily deployment limit. A preview promotion needs a fresh build. Retain the verified SHA and wait for actual available capacity without changing the account, project or plan.

### Reopening Settings after cancelling a restart

The first 320 × 568 touch run reached the red button but the next open timed out on a hidden Start over control. The native close event is deferred, so Settings could disappear after the next action had checked its visibility. No matching memory entry. Close the sheet synchronously on entry to the confirmation, return focus to Menu and recheck immediate interaction after all four exits.

All four cancellation paths and the quota rejection passed after closing Settings synchronously. The two-tab check then hit the test harness’s implicit one-page context. The prior tab visibility finding is about visibility, not ownership. Create an explicit isolated context for each viewport so two real tabs can share its save.

The first harness edit set the timeout on the page before constructing it. The earlier tab finding does recommend a shared context, which is the right place for that timeout too. Move the existing ten-second timeout to the explicit context and check both pages.

The explicit context passed the 320 × 568 run. The other four viewports also passed. The older tab’s delayed pagehide left the new village and previous graphics preference intact.

### README contract after the skill rename

The local README checker reported missing skill metadata after the legacy skill merged into gh-publish. The contract and screenshots guide both exist in the installed successor. The missing README gate fallback is applicable only if the checker cannot load that successor directly. Check its documented override and verify the actual local and public surfaces.

The helper loaded the installed gh-publish reference via README_SKILL_DIR. Its earlier recruiter-oriented hierarchy requires a technology section before any play section. Follow the requested game guide order. Check the links, controls, screenshots and setup independently and keep the general-purpose helper unchanged.

### Capturing a greeting after reset

The first capture pressed E immediately after Home. The reset clears the nearby speaker until the next render and the greeting remained hidden. Existing memory did not match this game state. Use the visible Talk to Filippe button to wait for and open the live conversation. Check all generated images before publishing.

The named Talk button fixed the capture. Both 1440 × 880 screenshots and the 1280 × 640 group card rendered correctly. OCR read the game name and the exact hook.

### GitHub preview settings

The first Chrome settings attempt reported no selected page. The game capture uses a separate disposable context. Inventory the browser’s actual selection before attempting to use an authenticated repository setting. No relevant memory finding for this error.

The tab was open but unselected. Selecting it explicitly exposed GitHub’s Sign in link. The repository is public, but its settings require a signed-in browser. The authenticated CLI can update the public description and topics. It cannot verify a custom preview image in the account UI.

### Verified recovery for the first minor

With capacity available, requesting a production deployment from the pushed main commit returned a Git source pinned to dba5b66. Vercel marked it Ready. The release verifier compared 45 out of 45 files successfully on both domains. It had previously matched v1.2.0 and rejected v1.4.0. Keep deploying from the public main SHA when a quota-delayed job needs resubmission, verify the resulting Git source and each route, then announce the live version.

### Framing the dancers

The longer-loop tests passed, but the real 96-pose Chrome contact sheet showed a translucent golden star and tinsel across Kevin’s face at the starting position. The straight-on human dance view points back through the new tree location. The previous screenshot was taken before the tree moved. No prior memory entry matched. Reproduce with the real occlusion bands and check both human and plush framing, unobstructed feet and loop continuity.

A slight angle away from the tree cleared the sightline. The original test saw the tree fade by 0.75. The final frame reports 0 and shows the dancer unobscured. The full set of dance poses and all five browser layouts passed. Keep a real scene check alongside animation-only joint tests.

### Snow underneath the widened thresholds

The first native pass cleared the three lanes and the new outer loop. One of 134 checks failed. The new snow-growth curve started at the first visible row of stones. It excluded the landing underneath the porch from the dry area. The sustained-push test still expects that threshold to stay dry. No reusable memory entry matched. Keep the dry strip continuous beneath each landing, including the portion where solid geometry stops a rolling ball.

After extending the dry area to the porch, all 134 native assertions passed. The Node parity run then caught a separate literal 12 m bound in the 30,000-tick native benchmark. The actor was walking legally in the expanded village. Reuse the same edge constant as the engine and keep the exact per-coordinate native and Wasm comparison. No matching general memory finding.

### Painting after a quest

The combined saves, guide and paving Chrome run reached the greenhouse and returned outdoors on reload. The first Enter then produced no path. The editor started on a protected doorway and a single step still lay inside its clearance zone. A clean spawn had hidden this case. No applicable memory item surfaced. Select a nearby safe start, keep intentional movement into protected cells invalid and test the combined route again.

The enlarged outer corners also showed blue washed-out clothing. Mist had been measured radially from the old village center. A legal position at (−16,−16) was already deep in the woodland haze. Keep the playable square clear and grade only the distant woods.

### Getting through the group

All 2,916 checkpoints on the three approaches were clear with static friends. Three out of 56 continuous trips still stalled, including Kevin heading straight for the tailor. The player collided with a visiting friend and the axis fallback could not get around them. A visit had no reason to yield once the blocked pair stopped closing. No general memory finding matched. Reproduce with the actual movement inputs across all four walkers, preserve contact distances, and verify the walk rather than just loading an empty destination.

### Opening Paths immediately after reset

A desktop orbit run left the house, pressed R and opened Paths before the next animation frame. The first stone went to (0,0), the second to (0,4). The old render position had survived the reset for a frame. Use the authoritative gameplay position when opening the editor and exercise both actions in one browser task. No prior learning entry covered the frame boundary.

### Walking and painting verification

The native benchmark and Wasm agree over 30,000 ticks. All four walkers completed 56 actual routes, including the original three stalls. Actual shoulder clearance remains in force. Nearby plush companions step back during a close pass. A new image from (−16,−16) shows Kevin's original colors. The editor now looks for a legal initial plot and reads the authoritative walk checkpoint when opening. The combined quest run passed at five sizes. Reset and open in a single browser turn initially yielded z = −3 instead of 3. The fixed version passed together with orbit, occlusion, indoor return and paving at all five sizes.

### Missing guest in the invitation

The Chrome story actions passed, but the rendered invitation showed the central roof covering the snowball and most of Filippe. The stage faces south and a shallow viewpoint looks back across the full courtyard. A camera-frustum assertion alone did not catch this. No prior memory entry matched. Project the actual cottage vertices relative to the guest and inspect desktop and phone photos after changing the outdoor shot.

The new geometry assertion failed on the original projection and now passes with a higher outdoor angle. Short landscape also reproduced a photo tray crossing the guest’s feet. Reserving space for the tray cleared the entire group at all five viewport sizes. The picture can be turned around the group and saved as a PNG.

### Door control during the night check

Chrome captured all four outdoor samples, camera and warm interior, then timed out on the hidden leave button. The walkthrough was standing in the exit zone. There the existing single-prompt rule presents the same exit on the activity button. The memory search returned a Discord reader note unrelated to browser controls. Check the actual door prompt and assert the transition to outside.

### Different color balance at narrow widths

A 320 × 568 view fills more of its crop with the warm cottage and the plaza. The morning average was 183/183/177 even though the snow was blue-white. A blanket requirement for more blue than red classified the whole frame by its crop. The memory search concerned a PDF toolbar and does not apply here. Measure bright blue-white snow pixels, keep whole-frame light and palette comparisons and inspect each crop.

### The clock must not compete with a save

After adding the five-minute clock to the shared snapshot, the existing desktop two-tab restart test timed out waiting for the confirmed restart to load. The same flow passed in v1.7.1. Investigate whether a clock-only write makes another tab stale. The memory match was a Discord event cache rather than browser storage. Keep stale-tab protection strict and separate cosmetic time from ownership of the village.

The original clock-only writer changed the serialized save even with identical progress. After coupling saved time to real checkpoints, the exact-byte test and all five Chrome two-tab runs passed. The door walkthrough now checks for a single visible action and verifies the outdoor scene afterward. Daylight frames showed 6,207 to 8,818 blue-white snow samples in 16,000 pixels. Distinct warm and cool palettes and morning after a full cycle passed on each layout.

### A seventh star page wrapped to Greenhouse

After tapping all seven tabs in the small Chrome check, Right Arrow selected Greenhouse from the last tab. The journal still used modulo six and only listened to the first six digits. The geometry ceiling test still requested 18 stars. The memory search returned an unrelated PDF toolbar entry. Tie keyboard wrap and hotkeys to the journal itself and render the real number of awards in the budget test.

### Ghost bench in a photo

Desktop and 320-pixel screenshots showed a pale transparent seat and footprints across the slats despite successful controls. The regular foot-to-camera sightline begins inside the seat when posing, so it treated the bench itself as an obstruction. The memory search suggested a camera-file ordering entry unrelated to 3D sightlines. Test the real fade mask in a seat and keep the moving camera able to look through obstructions.

### Snowman tip skimmed the pond

The Wasm route to (9.5, 0.2) stalled when jogging across the top edge of the pond. The direct Chrome route at z = 0.02 succeeded. The memory search returned a sandbox entry that does not apply to world navigation. Exercise the open avenue and aim the recommendation into the same aisle.

A later three-quarter seat view moved the snowman out of the middle of the portrait but placed a nearby tree over the second friend. Both seats need horizontal clearance from the projected silhouettes of the foreground pines. The memory match about a console prompt was unrelated.

Keyboard navigation now wraps by the real number of tabs and the all-awards render measures 95,452 triangles. The 21-star walkthrough passed at all five sizes. The bench mask failed before seating bypassed the walking ray. A second projection check rejected the tree-obstructed angle and passed with both seats clear. The right and left snowman destinations now use z = 0 and all 16 quest routes passed with real movement.

Helen’s portrait walk with a changed seat angle later exposed a separate stall on the jog from the plaza toward the Christmas tree. The memory result was about server errors and was unrelated. Reproduce the precise position from the failed route before changing either the fixture or the movement math.

The Wasm route reproduced all three low-tick stalls. Blood refused a partial display title as an unknown target and ran zero tests, so use the full release suite for native evidence. The closest memory about Linux keyboard controls does not apply.

The ball now projects an angled push onto the tree tangent. Direct pushes through the trunk still stop. All 48 tree routes and 137 Blood tests passed after the change. Helen reached the invitation with touch controls. Short-screen touch tests exposed stars against the boots. A clearance assertion now guards that space. A synthetic third snowman score also failed the forward-save check until the writer retained trailing score slots.

The full playground browser process ended with signal 143 after two successful layouts and a third start. No browser assertion appeared. The closest audio memory is unrelated. Retest landscape as a standalone invocation. Do not count an interrupted run as verification.

Standalone landscape and desktop reload checks both exited successfully and printed all playground assertions. Repeated the desktop, portrait and landscape story and photo checks separately.

### Measuring the knit atlas

A timing probe waited 30 seconds for the metrics object on an ordinary game URL. The matching upstream-stall memory does not apply. Only an explicit bench query exposes the object. Keep the benchmark within the existing Chrome checks and avoid exposing debug state in ordinary play.

The corrected comparison sampled nine warm runs per build. Atlas construction plus full readback took a median of 50.1 ms before and 57 ms after. The retained atlas test reports construction and hair-only readback separately from hashing. No production metrics changed.

### House placement and input

Review of the furnishing editor found a null cursor after leaving the grid and an unchecked Enter path. It also found that a full room or a host-blocked tile could show a valid ghost. The memory about Linux modifier keys does not match. Reproduce against the editor harness and guard the same placement predicate that commits use. Verify that menu input and storage warnings remain visible on small screens.

Regression tests also caught the last placed chair’s turn leaking into a fresh chair. The launcher memory did not apply. Keep the preview turn separate from an existing piece and retain the check that the next chair faces forward.

The short landscape capture showed the six paint swatches touching each other and their chips drifting to the right. The remembered content-box problem is similar, but this layout uses grid tracks with a higher-specificity desktop padding rule. Measure the individual hit regions and centers in the compact browser before changing this rule.

The compact paint test measured 29 px wide buttons with off-center chips. The old editor also hid the newer-save warning. Keeping the same warning in the active modal fixed the standalone 320×568 probe. A proposed compact floor control suppressed keyboard focus. A wrapper input memory does not apply here. Keep arrow navigation opening the map and place the optional map below the direct actions.

All five layouts passed the continuous five-cell stroke, one undo, turn and drop checks. The compact tests also covered cancellation and a future feature version in the editor. Restoring the keyboard map opening fixed the focus assertion and keeping the draft orientation separate kept existing tests green.

### Winter market integration

The new collision tests passed, but putting the market after the snow surface broke the native ground-last assertion. It observed a 9.705 m offset in the final vertices instead of the 40 m edge. The console memory does not apply. Draw the shop before the snow and retain two distinct fade ranges.

The 24-model budget test drew only 22. A direct engine query confirmed the proposed (-8,12) and (-8,13) plots were both under the new stall. The frozen research budget memory did not apply. Generate 24 distinct free sites and retain the full geometry equality assertion.

Chrome rejected the market close target at both 1366×768 and 320×568. The fourth rotated visit also missed the swing prompt in landscape. The returned trading memory is unrelated. Measure the button's true footprint and compare the restored approach with physical clearance for each orientation before retesting.

The 44 px close button and a front approach relative to the piece passed Chrome. Inspection of the map shows six shadows without trees. A swing fades during a staged seat even when its front is open. The PDF dialog memory is unrelated. Compare the group ranges, the yard test frame and the real obscuration pass.

The market overview originally submitted zero of 48 fence sections. Applying the existing photo visibility pass restores all 48 and the six pines. A stage flag protects the two open seats, then free photo orbit re-enables occlusion. Side-by-side inspection of lantern and mailbox revealed the walker still hiding the small prop during a front approach. Terminal projection memory does not apply. Check the horizontal separation of both subjects for each turn and approach.

The first relative-angle assertion reproduced a hidden lantern. Frame the camera from the closer side of the painted front and shift the target toward the walker. All 64 angle checks and desktop and touch captures now separate the player and the small props.

### 2.0 release review

The independent reviewer reproduced three defects in e1f7d9e. With Kevin parked at (13,13), Helen could drop a well on him, leaving all four directions blocked. A well moved to a new square lost a compatible ribbon field. Two runs of four path tiles at opposite ends of the enlarged map incorrectly joined for the eight-stone award. The grid-image memory does not apply. Reproduce each case directly and retain the regressions. Check the growing snowball in addition to all four friends.

The local README wrapper still looks for the former skill by default. Use its README_SKILL_DIR override with gh-publish, whose references include the contract. The missing-wrapper fallback remains unnecessary.

A repaint from the well prompt showed Find space even though no solid geometry had moved. The direct editor test reproduced this at 1.4 m. The terminal color-loader memory is unrelated. Skip relocation checks for paint-only edits, and withhold the old mesh during an in-place preview so two coats cannot overlap.

The combined phone playthroughs for Helen and Filippe failed the orbit test's byte comparison. The active position stayed still, but the snapshot advanced around 2.5 seconds after a switch. The GTK memory does not apply. Inspect all changed fields and the pending save source before altering either runtime or test.

The 568×320 Harry run reached a real catch, then failed the control clearance check on landing. The PDF modal memory does not apply. Inspect the final-favor Done footprint and the expanded fish record before resizing anything.

The release performance trace stayed near 60 Hz, but the night glow brought the walking route to 11 draw calls. The original target is ten. A spreadsheet pacing memory does not apply. Reproduce the count at a fixed evening phase and check that the glow, flakes and chimney smoke survive batching.

Snapshotting all four positions and the snowball before placement prevents the trap. A placement test parked Kevin and asked Helen to move a well. Chrome suggested a clear square, kept the saved ribbon through Undo and let Kevin walk out. Preserving extra fields by piece identity prevents leakage to replacement furniture. A stride derived from the world edge keeps path groups distinct. The focused regressions passed before the four complete runs.

A trace of the phone test showed three real stick movements and resets between the camera checks. The saved positions moved and returned, advancing only the daylight checkpoint. A pure turn still has to preserve all bytes. Mixed walking must return identical progress with a bounded, monotonic clock. The reruns passed on portrait and landscape.

At 568 × 320 the two vertically stacked buttons had pushed a fish label behind Done. With a single row for those two actions the result starts at y=75, below the close control. The same Harry run displayed 633 g, reopened the journal, recast and returned to the finale.

For evening light the stationary comparison first failed at 9 calls versus 8. One premultiplied point draw now covers flakes, smoke and additive glow. Both times of day use 8 calls. Window and tree colors, photo overrides, the warm room and the return to morning passed in three Chrome layouts.

### Hosted preview check

The protected Vercel preview returned 10,916 bytes for the expected 10,753-byte page. The stale export finding did not match. The full tagged-candidate HTML was an exact prefix, followed by a single 163-byte Vercel feedback script with a deployment ID. The WebAssembly, JavaScript and fishing stylesheet matched directly. Check the provider addition separately for a protected preview. Keep production verification byte-for-byte on both hosts.
