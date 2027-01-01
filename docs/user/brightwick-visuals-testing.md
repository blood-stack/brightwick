# Brightwick Visual Testing

The [four reference threads](../tweets/README.md) added notes only. Use the
current game as the baseline. Grass bending, drifting petals and shoreline
foam are ideas for later, so their absence passes this check.

## Workflow Usage

Open [Brightwick](https://bloodstack.dev/brightwick/?textures=world) in a
private window to keep your save untouched. Close **New textures** with
**Esc**. Anyone can lead. Press **C** to switch.

| Where to look | What should you see? |
| --- | --- |
| [Wisteria](../tweets/2138970278717804911-Kong_Hank/NOTES.md) · Frame the house with Kevin in the plaza. | Look above the windows on both sides of the green door. Purple clusters hang from the greenery at different heights, with no gap above them. |
| [Lighting](../tweets/2138581990542868943-Kong_Hank/NOTES.md) · With Helen, press **V**. Keep **Natural** and the camera still. Switch **Daylight → Sunset → Moonlight**. | The snow turns orange, then blue. Warm windows stand out at night. You can still trace the cobbles through the open gate to the door. |
| [Props](../tweets/2138519772702933248-CharmerChenmeng/NOTES.md) · Press **Esc**. Choose **Menu → Camp**, pack a meal and have Harry Pawter follow the blue arrows right at the forest fork. | At Star Lake, find four curved wooden chairs under the string lights. Choose **Sit together** and check all four family members are visible. |
| [Return trip](../tweets/2138721824376512559-1DavidNorman/NOTES.md) · Leave the seats. Let Filippe lead everyone to the lake entrance, then south through the forest. | The lake entrance offers one **Back to forest** action. **Return home** brings everyone back to the village spot where you left. |

## Smoke Test

Open the [campfire close-up](https://bloodstack.dev/brightwick/camp.html)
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
