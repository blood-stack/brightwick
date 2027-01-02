# Courtyard smoke tests

Build the module, open the preview in Chrome and check the game before collecting performance traces. Use the printed phone URL on a separate device for touch checks.

| Action | Expected |
|---|---|
| Keep a [Blink](https://bloodstack.dev/blink/) Slack preview of the game open across an artwork change. Press **Preview** again with the same game URL. | The card shows the new picture without clearing browser data. The Image URL ends in `?v=` followed by the first 12 hex characters of the new PNG’s SHA-256. |
| Open the game, check What’s new and follow the newest tip. Compare the guide image and the 400 px link preview. | The first entry and browser title agree. The two one-hand balances, Harry Pawter’s raised feet and Filippe’s flippers are visible in both images. The preview adds the Brightwick sign and release number. |
| Press **T** and visit the house rooms, greenhouse and Snowdrop Tailors. | Snowy windows follow the curved walls. The hall door, bedroom moon, landing stairs, mirrors and Big Dipper remain clear. |
| Water the six greenhouse pots, pitch a tent, sit at Star Lake and unlock the mine lift lamps. Repeat with openvfx.bin blocked. | The copper spout pours onto the soil in front of cedar benches. Check the terracotta rims, camp lights and lit brass lanterns. At the lake, eight tiny red, green, blue and gold LEDs alternate on a thin cable. At night, check the canoe return for glare. Photos and reduced motion keep the lights steady. Four wooden Adirondack chairs with slatted backs and wide arms stay in both modes. All four characters can sit for a photo. |
| Stand by the gate in the morning. Return after dark and take a group photo. | Sunlit snow looks warmer than the shade and retains its grain. Moonlight outlines the family’s heads and shoulders without lighting their feet. |
| At sunset, take Kevin, Helen, Harry Pawter and Filippe through town to the beach. After dark, go to the forest and Star Lake. Sleep in the tent and return home. | Sunset and moonlight follow the menu clock across paths. A campfire lights only the campsite. Morning follows the family home. |
| Walk across the snowy plaza, stop, then cross the beach and step onto the pier. | Crunches vary, stop with the walker and give way to sand and then wood. No latch plays on an open path. |
| Before interacting, check for silence. Walk as Kevin, water a pot as Helen, cast as Filippe and cook as Harry Pawter. Start a dance and walk away. | Footsteps follow movement, room music crossfades, each action has its own cue and the room theme returns after the dance. |
| Set Music to zero in Settings, reset the view, reload and walk. Swap the two volume levels. Hide and restore the tab. | Only footsteps play at first. Then only music plays. The hidden tab is silent. View settings leave audio alone. |
| From the bedroom’s east door, stand on the bath mat and choose **Bath time**. Watch all 22 seconds, replay, then choose Done. Repeat with reduced motion and have another player join during the laugh. | Harry steps over the rim, laughs without jolting and keeps the crown between his ears. Filippe stays hat-free with his usual face shape, including under the dryer. Kevin gives out towels and Helen dries the pair. The camera eases between shots. Reduced motion skips the zoom and repeated movement. Both players see the same beat and return to their own walking spots. |
| Open `/?textures=world`, close the guide, then use **Menu → Textures**. | Eight illustrated stops and **Open Camp** appear. Inspect the paving, estate, trail and campsite without red highlights. **What’s New** still opens release notes. |
| Open **Menu → Inventory** on a new save. Collect a flower, change leaders, press **I** and reload. Repeat at 320 × 568 and 568 × 320. | Empty slots remain visible alongside the shared flower count of one. Reload keeps the count. The grid fits the width and the close button returns to play. |
| Open **Menu → What’s New** in a clean browser. Expand **Earlier versions**, close, reload and reopen. Repeat in a profile last opened on 3.5.0. Close the notes and tap your name. | A first visit shows three highlights. Reload shows the latest release with no new badge. A returning 3.5.0 player sees four new releases, including **3.9.0 · Music and footsteps**. Closing once returns to play. The chooser shows Kevin, Helen, Harry and Filippe. |
| On a fresh save, approach the gold arrows east of the estate gate from either edge. Repeat after dark and with paving on the approach. | **Forest** opens the packing choices before you reach the firs. The arrows stay visible. The estate, greenhouse and shop doors still open separately. |
| Walk a straight stretch, hold Shift, then release it. Repeat at the stick rim, round the forest fork and roll the snowball off the plaza. | Walking reaches 5.2 m/s. Shift and the outer rim reach 10.4 m/s. Releasing Shift returns to walking. Companions follow the turn and the ball grows over fresh snow at both speeds. |
| Enter the estate hall with each leader. Walk to the center of the star rug, choose **Read together** and try all four views by touch, **F** and the left and right arrows. Repeat with reduced motion. Close with **×** or **Esc**. | Kevin reads, Helen reaches for a book, Harry holds cocoa and Filippe rests by the fire. **Snow** shows all four through the glass. **Above** removes the roof. Reduced motion holds the poses and snow still. Closing restores your walker, furniture and wall finish. |
| With each leader, enter the hall and use the glass door or stairs, then turn right for the bedroom. Repeat by touch at 320 × 568 and 568 × 320. | All four walkers reach both rooms with the kitchen and front door accessible. G returns to the hall from the garden and to the landing from the bedroom. |
| During the lesson, tap **Cheer Harry on** or press **F** when Harry looks back. Repeat during the paddle, then watch a lap without cheering. | Kevin and Helen raise their arms. Harry grins early or nods during the paddle. The prompt disappears after one cheer and the camera stays steady. Every lap finishes at 15 seconds. Holding the key does not close the ending. |
| At the pool, compare the first four seconds, the paddle and the race home. Repeat with reduced motion and try Photo. | Filippe’s back stays smooth while his two rear flippers sweep together. Look for white dots on Harry’s blue shorts. Harry scoops, then reaches overhead. Splashes land near paws and flippers. Reduced motion uses still poses. The photo keeps the swim outfits and shows four clear faces. Leaving restores the walking outfits. |
| Walk north from the plaza to the gates and look up at the wisteria above the fanlight. Repeat at dusk, from both sides and with reduced motion. | Sixteen tapered bunches per wing hang at uneven lengths beneath overlapping leaves. The door stays clear. Petals drift below the flowers and disappear with reduced motion. |
| Open **Menu → Graphics**, uncheck **Square** and drag View width from 100% to 50% in the entrance hall, then repeat outdoors and at 320 × 568. | The room, furniture and family stay the same size while the sides crop away. The scene never squeezes together. Check **Square** at 50% and reload. The whole room fits and the family keeps its proportions. |
| At Low quality, set View width to 50% with Square off. Enter the greenhouse, choose **Tend flowers**, then repeat with Square on. | All six pots keep their proportions. Each plus sits beside its pot. Tapping the soil plants the selected seed and tapping again waters it. |
| Approach the dining table as each leader. Choose **Share a feast**. Repeat in Square, portrait and reduced motion. Exit early once and replay. | All four sit and serve roast. Look for tapered carrots, broccoli stems and butter on folded mash in the dishes and on plates. Harry’s mug has a handle and two marshmallows. Filippe gives Harry mash and Harry gives Filippe vegetables. Everyone smiles and eats before control returns at 14 seconds. Inventory and position stay unchanged. |
| With each leader, take the right door in the entrance hall. Cross the middle of the living room rug, approach each seat, the lamp table, hearth, books and tree. Reload, then leave through the left doorway. | The middle is clear. Furniture stops each walker without trapping them. The save restores their position. **Entrance hall** returns to the right side of the hall. |
| Check the living room at 1200 × 740 and 390 × 844 with the default settings. Turn all the way around at dusk and press Home. Repeat on Low and Epic. | The whole sofa fits. Two dark holes flank a V with a single tip above three log beds. The wall stays dark from behind. Foreground furniture fades when it hides the leader. |
| Join the same disposable village from two profiles. Walk from the hall into the living room, separate and rejoin. | Both clients load their outfits, see the other walker move and keep their positions on reload. |
| Visit the dining room, reading room, gallery, observatory and bedroom. Repeat at dusk and at 320 × 568. | Harry’s cocoa and saucers sit on the dining table. Two books lie flat beside the shelf stacks with a red ribbon and a moon print. The Big Dipper spans the observatory ceiling above the telescope. Helen’s moon picture hangs on the right console. Bedtime covers the turned sheet. |
| Turn the camera as Harry and Filippe shoot, rebound and pass back. | The black ball has red seams, a red swoosh and red ELITE lettering. The print stays upright facing each player’s camera. |
| In two browsers, take turns choosing Pass back during a daytime ball game. | Each return follows the player on both screens. The prompt clears when play ends. |
| Cancel the swim before 15 seconds, finish it, take a photo and replay. Cancel bedtime, then finish it with reduced motion. | Only a finished scene records completion. Parents stay on the deck. All four faces remain visible in bed. After ten seconds everyone wakes upstairs at the same time of day. |
| Walk east of the estate. Choose Forest and pack. Turn right at the blue star, follow the blue arrows to the lake, then return to the fork. Follow gold arrows north to the mine. Walk south to Return home. | Both arches are accessible. The mine stays visible beyond the tall fir. The family returns to its original village spot. |
| Start bedtime at the bed and join from the bedroom doorway. After waking, let the starter leave. Replay as the guest. Join immediately, then switch exit order. | The remaining player can replay in either order. Everyone wakes in the same room and the leader stays the same. The old invitation disappears. A single tap on the new **Join bedtime** opens the replay even after a delayed update. Check **R** and **F** after waking. |
| At the forest fork, tap the compass or press **N**. Use **›** to preview Star Lake and Lantern Mine. At the lake, cycle through the pier, reeds and seats. | The compass points to the chosen destination. Only the matching bank signals arrival. At the entrance there is a single **Back to forest** action and **G** still works. |
| Walk east from the forest. Fish at both banks and pick each lakeside seat. Try a photo, then leave. | Six lake records stay separate from the pond. A landing adds one fish. The picture stays on the device. |
| Approach the post west of the Star Lake pier as each leader. Choose **Paddle the canoe**. Press **F** once mid-loop, take a photo, replay with reduced motion, then finish in two browsers. | Both life jackets turn with the paddlers. Blades enter on opposite sides, draw towards the stern with a ripple and lift clear. Listen for a soft water entry and trickling tail that varies between strokes. Muting effects silences the paddle. Harry waves once with his left paw and grips the shaft again. Filippe keeps paddling. Both raise their blades for the photo at 20 seconds. Only the end records completion. Replay works for the last player. |
| Run `node scripts/check-canoe.mjs` in a fresh checkout. For controlled captures with playwright-core, add `--browser <game-url> --cdp <Blood Browser endpoint>`. Use `--cdp chrome` if the WebGL draw fails. | The script checks the release Wasm, grips, joints, lake, wardrobe, audio and shared play. With a browser, inspect nine frames each at 1280×720, 390×844 and 568×320 in `captures/canoe/`. Check both grips through turns, the wave at six seconds and the raised blades at the end. |
| Walk from the snowy forest into Lantern Mine. Approach a seam and strike twice. | Gravel replaces snow. A pointed pick swings on each hit with a short metallic strike. A water pail sits beside Filippe. Helen’s free hand stays below her shoulder. The first hit splits the rock into two uneven pieces. The second shows the ore and clears the socket. Reduced motion skips flying debris. |
| Follow the north trail. Hit a rock twice, collect two copper, use the lift and repeat with silver. Reload on each floor. | Each socket pays once. Leaving and returning to the mine during one outing preserves cracks. Starting a new outing restores seams and keeps totals. |
| Watch the boys during daylight. Return a pass, then try talking, carrying and changing leaders. | Play yields to the walker and stops at sunset. Watering leaves crops unchanged. |
| In disposable Kevin and Helen sessions, join a swim late, leave separately, race on one seam and cast on both banks. Restart the disposable host. | Join uses the elapsed time. Both walkers keep their own positions. One rock yields one ore and two landed fish add two fish. Rewards survive restart and timed scenes end. |
| As Kevin, open Menu near Filippe and pick him up. Switch to Helen, pick up Harry, walk and turn. Put Harry down, then select Filippe. Repeat with the bags swapped between parents. | Both parents turn to show the riders. Each boy peeks out of his own bag, with no second body or separate tracks. Both can lead again on open ground. |
| Choose Camp in the entrance hall, pack tofu, reset with R, reload and press G. | The trip survives both resets. Everyone returns to the same safe hall spot. |
| Lead as each walker. Follow tracks, the path between both ponds and the tall fir. Go around the ice on either side trail. | Four packs move together. All three illustrated memories persist. Solid ice banks and fir trunks block movement. |
| Pick berries, mushrooms, greens or nuts. Collect wood, pitch, chop and light. Reload and cancel cooking, then finish a dish. | The tent and supplies persist. Skewers always work. Each family member takes a turn, holds food and eats. No stove or story credit. |
| Pitch before collecting wood. Reopen **Menu → Journal** after pitching, lighting the fire, serving and returning home. Try both clearings and a 320 × 568 screen. | Sleep is ready at pitching. Supper advances from **Find firewood** to **Cook supper** to **Served**. After returning home the map disappears and the seven journal tabs remain. |
| Enter a pitched tent before supper. Walk to Kevin’s bag, press F and cancel. Sleep twice and reload after each wake-up. | The four bags are accessible. Cancelling keeps the time. Everyone sleeps for 15 seconds and wakes outside, first at night and then in the morning. |
| Try Story and Stars. Orbit a fireside photo. Sleep, leave and open Journal. Repeat on 320 × 568 and 568 × 320 with reduced motion. | The fire, family and controls fit. The seven pages have clues or drawings. Returning resets only trip supplies. |
| Approach the bench and invite all three friends. Take a photo and return to walking. | Both friends and their boots stay in frame. Their walking spots stay unchanged. |
| Miss a throw, replay, then tap on gold three times. Catch at the other snowman and reload. | The ball splats after a miss. The next round earns three catches. All three snowman stars survive reload. |
| Shake a fir, walk away and approach the tree as Helen. | Flakes tumble, movement cancels and the snowball rolls around the base. The tree offers a wish or a party. |
| Drag across five paving cells in one fast movement and choose Undo. | The trail has no gaps. Undo removes the stroke. Each color stays centered in its button. |
| Select Cranberry in an empty house, rotate a chair, hold and drag onto the floor. Cancel, then try again. | The wall and sconces change immediately. The ghost turns before placement. Cancelling leaves the room empty and releasing places one chair. |
| Walk into the house, switch to Harry, step away from the door and reload | Harry appears in the same room near the saved spot. Exit returns to the estate door. R returns to the plaza without losing Harry. |
| In a disposable profile, try Settings → Start over… and cancel with the red button, Escape, Enter and a tap outside | Each exit preserves the save. The red button starts focused. Settings can reopen immediately. |
| Open a second tab. In the first choose Erase and start fresh, then close the older tab | Only the current village resets. Graphics settings remain. The old tab warns you to reload and cannot bring the village back. |
| Start a fresh game, open the menu, close it and tap the gold quest arrow | The compact walking view shows one goal. The menu reveals tools. A short view points to the glasshouse. Tap again, walk or press Escape to skip. Reduced motion holds the camera still. |
| Enter the glasshouse, approach the planters, plant one seed, then save and reload | Only one exit prompt appears at the door. A brief tip appears by the pots. The new suggestion is Water a seed. |
| Walk behind the holiday tree, lower the view and greet a companion. Turn around, then orbit behind the estate and the rear wall indoors. Repeat with reduced motion. | The whole blocker fades to 20% over 150 ms and returns as the view clears. Both faces stay visible. Neighbouring trees stay solid. Reduced motion changes opacity immediately. Home restores the angle. |
| While blocked, open Camera, switch to Group Photo, save a picture and exit. Repeat from a held activity. | Scenery is solid from the first Camera frame through export. Returning to play immediately restores the appropriate visibility. |
| Pass a lamp in co-op, then watch an unrelated walker pass behind it. Try bedtime, the canoe and a seat at Star Lake. | The lamp clears for either player. Background walkers alone do not trigger fades. Keep the quilt, hull, paddles and occupied seats solid. |
| Turn a full circle in both directions. Twist, spread and slide two fingers in one motion. Tap the crosshair or press Home. | The view moves smoothly across the seam. Reset keeps the current room, progress and position. |
| Open the stars after paving around the old tree. | All four walkers face the village beneath the tree. Their shoes, stars and tree topper fit the photo. |
| Choose Menu → Photo or press V while walking or dancing. Drag, pinch, use the wheel, try Home and change lighting. | The village pauses. Framing resets without changing light. Tap the eye or press H to hide all controls. Tap the scene to show them again. |
| Save a photo with the grid on. Copy one on localhost or HTTPS and paste into an image editor. | Both images match the view without controls or grid. Save also works over an ordinary HTTP phone link. Closing restores play. |
| Stand by the pond and tap a point on the water. Stop, pick a lure and cast again. | The walker stands on the dock. Just one rod and float appear. A tap near the east bank selects the reeds. Cancel restores the original pose and display rod. |
| Hook at the splash, alternate reeling and easing, then inspect the journal. | The hook cue stays visible. The line connects to the float. The catch stays in 3D until the next cast. Confirm one new kitchen fish after reload. |
| Fish on both banks at the pond, Star Lake and beach. Open the journal after a catch, then cast again. Switch leaders and try reduced motion. | The model matches the named portrait. Look for the pike’s rear fin, the carp’s barbels and the tang’s honeycomb. Recasting clears the reveal. Each accepted catch adds one Fish. |
| Run `node scripts/check-fish.mjs` from a fresh checkout. Use `--dry-run` to preview. For captures, make playwright-core available to Node and add `--browser <game-url> --cdp <Blood Browser endpoint>`. Use `--cdp chrome` if WebGL fails. | Both shape tests and four fishing regressions pass. Inspect `captures/fishing/comparison.png` and the 18 landings each at 1280×720, 390×844 and 568×320. All journal rows fit and each model has its own outline. |
| Walk in profile with each leader. Change outfits, try Shuffle and Break, then sit for a Star Lake photo. Switch on reduced motion. | Elbows trail the hands, knees bend above the shoes and the plush limbs flex. Watch for sleeve gaps, hands below the floor and knees inside the slats. Reduced motion removes the extra flex. |
| Choose Menu → Dance or press B, choose Snow hop and wait for friends. Drag, pinch and twist. Double-tap, then try arrows, Q/E and +/−. Open Photo. Dance again and tap ×. | Your walker starts centered. The dance loops through camera changes. Double-tap recenters. Photo captures the pose and framing. ×, WASD and Escape return to play. With reduced motion the walker waves gently. Positions and footprints survive. |
| With music on, teleport to the living room. Wait a few beats, press B then 7, toggle Dance with family twice, then walk. Repeat with each leader. | Music starts on entry and continues through both toggles and walking. OVO starts centered behind the dancer. All four hit the balance on the same snare and return to the same beat after 12 bars. Walking restores the original positions. |
| Press B, then 8, Left and Enter. Repeat with B then 7, then drag from the centre to Break on a phone. Try each leader in the plaza and greenhouse, including a new outfit. Watch two loops. Toggle reduced motion during a turn, then walk. | 8 leaves the wheel open. Left wraps to Break. The preview shows the balance. Friends join outdoors and stay clear of the dock. In the greenhouse check the supporting hand, paw or belly at 16.45 s, the back roll and the return to standing at 23.23 s. Reduced motion gives a gentle wave. Walking restores the normal pose and position. |
| Press T and type obsrv | Observatory appears first. Enter travels there. Reopen Teleport from the menu and clear the query to see 20 choices including locked mine floors. |
| Walk to the southern shop with the striped awning and step up to the mirror | Each of the nineteen portrait buttons is clickable below or beside the mirror. Press 1–9, 0, minus, equals and square brackets, then A, S, D, F and G. Check that arrows wrap from 19 to 1. Wear an import, reload and verify the mirror and wheel agree. Turn each walker and check Kevin’s frames, Helen’s curls, Harry’s muzzle and Filippe’s brim from the side. Cancel the fitting. The wheel still shows the previous outfit. |
| Wear an outfit, choose another walker and reload the page | Each fitted walker keeps their own outfit both in play and on the wheel. The exit and both aisles stay clear. |
| Run `scripts/executable_brightwick-version` and open the phone link | Tab version matches Live. Each changed build prints a fresh link. After a failed probe, expect one warning and clean headers when links return, even for an unchanged build. |
| Reload the Tailscale link in Chrome and greet a companion | The current version appears in the tab and the game draws behind the greeting. If an automated tab reports missing WebGL2, check a fresh canvas in that browser and repeat in GPU-enabled Chrome. |
| Run `scripts/executable_brightwick-version --changelog`, then repeat with `--md` | Both exit after showing every version newest first. The Markdown preview shows headings and bullets. Piped output matches CHANGELOG.md. |
| From reset, walk diagonally forward left or right briefly, stop for a second and tap E | Left selects Filippe, right selects Harry. They stay at least 1.6 m apart, approach within 1.25 m and move slower than half Helen’s pace. Running away never teleports them. |
| Watch Filippe from behind and from the side, then greet him | Two rounded white tips fan out behind the coat. His shoulders rock, front flippers alternate and both tips lift together. The pose settles when he stops. |
| Press Esc or choose Menu → Settings, try Low through Epic, enable then disable Show FPS and reload | The counter starts off. When enabled it shows measured FPS and buffer size. Each preset changes rendering cost. Epic stays selected and the counter stays hidden after reload. |
| Return to Auto, enable Show FPS, then close with Esc | Settings shows the active preset. Under sustained load the buffer shrinks. Clean windows allow gradual recovery. Switching tabs does not trigger a quality drop. Esc during chat closes only the greeting. |
| Catch a snowball at the winter playground, strike a seam in the Lantern Mine and snap a fishing line. Then uncheck Impact shake and repeat one of them. | Each hit moves the whole scene a few pixels and settles within a quarter second; a missed catch and a landed fish are lighter. With Impact shake off, or reduced motion on, the view stays still. The setting survives a reload. |
| Open Controls on desktop and phone | − and + sit directly below Reset and Controls. The help panel opens below both rows. |
| Scroll, press + or −, or tap either zoom button repeatedly. Press R mid-zoom. | Steps blend smoothly. Scroll down to zoom in and up to zoom out. Five − taps undo one + tap away from the limits. Reset restores the starting view immediately. Reduced motion skips easing. |
| Open the page and zoom out | One tall estate with two round wings, stars and lights, bench, tree, pond, perimeter and snow appear. No pine obscures the spawn. |
| Walk south off the plaza, turn left, stop for six seconds and press R | Alternating heel and toe marks follow the turn on snow. Paving stays clear. Old prints fade and reset clears the trail. |
| Jog toward the tree, reverse quickly and circle the pond | Kevin stops at solid landmarks. Both companions move around him. Helen pauses and yields. |
| From reset, walk right until Helen is selected, stop for one second, then tap E | The prompt stays on Helen as Harry catches up. Helen greets Kevin. Close to offer the next companion. |
| Tap E or just outside the chat circle near each companion. Dismiss, then repeat | The camera moves in on two visible faces above the correct greeting. Reduced motion skips the pan. Closing restores the previous view. Nearby speakers take turns. Walking, tapping the box or pressing Escape closes it. |
| Open brightwick on Bloodstack at 412 × 698. Greet Filippe, tap the scene, then greet Harry and tap the box. | Both faces stay visible above the greeting. Other controls hide during chat. Each tap closes chat and restores the stick without moving Kevin. |
| Greet Filippe at 2560 × 1440, then on a 320 × 568 phone and in landscape | The bubble scales up on the large display. On short touchscreens the name sits between the two faces, clear of the controls. |
| Reset and hold S + D, then release | Zoom in and try a glancing push. The outline stays circular as faint glints turn with the snow. The ball follows your direction and coasts briefly. It grows off the paving, with a larger shadow and a widening blue groove edged in white. Reset clears the track and restores the original size. Push against a fence, then move diagonally to slide past it. |
| Jog from the compass to all three doors. Try cutting through the group, then run around the perimeter behind all three roofs. | Friends make way. The edges remain clear and clothing stays readable at the corners. |
| Leave a building and press P. Repeat immediately after R. | Paths starts on legal ground by your current position. Leave a stone by the outer fence and reload there. |
| Walk around both snowmen, their snowball piles and the six interior pines | Kevin and the ball stay outside their footprints. The estate paths and Helen’s circuit stay open. |
| Zoom in and circle a pine by the estate | Three rounded snow shelves sit over drooping green sprays. Brown roots flare above the ground. Only the plaza tree carries baubles. |
| Hold Q or E, then move forward | Camera rotates continuously. Up remains relative to the screen. |
| Press L twice then R | Four names appear, disappear and the party returns to spawn. |
| Switch tabs while moving and release the keys elsewhere | No catch-up burst or stale input on return. |
| Drag the stick and rotate with another finger | The party moves while the view rotates. Releasing the stick stops Kevin. |
| Run the browser check | Context loss restores the scene. Compare the four turnaround views, the front and adaptive pair and the four village captures against models-init.webp. Check lettering, accessories, shadows and overlap. |
| Compare the same zoom and orientation across visual tags | Check the version in the tab, Kevin’s close shave from all sides, unobstructed eyes, curved smiles, sweater details and paving in both close and distant views. Keep quality and buffer size identical for performance comparisons. |
| Run `node tests/compare.cjs` three times with the machine idle | Each run prints three JSON records. Check 33 steady-state draws in the original and at most 10 in the current version. Compare median and p95 batch times at each size. Investigate repeatable slowdowns. |
| Run the measurement command | Three JSON traces record callback intervals, simulation and submission time, GPU time when available, draws, triangles, drawing-buffer dimensions and quality. Inspect Chrome presentation diagnostics separately when event counts are missing. |

Use the hardware matrix and thresholds in the plan. Keep benchmark quality at zero and verify the recorded dimensions. A callback interval is only a pacing estimate. Input-to-visible latency requires event and presentation timestamps for a frame with changed pixels.

## Touch and branding

**Action** — Open the game at 320 × 568, 390 × 844, 844 × 390, 1440 × 900 and 1920 × 1080. Check both the top-left sign and the top-right hamburger. Open the camp page and check its tab icon.

**Expected** — The full cottage-and-sign wordmark stays at the top left on every viewport with the quest pill exactly beneath it. Neither clips, and the sign keeps a 44 px tap target without overlapping the hamburger. Both the sign and hamburger open the same Menu, and the Menu keeps its own wordmark. The red snowy B favicon appears on the game and camp tabs. The square B never appears inside the game.

**Action** — Run the browser script with --mobile. Inspect the 390 × 844 portrait and 844 × 390 landscape captures. Check the narrow layout at 320 × 568. Use --headless for automated layout checks when desktop windows are throttled.

**Expected** — The snow-covered sign spells Brightwick. The cottage, warm window and holly remain distinct. The sign clears the controls. A translucent ring and four direction marks surround the thumbstick below the party. Movement and orbit work simultaneously. Releasing the pad recenters it. The scene buffer stays within about 1.4 million pixels. Headless and desktop-emulated results cannot qualify physical display performance.

## Reusable preview

**Action** — From the repository root on the configured host, run `fish --no-config -c 'pns --dry-run'` and `bash -lc 'pns --dry-run'`. Then paste `pns` into a terminal.

**Expected** — Both plans select this directory in dev mode. The pasted command starts the game and prints working loopback and tailnet URLs. Stop with Ctrl+C.

**Action** — Run `pnpm pns` on a new checkout. Open the Wi-Fi URL from another device on the same non-guest wireless network, then try the tailnet URL over mobile data. Stop the preview and run `pnpm start` without edits.

**Expected** — The first start builds Wasm, skips busy ports and verifies the phone URL. All addresses return the same game. A loopback-only launch omits the Wi-Fi URL. The second start reuses the module. No repository metadata is served.

## Persistent preview

**Action** — Run `tests/service.sh` from the checkout after installing the service. Run `brightwick-url` from another directory. Check the printed addresses. Start a separate development preview with `pns`.

**Expected** — The user service and timer are enabled and active, lingering is enabled, and the served Wasm matches the build. The URL command prints the fixed port 3002. The development preview uses another free port.

**Action** — Save a Blood change and reload the local, Wi-Fi and Tailscale pages together. Run `brightwick-url --json`, then repeat without editing.

**Expected** — The first Wasm requests share a rebuild. Unchanged requests reuse the file. The map lists only verified links. The preview test uses a temporary compiler fixture to check failure, recovery and stale output replacement.

## Git production build

**Action** Run `node scripts/prepare.mjs --vercel --dry-run` and `node tests/preview.mjs`. After pushing, compare the Vercel production SHA with main and request `/brightwick.wasm` from the standalone game.

**Expected** The dry run reports verified. The tests reject changed source and binary inputs. Production is READY for the pushed SHA and the served module matches `deploy/brightwick.wasm`.

### Direct greenhouse play

Enter the glasshouse, walk forward and choose Tend flowers. Tap each 3D planter at its rim. Plant with the plus, use the water drop and wait for the harvest check. The watering can should tip over that planter and leave on its own. Reduced motion skips the pour. The marker should stay on the same pot when the screen rotates. The first flower brings out a basket. Pick Frostbell and Rose, then Aurora. Grow a turnip in a row between two flowers and pick it first for two vegetables. Arrow keys and Enter provide the same actions.

| Action | Expected |
| --- | --- |
| Plant a strawberry, pineapple, tomato and golden melon. Water each, leave the activity and return after eight seconds of play. | Each pot shows its own ripe fruit and harvest sparkles. All eight seed choices remain reachable on a phone. |
| Harvest all four. Reload the game. | The pots stay empty. The vegetable count rises by four and the bouquet stays unchanged. |

### Village stars

Lay one stone. Close the editor, verify one First stone celebration and reopen the game. Press J or choose the star in the menu. Check each of six tabs. The first path award stays filled after erasing the stone. Outdoors, the four walkers pose together before the tree. Close the view and check that they have not moved. Run the focused `achievements` Chrome check to exercise migration from a save that predates awards.

### Character gestures

Stand near a friend and tap Talk. The speaker nods and lifts one arm. Let the greeting finish, close it and take a step. Check that the two actors did not swap places or drift away. Reduced motion skips the gesture. Check the same four outfits in the tailor mirror and the wheel after changing graphics settings.

### In-store fitting

Walk into the southern shop. Choose Try on outfits. Drag on the stitched carpet, then on the small mirror. Both should turn the same dressed walker. Turn with Q and E, change swatches and check the outfit name. Escape returns the walker to their previous angle and position. Wear changes that walker alone. Repeat with both short walkers, who get a closer view. Press Archive on a selected look: its tile leaves the rail, the button becomes Unarchive and the label still shows the thumbnail. Press `Archived (1)`: the tile returns with its number and thumbnail, and a retired look adds a greyed Deleted badge. Reload and confirm the archive survived; press Unarchive to restore the tile. With nothing archived the filter says `Archived (0)` and reports that nothing is archived yet.

### Cooking at the stove

Activate the stove in the back left of the house. Pick the honey jar beside the berries. Tap the pot, watch the wooden spoon and tap the pot again when the marker is in the gold band. The table should show a stack of honey cakes. Repeat from the small red book, then choose a guest at the top of the screen and complete that order. Check that Step away and Escape both keep your ingredients. On a short screen the action should stay reachable beside the kitchen. Check mouse, touch and Space.

### Snow Ball

Run `node scripts/village-chrome.cjs URL story` and repeat with `SMALL=1`. Check four requests, skipping, return to a room, a returning save and a saved group picture that reopens from Album after reload. Run `node scripts/village-chrome.cjs URL guide` for the compass and action cues. Combine `paving greenhouse cooking decorating fishing` to earn all four favors by playing and dance under the tree. Inspect the guest and each family member above the controls on a short phone.

### Village lighting

Run `node scripts/village-chrome.cjs URL daylight` on desktop, portrait and landscape, then with `SMALL=1`. Look for blue-white snow in the morning, peach sunlight late in the day, golden windows at night, a readable walker and warm interiors. Use `SCREEN=desktop node scripts/village-chrome.cjs URL whole-day` for a complete unaccelerated five-minute cycle and photo pause. Use `saves` for two-tab protection. The clock only appears in Menu.

### Snow Market

Run `node scripts/village-chrome.cjs URL market market-walk market-all market-saves` and repeat with `SMALL=1`. These cases visit the striped stall, rotate and paint an arch, use the map, move, return, undo and reload. Inspect the interaction images for 13 shapes. A swing or toadstool stays opaque while seated. Test a side approach to the mailbox and a photo from the swing. The overview must show the trees, fences and exits. The save scenario parks one friend while another moves a well. Check for a nearby suggestion, preserved ribbon, successful Undo and a clear walk back. Use `node tests/yard.mjs` for the 24-piece plus 160-path stress case.

### Family thoughts

Run `node scripts/thoughts-chrome.cjs URL` with Google Chrome and playwright-core. From the plaza, wait for Harry’s fish cloud. Check E, direct taps, all three replies, dismissal and small screens. Walk out of range and check the cloud fades. Switch to Harry and check he has no cloud. Open the camera and check that clouds disappear.

## Five adventure previews

For a running session, follow the [five solo playtests](user/family-adventures-testing.md) and check each port. To start a session, use the five [family adventure worktrees](../plans/family-adventures.md#progress-and-ownership) to compare independent builds. Run from the primary checkout with Blood 0.0.25 on PATH and Tailscale connected.

| Action | Expected |
|---|---|
| Run `node plans/family-previews.mjs` with ports 4411–4415 free. | All five local and phone routes return their own pages and Wasm. Cross-village codes fail. Five different inventories reach the matching second player. The servers close. |
| Run `node plans/family-previews.mjs --serve` in a private terminal. Open each printed root and the matching `/kevin` and `/helen` links in disposable Chrome profiles. Use each pair's temporary code. | Each pair shares one village. Changes stay isolated from the other ports and solo saves. Compare only features implemented on that branch. |
| Press Ctrl+C after comparison. | All five servers stop and their shared test saves disappear. Solo data remains in the disposable browser profiles. |

## Private multiplayer preview

Use the [Kevin](https://bloodstack.dev/brightwick/kevin) and [Helen](https://bloodstack.dev/brightwick/helen) links on two PCs and two phones. Turn off Wi-Fi on one phone and disable client VPNs. Enter the shared code on each device. Run editing checks only in a disposable village.

| Action | Expected |
|---|---|
| Enter a wrong code on a phone while the PCs are playing. | The phone stays at sign-in and both PCs retain control. |
| Open /kevin and /helen on separate PCs and walk toward each other, reverse and stop. | Each remote walker, label and shadow move smoothly together and stop without drifting. Settings shows Shared village. |
| Stop, wait one second, then open /kevin on a phone. | Kevin resumes at his last safe position. His PC reports another device took control. Helen can still walk. |
| Repeat with /helen on another phone. Reload Kevin on his PC without entering the PIN again. | Each transfer affects only the named walker. |
| Open Paths as Kevin, select Erase and close it. Helen opens Paths, selects Paint and closes it. Reopen Paths as Kevin. | Helen sees Erase and Kevin sees Paint. Neither gets a stale-save warning. |

### Wisteria estate

1. Use a copy of a layout 4 village. Compare items, bouquets, outfits, progress and paving before and after two reloads. Check for packed pieces at the stall. Make room, unpack one and undo. Restore a trip and leave it with the original leader.
2. From the plaza count two, three and two upper sashes on both upper floors of the center. Check six lower windows, an amber fanlight, dark door, both round wings and four smoke origins. Compare noon with dusk. Orbit at the steps and around the returns. Check portrait and landscape framing at 320 × 568 and 568 × 320.
3. With each leader, visit both halls, all four round rooms and the telescope. Approach every opening from both sides. Switch leaders in each room, reload and use the return opening. Check that a held key cannot bounce you back. Read from both rugs and return to the same position. Check planting, harvesting, cooking, decorating, bedtime and swimming.
4. Walk southwest to the greenhouse and the separate market. Walk south past the holiday tree and around to the awning, wear a coat, then return through the same fence opening. Try walking through the boundary elsewhere. Take the gold arrows east and north to the forest and walk home.
5. On two clients meet upstairs, separate, reload and rejoin. Verify peer shadows, shared bedtime and independent home checkpoints. Repeat on reduced motion.
