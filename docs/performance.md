# Brightwick performance evidence

The release gate is open. These runs measure Chrome on the available GTX 1070. They do not qualify the integrated GPU, mobile or high-refresh targets.

## Fitted outfits

The comparison uses the same camera, light, positions and outfits. The original is on top in each pair. Look for the folds in Kevin’s red jacket, the hem of Helen’s purple skirt, the weave on Filippe’s pullover and the padded seams on Harry’s vest. Zoom in to see the difference.

[9 AM](images/outfits-0.webp) · [5 PM](images/outfits-100.webp) · [11 PM](images/outfits-175.webp)

![Original group photo above the updated fitted outfits at 9 AM](images/outfits-0.webp)

### Measured performance

Matched Chrome 159 runs used a GTX 1070, WebGL2, 4× MSAA, Epic at 1280 × 720 and the in-game Group Photo camera. Each build had three 60-second runs with five seconds of warm-up per run. The order alternated between pairs. The scene followed the same orbit with the simulation frozen. The table shows the median of the three runs. The 1% low is 1,000 divided by the mean of the slowest 1% of callback intervals in milliseconds.

| Metric | Original | Fitted |
|---|---:|---:|
| FPS | 59.29 | 59.17 |
| 1% low FPS | 27.32 | 25.40 |
| Median frame time (ms) | 16.70 | 16.70 |
| p95 frame time (ms) | 16.80 | 16.80 |
| p95 CPU submission (ms) | 0.40 | 0.40 |
| p95 GPU timer (ms) | 15.92 | 16.22 |
| First synchronized draw (ms) | 546.7 | 740.3 |
| Encoded resources (MiB) | 3.81 | 5.23 |
| JS heap (MiB) | 4.24 | 6.48 |
| Peak draws | 9 | 10 |
| Peak triangles including feedback | 81,894 | 83,404 |
| Added cloth arrays (MiB) | 0 | 22.69 |

The fitted version kept the same p95 frame time. Its median FPS dropped by 0.12 and the 1% low dropped by 1.92 FPS. First draw took 194 ms longer by the median. Startup ranged from 520 to 1,597 ms on the original and 629 to 747 ms on the candidate. The candidate fetched 1,471,808 fabric bytes across the fallback and five of 16 page bundles. Its 96² feedback pass added one draw on sampling frames. The full market geometry test still measured 97,304 triangles before auxiliary passes.

Loading covers module import, model and sheet transfer, decode, renderer creation and a synchronized first draw. Each context disables HTTP caching. Later detail pages stream as needed. Browser and GPU process caches can still affect startup. Transfer counts are encoded resource body sizes. The JS heap sample is taken at the end of each run. The cloth allocation describes the two texture arrays including mipmaps. Neither measure is whole-process memory. Browser GPU queries include scheduling effects. These results do not establish phone performance.

### Reproduce

Archive `web/` and `deploy/brightwick.wasm` at `039d2d0` with `git archive` into `captures/pbr/original`. Copy that archived Wasm into its own web directory. Use the project’s static server for each web directory on separate ports. With playwright-core available to Node, Chrome and ImageMagick installed, run `node scripts/benchmark-outfits.cjs <original-url> <current-url> 60 3`. Use URLs ending in a slash. The runner checks the served build, writes the paired images and timing JSON to `captures/pbr/`, and rejects WebGL errors or an empty detail cache. Only the three lossless comparison sheets are included here. For the selection and visual checks see the [plan](../plans/pbr-models.md) and [smoke tests](smoke-tests.md).

## Auto graphics v1.1.5

Chrome on the GTX 1070 at 2560 × 1440, default spawn view. Sample animation callback timestamps for ten seconds after five seconds of warm-up. One matched headless run per mode used the same release module. The previous build (e4d959d) averaged 49.4 FPS with 16 intervals above 33.4 ms. Auto averaged 48.8 FPS with 12 such intervals, including a 433 ms gap. It started on High, reached Low around five seconds, tried Medium again and returned to Low.

