# A winter day in five minutes

- [x] Test a repeating, continuous five-minute day and a menu clock. The sun is up at the start. Time has no gameplay consequences.
- [x] Use the existing glow materials in the tree, windows and garlands. Keep subjects bright enough for gardening, fishing and seeing a friend. Freeze the scene for photography.
- [x] Verify the three looks, loop, phone menu, photos, saves and render cost in Chrome. Check the native and browser suites. Release with the guide and changelog.

[Winter Evening](https://polyhaven.com/a/winter_evening) is a CC0 overcast winter courtyard HDRI. [Kenney’s colored string](https://gamedev.trebeljahr.com/kenney/holiday-kit/lights-colored) is a CC0 model. Brightwick already has the actual bulbs, lanterns, pane geometry and a handmade sky. Use those positions and colors to keep light attached when the camera turns, with no extra model or HDR download. Keep the scene legible even in the darkest hour. Roll back the rendering pass separately from the save schema.

The first checks failed on a missing daylight module, absent clock, and lost day value. The clock-only write test caught a competing-tab regression. After the fix, five Chrome layouts passed the sky, tray and two-tab tests. An unaccelerated desktop cycle took 299.998 s. The camera held that instant until closed. At the zoomed-out plaza, the desktop median frame interval was 16.7 ms both ways. The glow used one extra draw. All 135 native tests, all 24 Node entries, the Wasm pairing and the Vercel packaging check passed.
