# Family adventure playtests

## What players could see

A desktop and phone-size Chrome pass caught controls appearing early, shoes through a quilt and a rock hiding the leader. With two signed-in players, a pass could miss the moving walker and a late join could strand the second walker in an expired expedition. A lake catch could appear before confirmation. Choosing another angler could stop the first frame before either cast.

The checks used disposable villages. The private village had not been upgraded. No player data recovery was needed.

## Fixes and checks

| Reproduction | Cause and repair | Evidence |
|---|---|---|
| Start a swim or bedtime and check the first frame. | Grid styling overrode the hidden attribute. Set the completion buttons’ display explicitly. | Chrome showed only Close at the start and halfway through. Replay and Done appeared after 10 seconds in bed or 15 at the pool, with Photo after the swim. Each save recorded completion. |
| Look at the sleeping family and mine from phone layouts. | The resting parents extended through the curved quilt. The hammer crossed Helen’s face and the rock hid Filippe. Lower and fold the resting poses, separate the miners and move the tool arc. | Mesh profile and projection checks failed first. Chrome then showed four faces above a continuous quilt, and clear faces at 320 × 568 and 568 × 320 around the rock. |
| Move from x=10 to x=3 and pass. | The host kept the original passer coordinates. Validate the sender and range, refresh the origin during movement and stop on departure. | The old shared ball started at 10. The moved-passer regression now agrees with solo. |
| Join from an out-of-date Camp prompt after the other walker returns home. | The old flow entered the forest with a null trip. Reserve a place against the observed trip before travel. | An expired join stays home. A valid participant remains on the trip across the other player’s exit and a host restart. |
| Choose Harry and Filippe to fish from opposite banks. | Rod parts stayed on the temporary leader frame. The net tried to append to a missing list. Return the parts to the drawing frame. Wait for the host before displaying a catch or journal entry. | The rejected-catch and first-frame tests failed first. Two Chrome sessions then landed 433 g and 530 g fish. The shared bag gained exactly two. |

Run `node tests/adventures-browser.mjs` after building to repeat paired casting and the same-seam race. The latter held both first strikes at the same stage. One player finished the seam and the village collected exactly one copper. The timed landing and sleeping screenshots were separate playtests. Physical phones and delayed mobile connections remain manual checks.

## Test setup

The first detached preview did not start. The terminal multiplexer used fish and the command used Bash syntax. An explicit Bash launch served all five villages. All fifteen PC, Wi-Fi and Tailscale URLs matched the intended HTML, Wasm and activity module. A fishing probe also timed out waiting for a zero-size wrapper to become visible. Waiting for its bite attribute on the attached element allowed the keyboard action to proceed.

The incident lookup returned transform scaling, backtesting, browser probe, shell transport and media acknowledgment guidance. Those examples did not explain the game’s mesh, network or timing defects. Keep the regressions with the game.
