# Campsite texture testing

See the [world texture guide](world-textures-testing.md) for the other stops.

Open the [playable texture review](http://127.0.0.1:3021/?textures) on the development PC. On a phone, use the shared Wi-Fi or Tailscale link ending in `/?textures`. Both take you into the village with directions on screen.

## Workflow usage

1. Choose **Open Camp** in the pop-up. Pack smoked tofu or vegan sausages. If you already have a tent, return to it.
2. Walk north between the two frozen ponds. At the tall fir, turn left for Lantern Hollow or right for Starlight Ridge.
3. Tap the **Pitch** prompt or press **F**. Step aside to see the stone fire ring and wooden bucket beside the bench.
4. Check the uneven stone rim, the bucket’s wood grain and its metal hoops. Gather firewood on either side trail, chop it, light the fire and choose **Cook supper**. Check the same surfaces in firelight.

If you are already at supper, you can inspect both objects from the recipe screen. Both campsites use the same models.

For a [close-up comparison](http://127.0.0.1:3021/camp.html), switch between **Before** and **After**. Drag to rotate or tap **Night** to light the fire.

| Before | After |
| --- | --- |
| ![Rounded stones around the original logs](camp-before.png) | ![Rough stone rim and a wooden bucket with metal hoops](camp-after.png) |

The [texture sheet](../../web/camp-detail.jpg) holds the stone surface on the left and the bucket’s wood and metal on the right. Both models use [Poly Haven’s CC0 license](https://polyhaven.com/license). The [stone pit](https://polyhaven.com/a/stone_fire_pit) and [bucket](https://polyhaven.com/a/wooden_bucket_01) are new. The logs reuse Brightwick’s existing wood.

## Smoke test

Open **Menu → Textures** and check the campsite directions. Return to the game and inspect the ground around both props.

## Expected output

The fire casts warm light. No red outline or red circle covers either prop or the snow. If only the original round stones appear, reload the close-up to check that the textures loaded. The game keeps the original campfire if the new files cannot load.

## Open in viewer

From the review worktree, run `nvim docs/user/camp-textures-testing.md`. Press **F8** for the Chrome preview or **F9** to restart it.