| Preset | Buffer in this run | Rendering changes | Average FPS |
|---|---|---|---:|
| Epic | 3200 × 1800 | 2048 shadow map, 1250 flakes, 18 smoke particles per chimney | 43.3 |
| High | 2560 × 1440 | 470 flakes, 9 smoke particles per chimney | 48.8 |
| Medium | 1758 × 989 | 1024 shadow map, fewer distant trees | 45.3 |
| Low | 1109 × 624 | Smaller buffer and simpler pond ripples | 47.0 |

These runs did not sustain 60 FPS. Lower pixel counts alone did not prevent stalls. The CPU-only simulation kept pace in a separate check. Physical phone and high-refresh performance remain unmeasured.

Auto ignores a second of warm-up after changes. Each second it checks for fewer than 55 FPS or over 10% missed refreshes. It drops two presets near half refresh rate. Clean windows permit upgrades, with failed probes doubling the delay up to a minute. Epic can try 10% resolution increments within the pixel and power limits. Manual presets disable adaptation.

## Winter courtyard promotion

The integrated v1.0.14 game at 139865b includes the slower companion approach. Its rendering and simulation are unchanged in v1.1.0. Five full-quality comparisons with v1.0.0 used the paired method below. These are the medians of each run’s median and 95th percentile, in milliseconds per frame within a batch.

| Buffer | Original median | Winter median | Original p95 | Winter p95 |
|---|---:|---:|---:|---:|
| 2560 × 1440 | 0.800 | 0.694 | 2.050 | 2.081 |
| 780 × 1688 | 0.344 | 0.331 | 1.969 | 1.819 |
| 1688 × 780 | 0.387 | 0.356 | 1.656 | 1.663 |

Median time improved in all 15 pairs. Desktop and landscape p95 rose by 0.031 and 0.007 ms respectively, with individual runs moving in both directions. Portrait p95 improved in all five runs. The full mesh fell from 99,796 to 99,400 triangles. The steady draw peak fell from 33 to 10 with footprints active.

As a separate pacing check, run each build through four 150-frame views after 90 warm-up frames, advancing one simulation tick per animation callback. Use spawn, wide orbit, close orbit and front portrait at 2560 × 1440. Run original, winter, winter, original to limit order bias. With GPU timers enabled, winter recorded 57.8 and 58.3 callbacks/s versus 57.1 and 57.5 originally. GPU query p95 was 26.7 and 28.6 ms versus 37.7 and 32.2 ms originally. Browser scheduling affects these asynchronous queries. No WebGL errors occurred. Phone-size buffers on this GPU do not measure a phone’s presentation rate.

One short integrated smoke test reported 97.4 ms at p95 from key dispatch to the callback after movement. A matched check used the same W/S sequence and reset on both versions, outside conversation mode. Two passes of 48 measured inputs per build at 1440p gave 32.2 ms median and 51.1 ms p95 for winter, against 35.6 and 59.5 ms originally. These times exclude physical key delivery and display scanout.

## Woodland cutouts v1.0.13

Only the two pine groups can discard pixels. The full mesh uses 99,400 triangles. The same paired test as v1.0.10 measured these medians over three runs of the rendering trial, before integrating the conversation camera and Helen’s approach behavior.

| Buffer | Original median ms | Trial median ms | Original p95 ms | Trial p95 ms |
|---|---:|---:|---:|---:|
| 2560 × 1440 | 0.800 | 0.700 | 2.069 | 2.163 |
| 780 × 1688 | 0.350 | 0.319 | 2.075 | 1.981 |
| 1688 × 780 | 0.387 | 0.356 | 2.044 | 1.819 |

Steady draws peaked at 10 instead of 33. Desktop p95 rose by 0.094 ms in this sample. Recheck with the integrated game before promotion.

## Joint batching v1.0.11

