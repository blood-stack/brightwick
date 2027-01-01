# Brightwick Visual Testing

Compare the changes inspired by the [reference threads](../tweets/README.md)
in Brightwick 3.14.0. Check the gate and the family in daylight and at night,
then pitch a tent before you gather any firewood.

## Workflow Usage

Open [Brightwick](https://bloodstack.dev/brightwick/?textures=world) in a
private window to keep your save untouched. Close **New textures** with
**Esc**. Anyone can lead. Press **C** to switch.

| Where to look | What should you see? |
| --- | --- |
| [Wisteria](../tweets/2138970278717804911-Kong_Hank/NOTES.md) · Frame the house with Kevin in the plaza. | Look above the windows on both sides of the green door. Layered leaves frame tapered purple clusters. Watch for drifting petals. Turn on reduced motion and check that the petals disappear. |
| [Lighting](../tweets/2138581990542868943-Kong_Hank/NOTES.md) · With Helen, press **V**. Keep **Natural** and the camera still. Switch **Daylight → Sunset → Moonlight**. | Daylight shows warm snow beside cooler shade. The snow turns orange, then blue. For the new rim light, switch to **Village** after dark and take a group photo. |
| [Camp journal](../tweets/2138721824376512559-1DavidNorman/NOTES.md) · Press **Esc**. Choose **Menu → Camp**, pack a meal, then pitch at either clearing before collecting wood. | **Menu → Journal** shows **Ready · Pick a bag** beside **Sleep** and **Find firewood** beside **Supper**. Reopen it after lighting the fire to see **Cook supper**. |
| [Props](../tweets/2138519772702933248-CharmerChenmeng/NOTES.md) · Return to the forest fork and have Harry Pawter follow the blue arrows right. | At Star Lake, find four curved wooden chairs under the string lights. Choose **Sit together** and check all four family members are visible. |
| [Return trip](../tweets/2138721824376512559-1DavidNorman/NOTES.md) · Leave the seats. Let Filippe lead everyone to the lake entrance, then south through the forest. | The lake entrance offers one **Back to forest** action. **Return home** brings everyone back to the village spot where you left. |

## Smoke Test

For a separate check of the existing props, open the [campfire close-up](https://bloodstack.dev/brightwick/camp.html)
and select **Before → After → Night → Rotate**. No village save is needed.

## Expected Output

| Before | After |
| --- | --- |
| ![Round stones around the logs](camp-before.png) | ![Rough stone rim and a wooden bucket with metal bands](camp-after.png) |

**Night** lights the fire and casts a warm glow on the stones and bucket.
**Rotate** moves the view. The bucket stays beside the ring. No red circle
or outline covers either prop.

For a separate check of the model files, run `node tests/camp-detail.mjs`
from the repo root. It prints `Campsite textures, model buffers, both sites and fallback passed`
and exits with status `0`. Check the lighting by eye.

## Open In Viewer

Run `nvim docs/user/brightwick-visuals-testing.md` from the repo root.
Press **F8** to toggle the `github-preview.nvim` Chrome window.
Press **F9** to stop and restart the preview.
