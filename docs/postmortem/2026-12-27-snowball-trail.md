# Snowball pickup visibility

Players reported no visible pickup trail. Lookup for “brightwick snowball trail” found no matching incident. Check live gameplay and compare the rendered width with the growing ball before changing the effect.

The old stamp used 65% of the ball radius with a soft 17% tint. Kevin’s footprints obscured much of the remaining line. The renderer regression failed on the undersized pickup radius. Each pickup now records the full radius. Draw the white rim first, then merge the blue centers using minimum blending so overlapping marks form one channel.

Run `node tests/renderer.mjs` after building. In Chrome, push southeast past the plaza and step left. Compare frames with and without the trail at 960 × 640, away from actors and scenery. At pickup indices 5, 10, 15 and 20 the blue channel spanned 79, 84, 91 and 97 horizontal pixels, up from 31, 34, 37 and 40 at the same contrast threshold. All four slices had zero WebGL errors. Physical phones remain unchecked.
