# Brightwick audio gauntlet

Keep the audio from `b50285f`. Neither candidate cleared validation. This review changes no game files and needs no migration or rollback.

- [x] Compare 19 delivered Blood Sound loops with two gain policies.
- [x] Check the 36-cue bank and compare footstep timing and variation for Kevin, Helen, Harry Pawter and Filippe.
- [x] Verify rejection cases independently and rerun `node tests/audio.mjs` on the retained game.

Two isolated workers had up to three trials each. Stop after two consecutive misses or at the target. Require validation before adopting a change. These are signal measurements and simulated playback events. No listening panel or device listening test was conducted.

## Music

The shipped mean absolute error from −22 LUFS was 0.568 LU across all 19 tracks, with seven outside ±0.5 LU. Beach was 1.60 LU quiet. On the 15 tuning tracks the shipped error was 0.599 LU. An exploratory pass saw all original levels before the split, so the four reserved tracks alone could not establish independent validation.

Require reductions of 0.30 LU in mean error and 0.50 LU in worst error. Keep true peak at or below −1 dBTP, no clipping, duration within 50 ms and the summed absolute left and right boundary jumps at or below 0.01. Both trials improved level accuracy but failed that last condition. Trial 1 missed in dining. Trial 2 missed in dining and tent. Stop after two misses. No winner advanced to the independent mono check.

Each trial cell gives integrated LUFS and boundary jump. Reserved cells have no trial score.

| Loop | Shipped LUFS | Target −22.0 | Target −22.1 |
|---|---:|---:|---:|
| outside | -22.54 | -22.01 / 0.00189 | -22.11 / 0.00788 |
| greenhouse | -22.50 | -22.01 / 0.00064 | -22.11 / 0.00057 |
| house | -22.50 | -22.00 / 0.00111 | -22.10 / 0.00141 |
| boutique | -22.50 | reserved | reserved |
| forest | -23.02 | -22.00 / 0.00436 | -22.10 / 0.00063 |
| tent | -22.59 | -22.00 / 0.00195 | -22.10 / 0.01253 |
| backyard | -22.46 | -22.01 / 0.00149 | -22.11 / 0.00169 |
| bedroom | -22.53 | -22.05 / 0.00357 | -22.05 / 0.00357 |
| lake | -22.51 | reserved | reserved |
| mine | -22.55 | -21.98 / 0.00404 | -22.09 / 0.00642 |
| dining | -22.48 | -22.00 / 0.01663 | -22.10 / 0.01018 |
| drawing | -22.39 | -22.00 / 0.00017 | -22.09 / 0.00002 |
| landing | -22.30 | reserved | reserved |
| reading | -22.50 | reserved | reserved |
| observatory | -22.49 | -22.00 / 0.00014 | -22.11 / 0.00010 |
| town | -22.45 | -22.00 / 0.00040 | -22.22 / 0.00036 |
| beach | -23.60 | -22.09 / 0.00001 | -22.14 / 0.00022 |
| bathroom | -22.39 | -22.01 / 0.00133 | -22.11 / 0.00142 |
| dance | -22.49 | -22.00 / 0.00257 | -22.10 / 0.00566 |

Mean tuning errors were 0.013 and 0.109 LU. To reproduce, use the folded, faded 48 kHz source from `scripts/render-audio.py`, peak-normalized to 0.6. Encode from that source at 96 kbps and 32 kHz with libmp3lame. Measure the MP3 with FFmpeg loudnorm JSON input_i and input_tp. Adjust gain in dB by the smaller of target minus input_i and −2 minus input_tp. Stop within 0.2 LU with peak at or below −2 dBTP, below 0.05 dB adjustment or after four encodes. Decode stereo float PCM at 48 kHz and sum the absolute first-to-last differences per channel. The measurement includes codec behavior and does not establish audible clicks.

## Effects

Require an eight percentage point gain with no lost checks. Replay 18 seconds of movement at 5.2 or 10.4 units per second through the mixer mock in `tests/audio.mjs`. Exclude the first 1.5 and final 0.5 seconds. Use a fresh mixer per route. The simulation uses 60 Hz motion ticks and caps each frame at 100 ms. Sand and snow both use gain 0.32, with fixed surfaces at 0.16. The baseline was rerun after correcting the simulated clock units and sand expectation.

| Steps per second | Shipped | Speed-based stride | Added shuffle and pitch variation |
|---|---:|---:|---:|
| Walk 60 fps | 3.69 | 3.62 | 3.62 |
| Walk 144 fps | 3.62 | 3.56 | 3.56 |
| Walk 30 fps | 3.75 | 3.56 | 3.56 |
| Walk 15 fps | 3.75 | 3.50 | 3.50 |
| Jog 60 fps | 3.69 | 4.75 | 4.75 |
| Jog 24 fps | 3.44 | 4.69 | 4.69 |
| Jog 12 fps | 3.00 | 4.69 | 4.69 |

The original passed 22/26. Jogging missed the cadence band, consistency and jog-to-walk ratio. Snow repeated a short pattern. Trial 1 carried distance between steps and set stride to 0.7 plus 0.15 times speed, clamped to 0.85–2.3. It scored 24/26 with the original smoke test. The worker extended sand and pier movements from 1.0 to 1.2 units, producing 25/26 and then 26/26 with shuffled clips and pitch variation. Those scores are not comparable to the original. Replaying the original sand check against trial 2 failed. Discard both changes, including the test edits.

The reserved route walked for two seconds, made ten 80 ms turns of 2.6 radians, paused for half a second, jogged for two seconds, jumped by (6, −2) and walked for two seconds. Compare steps per unit at 60 and 12 fps over the interval from two seconds through half a second before the end. Divide the absolute difference by the mean. Variation fell from 20.9% to 10.4%, still above 8%. The original passed 5/7 and trial 2 passed 6/7. Both passed idle, teleport, turn, leader and low-frame-rate checks. Only trial 2 passed snow variety. Stop after failed validation. The original periodic snow pattern and frame-rate sensitivity remain.