The same comparison now checks a maximum of ten draws after the shadow bake. The four walkers use one indexed draw instead of 24. The first paired trial measured median times of 0.606, 0.325 and 0.356 ms at the three sizes below, against 0.700, 0.369 and 0.387 ms originally. The normal game no longer queries a GPU timer. The Chrome benchmark explicitly enables it and verifies both paths. A fresh shadow map at startup or after a quality change can add five draws.

## Winter courtyard v1.0.10

Run `node tests/compare.cjs` from a checkout with tag v1.0.0, Google Chrome, playwright-core, Git, tar and the Blood build tools. The test builds the original in a temporary directory, prepares the current checkout and alternates both builds at full quality. Each run measures 192 batches of 16 frames after eight warm-up batches. The four views are spawn, orbiting overview, close orbit and the portrait lineup. A one-pixel readback waits for rendering to finish before switching builds.

Median of three runs on the GTX 1070, in milliseconds per frame within a batch. Both builds peaked at 33 draws after warm-up.

| Buffer | Original median | Winter median | Original p95 | Winter p95 |
|---|---:|---:|---:|---:|
| 2560 × 1440 | 0.719 | 0.688 | 2.281 | 2.162 |
| 780 × 1688 | 0.350 | 0.337 | 2.056 | 2.056 |
| 1688 × 780 | 0.350 | 0.344 | 1.912 | 2.006 |

The full mesh uses 98,088 triangles versus 99,796 originally. Landscape p95 varied across runs and rose by 0.094 ms in this sample. Repeat the paired check before promotion. Two separate 600-frame 1440p runs recorded 55.8–58.2 animation callbacks per second versus 56.9–57.7 originally. Neither measurement establishes presented FPS on a phone.

## Environment and method

Ryzen 5 5500, GeForce GTX 1070, Linux, hardware-accelerated Google Chrome via ANGLE OpenGL. Three 120-second samples after five seconds of warm-up each. The test held the drawing buffer at 2560 × 1440 with maximum quality. It exercised overview, orbit while jogging, close movement, pond navigation and reversals in 24-second segments. The steering script is open loop for most of the route. Contact with a collider can change the exact path. It does not guarantee a complete tour alongside Helen.

The samples used the 3967237 browser code, before back-face culling and the smaller instance uploads. See scripts/chrome.cjs for reproduction. The native linker fix left browser memory exports unchanged.

| Run | RAF/s | Estimated misses | p99 interval | Worst | p95 simulation + input | p95 submission | p95 GPU | Peak draws | Peak triangles |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 31.21 | 47.88% | 116.7 ms | 1000.1 ms | 0.2 ms | 0.3 ms | 7.74 ms | 33 | 94,252 |
| 2 | 39.69 | 34.38% | 83.3 ms | 1000.1 ms | 0.2 ms | 0.4 ms | 6.62 ms | 33 | 94,012 |
| 3 | 4.33 | 92.79% | 1000.1 ms | 1000.1 ms | 0.2 ms | 0.3 ms | 4.81 ms | 33 | 94,012 |

Chrome trace events included duplicate timestamps. Run 1 recorded 3,736 presentation events over only 92.74 seconds and 3,560 dropped events. Run 2 recorded 4,774 presentation events over 118.85 seconds and 2,504 dropped events. Run 3 recorded 422 presentation events and 6,905 dropped events. The estimated miss rate rounds each callback interval to 60 Hz slots. Neither callback rate nor the raw event count establishes presented FPS. No samples were removed to improve the result.

GPU timing uses asynchronous disjoint timer queries. CPU simulation time includes frame setup, the fixed steps, interpolation, culling and instance preparation. Submission includes particle drawing and query maintenance. CPU and GPU execute asynchronously. Low CPU time alone does not establish smooth playback.

## Recheck

