# Paddles separate from the family on Star Lake

Run the canoe scene through push-off, a turn, the wave and the final photo.
Watch where each paw or flipper meets the shaft and where each blade meets the water.

## Investigation

On 15bc3ae the canoe and Star Lake tests passed. At 6 seconds Harry's paw
centres were 0.594 and 0.521 metres from the shaft. Both blade tips moved
0.313 metres in the 10 ms before push-off. At 20 seconds one tip was still
0.286 metres below world zero. During the wave only Filippe's right arm
changed among the two paddlers, even though Harry answers the greeting.

The seated matrices replaced the boat heading with a bench pose. The paddle
rotated about a separate world-space grip and the arms followed another
clock. A height-only check could pass with the blade on the wrong side.
The shared incident search for canoe paddle rotation and shaft grip is
blocked by unrelated backup and terminal ledger errors. The local swim
motion tests provide a working example of measuring joint attachment.

## Resolution

The regression failed first on the missing wave and then on grip separation.
Each shoulder now constrains one point on the same rigid shaft. The hull
carries the entire pose. Harry briefly releases his left paw to wave, then
regrips. The other three contact points remain attached. Blade entries drive
the rings and sound. Both paddles rise before the final photo.

Run `node scripts/check-canoe.mjs` from a checkout with matching release
inputs. In 2,001 samples at 10 ms intervals, grip error remained below
0.001 mm. Peak tip movement fell to 0.02964 m per interval. The shaft
centre cleared the rail by at least 0.037 m. All 18 entries had a matching
slosh cue. Both final blade tips were above 0.78 m. The 60-script suite
passed on the scoped build.

## Playback check

Blood Browser 0.1.14 exposed WebGL2 over CDP but returned WebGL 1285
(out of memory) on the first 1280×720 draw on Low and High at 0 ms. No frame
was accepted. The incident lookup for WebGL 1285 hit the same ledger errors.
Chrome drew all 27 comparison frames on Low without a GL error. The first
ending held the paddles too low behind the shore party. The new upward
angle assertion failed before the lift and passed after it. Chrome repeated
all 27 frames on High at 1280×720, 390×844 and 568×320. This checks the
scene in browser viewports. Physical device performance remains unmeasured.

## Shoe clearance

The controlled playback revealed that the bench leg angle placed Harry's
shoes across his lower grip. The first measurement reused a variable name in
the probe. After removing the duplicate, the right shoe came within 0.72 mm
of the shaft centre at 2,680 ms, inside its 15 mm radius. Check the dressed
shoe vertices directly and tuck his feet down inside the canoe.

The new shoe check failed before changing the leg angles. Turning the
seated legs towards the centre and lowering the feet left at least 26.5 mm
between the default shoe vertices and the shaft centre in 40 ms samples.
The full grip and clearance checks then passed.

## Deployment

Vercel reported f8ff4e2 ready. Chrome rendered all 27 controlled frames
from the production host. A simultaneous build occupied the requested
preview port. The first probe correctly rejected a different runtime.
Using the actual port printed by the server verified all nine files on
each of the three local routes. The incident lookup remained blocked by
the same pre-existing ledger issues.
