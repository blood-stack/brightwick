# Brightwick 3.8.0 testing

Brightwick 3.8.0 adds a timed canoe scene on Star Lake. Walk to the post west of the pier, choose **Paddle the canoe**, and watch Harry and Filippe paddle a loop in their life jackets. This guide covers the solo scene, the wave, Photo, Replay, and joining from a second browser.

## Workflow Usage

1. **Reach Star Lake.** Walk east from the forest fork, or use the blue star sign. Continue past the pier to the post on the west shore.
2. **Start the paddle.** Stand at the post until the prompt reads **Paddle the canoe**. Tap it or press **F**. Anyone can lead the scene.
3. **Watch the loop.** Filippe unties the bow rope and both boys put on life jackets. Harry and Filippe push off and paddle around the string lights. The scene runs for 20 seconds.
4. **Wave hello.** Press **F** once during the loop. Harry waves back. The prompt disappears after the wave.
5. **Take a photo.** Press **V** or choose **Photo** while the canoe is on the water. The camera framing keeps the boat and both paddlers in view.
6. **Finish and replay.** Stay to the end. The last player can choose **Replay** (**R**) or **Done** (**F**). If you leave early, completion is not saved.
7. **Join from a second browser.** One player starts the paddle. The other player sees **Join the paddle** in the same room and can tap it or press **F** to join.

**Live.** [Play Brightwick 3.8.0](https://bloodstack.dev/brightwick/). Or run `pnpm dev` from the repo; it prints an Open link and a Phone link.

## Smoke Test

From the repo root:

```sh
pnpm build && node tests/canoe.mjs && node tests/star-lake.mjs && node tests/swim-lesson.mjs
```

## Expected Output

Exit status **0**. The build prints one line and three tests print one line each. The final lines read:

```text
🧱 web/brightwick.wasm built
🛶 Canoe models, loop, scene, shared paddle and host passed
🎣 Star Lake banks, journals, paired landings, four leaders and portraits passed
🏊 Backyard, four leaders, staged swim, replay and shared completion passed
```

## Known Limits

- The canoe follows a fixed loop. Players watch the scene and do not steer.
- The wave works once per paddle.
- Completion records only after the 20-second loop finishes.
- Reduced motion holds one still per beat; the cues still advance.

## Open In Viewer

Run `nvim docs/user/brightwick-3.8.0-testing.md` from the repo. Press **F8** to toggle the `github-preview.nvim` window in Chrome. Press **F9** to restart the preview if needed.
