# Notes — one-page maps of game systems, mechanics, progression and economy

Source: https://x.com/1DavidNorman/status/2138721824376512559

## 01 — Index systems before choosing pages

- The harbor loop runs from mill to shipyard to fleet to new port. (01)
- The port sends a new supply route back to the mill. (01)
- Each row names a rule, its recipient and a question. The developer selects A and C while B and D stay indexed. (01)

Brightwick action: Index camp, fishing and Snow Ball rules. Give each output a named reader or mark it local. (01)

## 02 — Give one reader one decision

- The dated mail route asks a level designer whether the pilot can reach the lighthouse. (02)
- The three legs cost two, three and one fuel units. (02)
- Five units strand the pilot at Harbor. Six allow arrival with zero left. (02)

Brightwick action: Ask a tester whether supper is required for sleep. Compare two pitched-tent states differing only in whether a dish was served. (02)

## 03 — Plot prerequisites against elapsed time

- Read up for later milestones and across for parallel choices. Times are estimates. (03)
- Farming, fishing and forestry branch at 30 minutes and reunite for a relief fleet at hour four. (03)
- An hour-one boat promise fails because planks arrive at hour two. The chart places boats at hour three. (03)

Brightwick action: Draw separate sleep and supper branches from tent pitching. Flag any arrow that makes fire a prerequisite for sleep. (03)

## 04 — Choose the diagram by the question

- A flowchart checks for oil. A storyboard shows the lamp filling and the beam appearing. (04)
- A route aligns pier, channel and beacon with minutes. A resource diagram follows one unit of oil. (04)
- The matrix shows that a brass key opens the cargo lock and has no effect on the beacon. (04)

Brightwick action: Compare a recipe grid with a camp storyboard. Ask which lets a reader identify every dish available with berries alone and a lit fire before serving. (04)

## 05 — Show the blocked control and its recovery

- The pencil sketch circles the lantern and crosses out a button. (05)
- Seven occupied slots plus two exceed eight. Storing the rope brings the preview to exactly eight. (05)
- Confirmation counts the lantern once. A second tap leaves the meter at eight. (05)

Brightwick action: Mock up Berry oats before and after adding the missing nut to a lit, unserved camp with berries. Check that only the second state enables it. (05)

## 06 — Trace the value that changes the next turn

- A whistle makes the sky fox check its energy. (06)
- Fetching spends its one energy and adds one bond point. (06)
- On the second whistle it curls up. Feeding restores energy while bond stays at one. (06)

Brightwick action: Trace two completed tent sleeps from daytime. Expect night then morning, with no phase change from an intervening cancellation. (06)

## 07 — Keep the starting point through every exit

- Town hub, quick play and editor share one lens quest but retain different origin letters. (07)
- Win, fail and cancel each read that letter to restore the appropriate screen. (07)
- Only a first win from A or B pays. An editor win preserves the draft and skips payment. (07)

Brightwick action: Start Camp outdoors and in the entrance hall via Menu. From each origin, test Return home (G) immediately and again on a separate trip after reload. Check that outdoor starts restore the saved outdoor position and hall starts restore the same safe hall spot. (07)

## 08 — Match objectives to places and check the way back

- Five numbered acts match the map. The fountain clue has its own optional letter. (08)
- The cottage holds the only key outside the locked gate. (08)
- Using the key leaves the gate open for the return from the observatory with the lens. (08)

Brightwick action: Number the forest fork, Star Lake entrance and both banks on a route sketch. Verify a reader can trace either bank back to the forest without a seating stop. (08)

## 09 — Align travel times with shared landmarks

- Each route has a row showing estimated leg times and running totals. (09)
- The tunnel reaches the wall in four minutes without rope. The lodge path arrives in seven with rope. (09)
- The lodge route takes ten minutes to the flag. Moving rope to camp would let the tunnel route finish in seven. (09)

Brightwick action: Time both frozen-pond trails to the same pitch site. Mark the first wood pickup on each and flag any route requiring backtracking for firewood. (09)

## 10 — Compare choices from an identical start

- Both towns begin with two homes and one pier at minute ten. (10)
- At minute thirty one builds a sawmill and one plants wheat. Their hourly outputs at minute sixty are six planks and eight loaves respectively. (10)
- Trading two planks for four loaves each hour covers both towns’ needs and leaves two planks at the mill. (10)

Brightwick action: Compare sausage and tofu trip fixtures at packing, lighting and serving. Hold forage constant and flag any difference in available recipes. (10)

## 11 — Pair tutorial actions with visible responses

- Six frames divide an estimated 30 seconds. Each puts the input above the fox’s response. (11)
- The first throw uses a marked target. The later gap tests aiming without a marker. (11)
- The guide asks where players tap first and replaces estimated times with observations. (11)

