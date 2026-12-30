# Brightwick 2.5.0 Testing

Walk from the village to Star Lake, try bedtime together, then check that both live sites serve the 2.5.0 release.

## Workflow Usage

[Play solo](https://bloodstack.dev/brightwick/) or open [Kevin](https://bloodstack.dev/brightwick/kevin) and [Helen](https://bloodstack.dev/brightwick/helen) on separate devices. For two players, enter the private code on each device and choose **Join village**. Move with **WASD** or the stick. Tap an action or press **F**. Press **G** to go back.

1. **Forest and lake.** Follow the gold arrows between the middle cottage and the shop on its right. Choose **Forest** and pack either meal. Turn right at the blue star for **Star Lake**. Try **Fish here** at the bank. Close fishing with **Esc** and return to the fork. Follow gold arrows north to **Lantern Mine**, then head south through the forest to **Return home**.
2. **Family bedtime.** Choose **Upstairs** in the middle cottage. At the foot of the bed, choose **Tuck in**. In a shared village, pick a leader. The other player can choose **Join bedtime** from the stairs. Kevin, Helen, Harry Pawter and Filippe wake upstairs after ten seconds. Have one player choose **Done** and the other choose **Replay**.
3. **Swim and catch.** Downstairs, take the glass slider to the **Backyard**. Choose **Swim together** by the pool. Watch Harry switch from doggy paddle to front crawl. Back in the village during daylight, walk up when Harry and Filippe play ball and choose **Pass back**.

**Rejoining a replay can take two taps.** If you tap **Join bedtime** just as the other player starts a replay and you stay by the bed, wait for the button to reappear and tap it again.

## Smoke Test

From the repo root with Node.js, Git, the local `v2.5.0` tag and internet access, run this check. It compares the live files with the tag without opening a save.

```sh
node scripts/verify-live.mjs v2.5.0
```

## Expected Output

The command exits with status **0** and prints both lines.

```text
v2.5.0 8c27e19 https://brightwick-hp.vercel.app/ 87 matching files
v2.5.0 8c27e19 https://bloodstack.dev/brightwick/ 87 matching files
```

## Open In Viewer

From the repo root, run `nvim docs/user/brightwick-2.5.0-testing.md`. Press **F8** to toggle the `github-preview.nvim` window in Chrome. Press **F9** to restart the preview.
