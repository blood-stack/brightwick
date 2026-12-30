# Brightwick 2.5.1 playtest

[Quick guide with screenshots](brightwick-2.5.1.md) · [Changelog](../../CHANGELOG.md#v251)

Revisit the 2.5.0 family adventures with the new compass, a cheer for Harry and a one-tap invitation to replay bedtime. Kevin, Helen, Harry Pawter or Filippe can lead any outing.

[Play solo](https://bloodstack.dev/brightwick/) or open [Kevin](https://bloodstack.dev/brightwick/kevin) and [Helen](https://bloodstack.dev/brightwick/helen) on separate devices. For two players, enter the private code on each device and choose **Join village**.

Walk with **WASD** or the stick. Hold **Shift** or push the stick to its rim to run twice as fast. Release **Shift** to walk again. Tap an action or press **F**. Press **G** to go back.

## Forest and Star Lake

1. Step onto the wide path just right of the middle cottage. **Forest** should appear near either edge of the gold arrows, even on a new save or at night. Choose it and pack either meal.
2. Tap the compass or press **N**. On a fresh trip, press **›** twice to move past **West firewood** and **East firewood** to **Star Lake**. Follow the blue arrows to the right.
3. At the lake, use the compass again. Choose **Fish at the pier** or **Fish by the reeds**. Follow the packed snow to that bank. The compass should only signal arrival on the side you picked.
4. Choose **Fish here**. Close fishing with **Esc** or **×**. Try **Sit together** under the string lights. At the entrance, look for one **Back to forest** button.
5. Back in the forest, choose **Lantern Mine** on the compass and follow the gold arrows between the frozen ponds. Return through the forest and head south to **Return home**.

## Family bedtime

Choose **Upstairs** in the middle cottage, then **Tuck in** at the foot of the bed. In a shared village, pick a leader. The second player can choose **Join bedtime** from the stairs.

After ten seconds, Kevin, Helen, Harry Pawter and Filippe wake upstairs. Have one player choose **Done** (**F**) and the other **Replay** (**R**). The old invitation should disappear. Tap **Join bedtime** once when the new invitation appears. Both players should see the same round. Try swapping who leaves first.

## Harry’s swim

Take the glass slider downstairs to the **Backyard**. Choose **Swim together** by the pool. Tap **Cheer Harry on** or press **F** once. Kevin and Helen raise their arms. Cheer as Harry looks back to see him grin, or wait until he paddles to see him nod. Each player sees their own cheer.

Watch Harry switch from doggy paddle to front crawl beside Filippe. After 15 seconds, try **Photo** or replay without cheering. The lesson finishes either way. Back in the village during daylight, walk up when Harry and Filippe play ball and choose **Pass back**.

## Check the release

From the repo root with Node.js, Git, the local `v2.5.1` tag and internet access, run this check. It compares the live files with the tag without opening a save.

```sh
node scripts/verify-live.mjs v2.5.1
```

Expect exit status **0** and the same short commit ID on both lines.

```text
v2.5.1 <commit> https://brightwick-hp.vercel.app/ 87 matching files
v2.5.1 <commit> https://bloodstack.dev/brightwick/ 87 matching files
```

## Open in viewer

From the repo root, run `nvim docs/user/brightwick-2.5.0-testing.md`. Press **F8** to toggle the `github-preview.nvim` window in Chrome. Press **F9** to restart the preview.
