# Solid scenery and manual framing

Keep foreground objects opaque across play, photos and dances. Preserve manual camera controls and collision rules. A low angle may obscure the walker.

- [x] Confirm the original portrait intersects the tree. In Chrome 55% of the sample showed red clothing through the tree.
- [x] Remove camera-driven blending. Set outdoor portraits to a diagonal 0.55 radian heading and 0.57 radian tilt. Raise the group dance view to 0.8 radians.
- [x] Run the full suite with Blood 0.0.25 against the staged files. All four starting positions clear the tree in group views.
- [x] Verify orbit, tilt, opaque foregrounds, photos and reset in desktop, portrait and landscape Chrome. Publish via main and compare live assets.

Revert this change together to restore fades. Keep the separate dance control changes out of this commit.