Brightwick action: Storyboard the pond’s first cast through landing. Ask a new reader to identify the hook moment on a second sequence with the explanatory captions hidden. (11)

## 12 — Measure reaction time from the visible warning

- The sentry hits at a center distance of three meters or less. (12)
- At 60 frames per second, a 12-frame delay leaves 18 frames to run before frame 30. (12)
- The scout reaches 3.2 meters by frame 30. Checking at frame 27 instead catches the scout exactly on the boundary. (12)

Brightwick action: Test pond input one millisecond before, at and after `biteUntil` in `web/fishing.js`. Compare pressing before versus after the clock update at each timestamp. (12)

## 13 — Track supply, transport and storage separately

- The camp cuts six logs per hour, but the cart delivers only four to the mill. (13)
- With trade off, the empty 12-log depot gains two per hour and fills in six hours. (13)
- Stopping the cart cuts local mill input to zero and fills the depot in two hours. (13)

Brightwick action: Reconcile a shared fish stack across one landing, one cancelled cooking attempt and one completed fish dish. Expect changes of +1, 0 and −1. (13)

## 14 — Distinguish intentional gaps from missing designs

- The matrix crosses coast, pines and snow with scout, carrier and guardian roles. (14)
- The pines deliberately lack a guardian for safe practice. Snow still needs a pack carrier. (14)
- Sea and leaf hares both mark caches. The snow hare spots ice cracks. (14)

Brightwick action: Propose a rotating camp supper storyboard. Kevin and Helen, husband and wife, split wood and tend the fire respectively. Harry Pawter the teddy bear gathers berries and Filippe the seal finds nuts. Let any of the four lead and check all four contributions in every version. (14)

## 15 — Check action order and undefined outcomes

- Rows name spells and columns identify active spells or objects on the tile. (15)
- Fire on ice produces water. Ice on fire produces smoke. (15)
- Wind cannot target raw fish. Wind on ice changes nothing. Ice on wind still needs a rule. (15)

Brightwick action: Cross split and light with unsplit, split and lit camp states in `web/camping.js`. Check both orders and confirm rejected actions preserve state. (15)

## 16 — Separate cumulative thresholds from spending

- Each lesson adds one point to its own campus. (16)
- College starts at four and academy at ten. Advancement preserves the total. (16)
- Ten points grant one annex slot. At eleven the chosen forge still occupies the only slot. (16)

Brightwick action: Test `web/snow-ball.js` restore with three unique favors, four, then four plus a duplicate. Expect party acknowledgement to survive only the last two cases. (16)

## 17 — Merge recipes only when future choices match

- Nine ordered dye pairs yield six moth designs arranged in a triangle. (17)
- Red then blue and blue then red both produce violet moths that can visit night flowers. (17)
- A hypothetical red-first heat bonus would separate the two because only one could cross lava. (17)

Brightwick action: Compare berry-first and nut-first camp saves after reload. Group them in a recipe chart only if both retain the same discoveries and dish choices. (17)

## 18 — Trace a rule change across linked pages

- The overview links mill, shipyard and fleet. Port unlocks remain in the index. (18)
- Four planks per hour for four hours yield two boats at eight planks each, short of three. (18)
- With enough logs, mill capacity and instant assembly, six logs per hour yield three boats by hour four from an empty yard. (18)

Brightwick action: Trace a single fish from landing through kitchen use to Snow Ball credit. Verify that spending the last fish preserves the recorded favor after reload. (18)

## 19 — Review the page without coaching

- A fresh reader traces the route while the reviewer records the first hesitation. (19)
- The draft puts the key behind its own locked gate. Changing the arrow cannot repair that route. (19)
- The revision moves the key to the cottage and marks the gate as staying open. Both drafts ask for the same round trip. (19)

Brightwick action: Give a fresh reader the camping guide alone. Ask what happens after cancelling a daytime nap and record the first uncertain step before offering help. (19)

## Applying this here

- `docs/user/camping-testing.md` covers both trails and sleep without supper. It lacks comparable trail times and wood locations. (03) (09)
- `docs/contract.md` separates trip pickups from lasting journal discoveries. A departure-by-reload table would make that distinction testable at both origins. (07) (17)
- `docs/smoke-tests.md` covers the splash and landing. The exact hook cutoff in `web/fishing.js` still needs a timing diagram. (11) (12)
- `docs/user/brightwick-2.8.0.md` explains shared fish and cooking. It leaves the effect of an empty stack on village progress unstated. (13) (18)
- `docs/smoke-tests.md` follows four favors to the Snow Ball. A linked map could show why `web/snow-ball.js` accepts fishing records even after the fish is gone. (16) (18)
