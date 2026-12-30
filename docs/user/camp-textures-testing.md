# Campsite texture testing

Compare the fire ring and wooden bucket in the same light, then see how they look while playing. The close-up opens directly, with no trip or saved game required.

## Workflow usage

1. Open the [local campsite preview](http://127.0.0.1:3021/camp.html) on the development PC. On a phone, use the shared Wi-Fi or Tailscale link ending in `/camp.html`.
2. Tap **Before**, then **After**. Look along the top edge of the stones and around the bucket’s metal bands. Drag the scene or tap **Rotate** to see the other side.
3. Tap **Night** to light the fire. Switch between **Before** and **After** again. Tap **Night** once more to return to daylight.

| Before | After |
| --- | --- |
| ![Rounded stones around the original logs](camp-before.png) | ![Rough stone rim and a wooden bucket with metal hoops](camp-after.png) |

The [texture sheet](../../web/camp-detail.jpg) holds the stone surface on the left and the bucket’s wood and metal on the right. Both models use [Poly Haven’s CC0 license](https://polyhaven.com/license). The [stone pit](https://polyhaven.com/a/stone_fire_pit) and [bucket](https://polyhaven.com/a/wooden_bucket_01) are new. The logs reuse Brightwick’s existing wood.

## Smoke test

Choose **Play Brightwick → Menu → Camp**. Pack smoked tofu or vegan sausages. Follow either side trail and press **F** or tap the prompt to pitch a tent at Lantern Hollow or Starlight Ridge.

## Expected output

The irregular stone ring and bucket appear beside the bench. If only the original round stones appear, reload the close-up to check that the textures loaded. The game keeps the original campfire if the new files cannot load.

## Open in viewer

From the review worktree, run `nvim docs/user/camp-textures-testing.md`. Press **F8** for the Chrome preview or **F9** to restart it.
