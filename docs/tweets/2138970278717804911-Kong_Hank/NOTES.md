# Notes — stylized foliage, grass and world-space wind

Source: https://x.com/Kong_Hank/status/2138970278717804911

## 01 — Shade each canopy clump with sphere normals

- The left crown has sharp boundaries between bright and dark leaves. The right has broad, rounded highlights. (01)
- The panel recommends a small proxy sphere for each clump. (01)
- The shader blends 80% sphere normal with 20% leaf normal, then normalizes the result. (01)

Brightwick action: Try the 80/20 blend on one estate foliage clump. Compare seams at noon with the geometry unchanged. (01)

## 02 — Match grass roots to the ground

- Bright green strips stand out against olive soil on the left. The right keeps the brightest color at the tips. (02)
- The panel samples terrain color from above using world XZ coordinates. (02)
- It matches root normals at `uv.y = 0` and blends toward the tip color from `0.15` to `0.85`. (02)

Brightwick action: Prototype a grass strip across the lawn and soil boundary. Check that roots change color with the ground while tips stay green. (02)

## 03 — Move gusts across the field

- The right hillside shows bands of leaning grass with bright crests. (03)
- The panel scrolls one repeating noise texture along the wind direction in world space. (03)
- The shader weights displacement by `uv.y²` to keep roots still. (03)

Brightwick action: Test one gust across two adjacent lawn patches. Check that the crest crosses the join without restarting or shifting roots. (03)

## 04 — Bend nearby grass away from the player

- Upright blades poke through the sheep’s wool on the left. Grass parts around it on the right. (04)
- The shader reduces the outward push as horizontal distance from the player increases. (04)
- It also lowers vertices to curve the blades and limit stretching. (04)

Brightwick action: Sweep a test position through a grass patch by the gate. Check that nearby tips dip outward and blades beyond the radius stay still. (04)

## 05 — Limit backlighting to thin foliage

- The left canopy appears almost black against the sun. Yellow-green light picks out leaves on the right. (05)
- The shader raises the clamped alignment of the view and reversed sun directions to the fourth power. (05)
- The panel recommends a bright mask at leaf tips and a dark mask near the trunk. (05)

Brightwick action: Try masked backlighting on the gate greenery at dusk. Check that only the leaf tips pick up lime light and the wall stays unchanged. (05)

## 06 — Group leaves into readable silhouettes

- Tiny gaps speckle the left crown. Broad, rounded leaf groups outline the right crown. (06)
- The panel suggests three or four painted shapes with five to seven leaves per card. (06)
- It distributes cards over four to six canopy masses with a slight tilt toward the camera. (06)

Brightwick action: Compare three painted cluster shapes against the current gate greenery from across the approach. Check that the hanging purple bunches remain distinct. (06)

## 07 — Shade grass roots with a height gradient

- The pale meadow on the left gains dark teal gaps beneath bright blades on the right. (07)
- The shader fades the cool root tint to a neutral multiplier by `uv.y = 0.55`. (07)
- The panel suggests that grass receive shadows from trees and the sheep while casting none itself. (07)

Brightwick action: Try the teal gradient on one lawn patch. Compare matching views for darker bases and unchanged tip colors. (07)

## 08 — Separate trunk sway from leaf flutter

- A cyan arrow follows the trunk on the right. Smaller pink arrows curve over separate leaf groups. (08)
- The red vertex channel weights slow bending from zero at the roots to one at the crown. (08)
- The green channel weights faster flutter from zero at the stem to one at the leaf tips. (08)

Brightwick action: Prototype two motion speeds on one woodland tree. Check that the base stays fixed and only leaf edges show rapid flutter. (08)

## 09 — Shorten distant grass before culling

- The left field ends in a straight green line. The right field grades into the distant hillside. (09)
- The shader measures distance from the camera to each grass instance. (09)
- It smoothly scales local blade height to zero over a distance interval and recommends matching terrain color. (09)

Brightwick action: Move a test camera toward and away from the estate lawn. Check for a visible line where the last blades disappear. (09)

## 10 — Let sparse petals follow the grass wind

- The right clearing adds large pink petals in the foreground and tiny points of light among the trees. (10)
- The panel places particles around the camera in world space and caps their count at 35. (10)
- It combines the grass wind direction with curling drift and fades particles near the lens. (10)

Brightwick action: Try up to 35 petals by the wisteria gate. Reverse the test wind and check that petals and grass change direction together. (10)

## Applying this here

- `plans/wisteria-canopy.md` covers gate geometry. The 16 drop lengths in `brightwickcore/estate.blood` shape the hanging bunches, leaving painted leaf cards and normal transfer as separate experiments. (06) (01)
- `scripts/world-textures.py` packs `grass_ground` and `farm_soil` as grayscale tiles. Root matching still needs the ground color at each blade. (02)
- `web/renderer.js` samples one channel in `relief()` for surface detail. Blade height would supply a separate input for root shading and distance fade. (07) (09)
- The canopy plan and texture packer leave runtime motion open. Test shared wind on grass and petals before adding local bending and tree flutter. (03) (10) (04) (08)