Use a visible, unoccluded Chrome window. Record compositor traces with the target display selected. Check for throttling or visibility changes during long gaps. Compare the same camera path with and without tracing before attributing stalls to the renderer. Qualify only when presented rate, missed frames, stalls and physical input-to-visible latency satisfy the plan on each required machine.

## Mobile layout follow-up

On the updated renderer, Chrome emulated 390 × 844 and 844 × 390 at DPR 3. The WebGL buffers were 780 × 1688 and 1688 × 780. Simultaneous steering and orbit, release, reset and both orientations passed. Four-second samples recorded 235 and 237 callbacks in headless Chrome at quality zero. Windowed Chrome recorded 156 and 181 callbacks with adaptive quality. These samples used the desktop GTX 1070.

An updated ten-second orbit check recorded 578 callbacks in headless Chrome with 33.4 ms p99 and 1.08 ms p95 GPU time. Windowed Chrome recorded only 11 callbacks, consistent with severe throttling. The keyboard-to-following-animation-callback p95 was 50 ms headless and 1,998 ms windowed. Neither measures physical input-to-display latency. Recheck on a physical phone and an unthrottled desktop before release.

## Window light in v1.8.0

Chrome on the GTX 1070, zoomed-out 1366 × 768 courtyard. The daylight check sampled 180 animation callbacks per view and dropped the first 30. Median callback interval was 16.7 ms at 9 AM and 11 PM. Median GPU time rose from 0.47 to 0.92 ms with 8 and 9 draws respectively. The same 95,356-triangle upper bound on all scenery and outfits still passes. This comparison covers this desktop and view only.

## Outdoor market and 2.0 release checks

The v1.9.4 integrated preview ran three two-minute 2560 × 1440 headless Chrome samples on the GTX 1070 with `node scripts/chrome.cjs URL --headless --measure`, using the local game URL. Each scene peaked at 77,118 measured triangles and 11 draws in this route. The extra pass relative to the ten-draw courtyard budget includes the lit village. This is a local result for the preview. The 2.0 candidate changed editor occupancy, saves and the catch panel afterward.

| Run | Animation callbacks per second | p99 interval | p95 GPU | Dropped trace events |
| --- | ---: | ---: | ---: | ---: |
| 1 | 59.99 | 16.8 ms | 1.69 ms | 2 |
| 2 | 59.99 | 16.8 ms | 1.96 ms | 2 |
| 3 | 60.00 | 16.8 ms | 1.99 ms | 1 |

The 2.0 WebAssembly stress scene reached 98,388 triangles with 160 path tiles, 24 of the most expensive arches, 21 ornaments and the high-cost outfits. This separate geometry check covers the 99,796-triangle cap. It does not measure frame pacing in a full yard. The release candidate also completed an unaccelerated 300.014 s daylight cycle and held the light while taking a photo.

The release candidate then combined the night lights with the snow and chimney smoke point draw. The same 1366 × 768 evening view that had taken nine calls uses eight, matching morning. Median GPU time was 0.45 ms by day and 0.89 ms at night. The daylight check now requires the two views to have equal draw counts and stay within the ten-call limit.

## Brightwick 2.0.0 playback

The same three two-minute samples on the GTX 1070 used the playable code from `6ddc291`. With the lights batched, each run peaked at 10 draws and 77,118 triangles. The browser rendered at 2560 × 1440. These are local headless Chrome measurements. Callback rates describe frame scheduling. The trace counts dropped frames separately.

| Run | Animation callbacks per second | p99 interval | p95 GPU | Dropped trace events |
| --- | ---: | ---: | ---: | ---: |
| 1 | 59.93 | 16.8 ms | 1.70 ms | 9 |
| 2 | 59.97 | 16.8 ms | 1.83 ms | 5 |
| 3 | 59.98 | 16.8 ms | 1.89 ms | 3 |

Run `pnpm pns` and pass the printed local address as `URL` to the command above. The raw frame data lands in `captures/run-1.json` through `captures/run-3.json`. Check physical phones separately.
