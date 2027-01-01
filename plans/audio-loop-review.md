# Listening gauntlet

Compare the shipped mix at 7cca30b with isolated playback treatments. An exploratory re-encode missed the seam limit and did not complete Beach. Discard it. Restart from the delivered files with these rules fixed before evaluating playback treatments.

## Decision rules

- [x] Keep original clips, note timing, room assignments, cue routing and whole-loop duration. Use matched playback examples, listening at the same volume on the same device. Keep either version independently for music and effects.
- [x] Music trial 1. Soften the first and last millisecond of decoded audio. Require at least 80% less mean absolute endpoint jump, each stereo sum under 0.002, no sample change outside the edges and no increase in peak. A small measured jump alone does not establish an audible click.
- [x] Music trial 2. Reduce dips during the existing 650 ms room transition using equal-power curves. Compare 100 ms midpoint RMS with the mean power of both inputs there. Require at least 1 dB less mean absolute deviation, no case worse by over 0.5 dB and peaks below −1 dBFS.
- [x] Effects trial 1. Keep step times, count and the four leaders' pitch groups. Shuffle each set of variations without immediate repeats and vary pitch within 2.5%. Require zero adjacent identical clips, balanced counts within one use, no exact repeating clip/pitch pattern of 2–10 steps over 30 comparisons, at least 50 percentage points fewer periodic cases. No added steps, cadence changes or clipped samples.
- [x] Tune on all loops at 48 kHz, forest to beach and house to town, snow and sand with Kevin and Helen. Reserve a separate 44.1 kHz decode, lake to greenhouse, bedroom to outside, and two other leader/seed combinations for one final comparison. Stop at the target, three trials per category or two misses. Never tune on the reserved results.
- [ ] Blind vote on three pairs per category. Randomize A and B independently, match integrated loudness within 0.2 LU, and hide identities until voting ends. Judge joins by a less audible tick or pause, transitions by steadier volume without a swell, and footsteps by less obvious repetition without a new distracting pitch or timing change. A tie means no clear preference. Require two wins and no loss per category, plus all technical checks. Otherwise retain the original. Do not infer taste from meter results.

## Evidence

All three treatments met their technical targets on the first trial. No further tuning. Each of the 19 decoded tracks had a zero endpoint jump in both comparisons. The mean stereo sum fell from 0.001748 at 48 kHz and 0.001746 at 44.1 kHz. No samples outside the outer millisecond changed.

| Room change | Original midpoint error | Equal power |
|---|---:|---:|
| Forest to beach | 2.95 dB | 0.03 dB |
| House to town | 3.29 dB | 0.29 dB |
| Lake to greenhouse, reserved | 2.81 dB | 0.14 dB |
| Bedroom to outside, reserved | 3.05 dB | 0.06 dB |

The snow and sand sequences for all four leaders had an exact short period originally. None did after shuffling and varying pitch. Each sequence used 40 steps at the original 16-frame interval at 60 fps. No adjacent duplicate clips or clipping occurred. This test isolates repetition and does not claim a fix for frame-rate sensitivity. Other one-shot effects were left alone.

The six pairs differ by at most 0.01 LU within each pair. The dining join, two room changes and three walks represent these treatments. The listening test does not measure timing under CPU load, device-specific MP3 decoding or the full gameplay mix.

## Replay

Use Python 3 with NumPy and SciPy, FFmpeg with loudnorm, and a fresh output directory. From the checkout run `python3 scripts/audio-review.py /tmp/brightwick-listening`, then serve that directory with `serve-web static --tailscale --dir /tmp/brightwick-listening`. The generator creates 12 WAVs and a standalone player. It exits on a failed check. Keep generated audio outside the repository.

The player saves randomized assignments and responses in browser storage. A fresh browser profile starts a new ballot. All twelve WAVs completed playback in muted Chrome at accelerated speed. A scripted ballot verified vote gating, ties, scoring and reload persistence. Blood Browser could load the player but its WAV playback failed. Scripted votes are excluded from listening evidence.

**Retained version** — original music and sound effects. Listening votes are still pending. The technical results qualify candidates for comparison, with no claim of audible preference. No game deployment or data migration is needed to roll back this review.
