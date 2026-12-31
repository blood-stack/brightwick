# Family preview verification on a loaded machine

This report tracks interruptions during the family preview checks and distinguishes browser rendering limits from game failures.

## Browser preflight

At 15:18 Toronto time, the 1280 × 720 scaffold run logged a WebGL draw cut at 1.2 seconds and five script timeouts before the first ready check. Three workers were active. Machine load was about 78. The 3.6.0 gate had also reported cut draws. No picture from that run qualified for review. The six scaffold gates and 19 isolated host tests were already green.

The read-only learning search for “Blood Browser WebGL Script execution timed out” and the matching fix search stopped at unrelated ledger validation errors. Check the browser guidance directly, isolate the browser process, verify the same script under lighter rendering load, then exercise the whole merged route. Keep all functional tests in Blood Browser and use Chrome only for unusable pictures. Status remains open until the replacement run is verified.

## Preview comparison

The signed-in branch preview returned HTTP 200. Its HTML matched the complete local file, followed by an injected preview script. A literal whole-file comparison therefore ended at the local EOF. Check the exact source prefix, validate the appended script and compare JavaScript and Wasm directly. Do not change deployment protection.

## Resolution

Headless Chrome with `--use-angle=gl-egl` renders on the GPU here and finished each route in about a minute. Blood Browser at a quarter scale completed the same routes for controls, text and saves, with its pictures rejected. All three routes passed on the merged build. Status: closed.
