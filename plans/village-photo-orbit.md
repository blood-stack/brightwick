# Orbit a village photo

Rotate the paused shot around the active walker's torso. Reuse the screen gesture math for village navigation. Leave saves, lighting, clipboard and simulation unchanged.

- [x] Check rotation, perspective limits, reset and multi-touch transition in Node.
- [x] Add two-finger turn, pinch and tilt, keyboard and pointer orbit.
- [x] Verify existing suite. Branch delivery and browser checks follow the commit.

The defining test initially failed on missing twist.js. Both node tests/photo.mjs and pnpm test exited 0 after implementation. Tests cover upright rotation, projected pivot, pitch limit, simultaneous twist and spread, finger release, repeat frames and Home.

Use right or Shift drag, Q/E and W/S, or enable the rotation icon for one finger. A two-finger clockwise twist increases yaw and a downward slide raises the camera. No inertia or automatic animation. Home and double tap restore the original framing. Verify the icon, copy control, dance framing and saved shot in integrated Chrome. Revert the orbit commit together with any village imports if needed.
