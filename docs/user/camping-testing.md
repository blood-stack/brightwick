# Camping Testing

## Workflow Usage

1. [Play Brightwick](https://bloodstack.dev/brightwick/). Outdoors or in the middle cottage, choose **Menu → Camp**. Pack vegan sausages or smoked tofu. Press **C** to switch leaders.
2. Take either side trail around the frozen ponds. Gather wood and forage along the way. At Lantern Hollow or Starlight Ridge, tap the action prompt or press **F** to pitch your tent.
3. For supper, chop the wood, light the fire and choose a dish. Fireside skewers need no forage. Share the meal, tell a story or light the four stars. Check **Menu → Journal** for seven illustrated memories.
4. You can sleep as soon as the tent is up. Walk to the door, choose **Enter tent** and tap the moon on any bag. Kevin, Helen, Filippe and Harry tuck in together for 15 seconds. A daytime nap brings night. Sleeping at night brings morning. **Esc** cancels without changing the time.

## Smoke Test

From the Brightwick repo, run the live tent check with Google Chrome and Node.js. This command uses the copy of Playwright bundled with a global OpenClaw installation. The check uses a disposable save.

```sh
NODE_PATH="$(npm root -g)/openclaw/node_modules" node scripts/camping-chrome.cjs https://bloodstack.dev/brightwick/ --tent
```

## Expected Output

The check exits with status **0** and prints this line.

```text
⛺ Tent door, aisle, cancel, two sleeps without supper and reloads passed
```

## Open In Viewer

Run `nvim docs/user/camping-testing.md` from the repo. Press **F8** to toggle the `github-preview.nvim` window in Chrome. Press **F9** to restart the preview if needed.
