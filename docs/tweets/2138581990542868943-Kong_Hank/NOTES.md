# Notes — stylized lighting and shader cues that stop scenes reading as plastic

Source: https://x.com/Kong_Hank/status/2138581990542868943

## 01 — Pair warm sunlight with cool shadows

- The sheep’s lower curls almost disappear into dark grey on the left. (01)
- On the right, lavender shade separates the curls beneath the ear. (01)
- The sunlit fleece stays cream, while the stones underfoot turn blue. (01)

Brightwick action: Compare sunlit and shaded snow beside the same cottage at 9 AM. Check that the shade looks cooler and still shows surface detail. (01)

## 02 — Keep moonlit edges narrow

- The dark hat blends into the trees in the first view. (02)
- A thin blue highlight traces the pompom, ear and outer curls in the second. (02)
- The panel specifies a power-4 Fresnel rim that fades beneath the belly and feet. (02)

Brightwick action: Test a tighter rim on Harry Pawter against the forest at night. Check that his ears stand out and his feet stay dark. (02)

## 03 — Darken props where they meet the ground

- The smaller crate starts with a bright wooden rail against the grass. (03)
- In the second view, the crate, boulders and stone lantern all pick up green near the ground. (03)
- The panel recommends darkening the bottom 15–25% of each prop. It separately specifies blending 25% terrain moss colour upward over 0.35 m. (03)

Brightwick action: Try a snow-tinted gradient on the bottom fifth of one courtyard arch. Compare its footings at fixed zoom and check that the upper stone stays unchanged. (03)

## 04 — Match outline ink to the material

- Thick black lines surround the chest, bottle and sheep on the left. (04)
- The finer lines on the right follow the browns of the chest and reds of the hat. (04)
- The panel recommends thinning interior creases and masking tiny facial details out of the outline pass. (04)

Brightwick action: Mock up a thin, fur-coloured outline on Harry Pawter. Check at phone size that his eyes and muzzle remain distinct. (04)

## 05 — Blend grass roots into the ground and brighten the tips

- The first island has a nearly uniform green surface with a jagged fringe. (05)
- The second shows dark clumps with yellow-green tips around the sheep and daisies. (05)
- The panel pairs terrain-coloured roots with blade normals borrowed from the ground. (05)

Brightwick action: Test one grassy patch beside a forest rock. Rotate the camera and check for a visible root seam or dark stripes across the blades. (05)

## 06 — Trace shallow water contacts with broken foam

- The first view shows smooth turquoise water around the dock posts. (06)
- Broken white rings wrap the posts and rocks in the second view. A wider band follows the sand. (06)
- The panel suggests thresholding the difference between scene and water depth, then distorting the edge with scrolling noise. (06)

Brightwick action: Prototype a narrow foam band along one beach edge. Change the camera angle and verify that the band follows the waterline and leaves open water clear. (06)

## 07 — Concentrate glow at the rim

- The first sphere has a near-white centre that hides the background. (07)
- Steps show through the second sphere’s dark teal centre. (07)
- Cyan and violet trace the outer edge, with hexagons fading toward the middle. (07)

Brightwick action: Reference only. The shield demonstrates a transparent magical effect outside the scope of this outdoor lighting comparison. (07)

## 08 — Mark the point and direction of impact

- The sword tip meets a wooden dummy’s chest in both views. (08)
- A white burst marks contact on the right, with gold streaks radiating outward. (08)
- A curved trail crosses the torso and a separate ring surrounds the base. (08)

Brightwick action: Reference only. The example depends on a weapon strike and a target, outside the outdoor lighting comparison. (08)

## 09 — Reserve strong contrast for the player and goal

- Pink and orange paving fills the foreground of the first village view. (09)
- The second view mutes the street and façades while keeping the red hat and golden key vivid. (09)
- The panel recommends checking whether the player still stands out in greyscale. (09)

Brightwick action: Compare greyscale views of the courtyard at morning, dusk and night. At phone size, check whether each family member and the east gate leading to town stand out. (09)

## 10 — Layer fine dust and brighter fireflies

- A diagonal sunbeam crosses the stone arch in both views. (10)
- In the second view, tiny gold specks fill the beam and larger lights flank the arch. (10)
- The panel recommends fading particles in and out and staggering firefly pulses. (10)

Brightwick action: Try a few independently fading fireflies beside the forest path. Compare draw counts with the effect on and off and check that the path stays clear. (10)

## Applying this here

- `web/renderer.js` routes six outdoor areas through `web/winter-light.js` on the shared clock. Check local shadow colour separately from the night tint. (01)
- `web/renderer.js` already squares the rim term and weights it by surface orientation. Compare that falloff with the panel’s fourth power. (02)
- `web/lake-water.js` supplies ripple normals. Its lake shader lacks the panel’s scene-depth foam mask. (06)
- `scripts/outdoor-light.cjs` checks sky colour and average RGB across times of day. It misses individual silhouettes and landmarks. (09)
- `docs/performance.md` records eight draws both morning and evening after batching lights with snow and smoke. Retest parity and the ten-draw limit before adding outlines or particles. (04) (10)
