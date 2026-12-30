# Brightwick 2.8.1 · Winter textures

[Play Brightwick](https://bloodstack.dev/brightwick/?textures=world). The game opens the guide automatically. Close it with **×** or Escape to play. Choose **Menu → Textures** to bring it back. **What’s New** still shows release notes.

![Eight stops in the in-game texture guide](world-textures.png)

## Workflow usage

1. Start in the square. Compare the snowy cobbles with the pond rocks and dock. Follow the right path to the tailor shop’s pine siding, slate roof edges and brick chimney.
2. Step inside for oak floors and furniture. Return to the middle glass house. Take the back door to the backyard for grass, garden soil and the pool deck.
   Stand on the star rug in the glass house and choose **Read together** to see the original Room, Fire, Snow and Above views.
3. Try Kevin, Helen, Harry Pawter and Filippe as leader. Zoom in on knitwear and compare the pack fabric and leather straps on the trail.
4. Choose **Open Camp** in the village guide and pack a meal. Head north between the frozen ponds. At the tall fir, choose either path and pitch the tent. Check the canvas, sleeping bags and [campfire props](camp-textures-testing.md) in daylight and firelight.
5. From the forest, follow the blue arrows east to Star Lake for dock boards, cushions and rocks. Go north past the ponds for Lantern Mine’s gravel, rough stone and timber.

## Smoke test

Reopen **Textures** after walking. Scroll on a narrow screen. Close the guide and continue playing from the same place.

## Expected output

Eight illustrated stops show where to look. The 16 maps add surface detail while retaining Brightwick’s colors. No red glow obscures the materials. Faces stay unchanged. If everything looks flat, let the texture sheet finish loading and reload once. The game can still run with the original shading if the sheet fails.

## Sources

The [packing script](../../scripts/world-textures.py) lists the 15 [Poly Haven maps](https://polyhaven.com/license) and [ambientCG Ice 001](https://ambientcg.com/a/Ice001). Both libraries provide these assets under CC0. The [campsite guide](camp-textures-testing.md) lists the two models.

## Open in viewer

Run `nvim docs/user/world-textures-testing.md` in the review worktree. Press **F8** for Chrome or **F9** to restart the preview.
