# Orbit a village photo

Rotate the paused shot around the active walker's torso. Reuse the screen gesture math for village navigation. Leave saves, lighting, clipboard and simulation unchanged.

- [x] Check rotation, perspective limits, reset and multi-touch transition in Node.
- [x] Add two-finger turn, pinch and tilt, keyboard and pointer orbit.
- [x] Verify existing suite. Branch delivery and browser checks follow the commit.

The defining test initially failed on missing twist.js. Both node tests/photo.mjs and pnpm test exited 0 after implementation. Tests cover upright rotation, projected pivot, pitch limit, simultaneous twist and spread, finger release, repeat frames and Home.

Use right or Shift drag, Q/E and W/S, or enable the rotation icon for one finger. A two-finger clockwise twist increases yaw and a downward slide raises the camera. No inertia or automatic animation. Home and double tap restore the original framing. Verify the icon, copy control, dance framing and saved shot in integrated Chrome. Revert the orbit commit together with any village imports if needed.

## Full orbit while playing

The same twist should work while walking, in a room and while framing a picture. Keep the world's heading in Blood so movement still follows the screen. Retain ordinary keyboard turn, one-finger rotation and the thumbstick. A spread changes zoom directly. Keep the pitch above the ground and below vertical. Save exterior framing across short room visits. Home and a contextual reset-camera button reset only the current view. Preserve the full reset on R. Photos hold the pose and own their angle until close.

- [x] Exercise a complete turn through the heading seam in both directions, including pinching and turning together.
- [x] Verify keyboard and touch reset after walking. Check the player, progress, room and outside zoom remain unchanged.
- [x] Inspect small screens, low angles, wardrobe, menu and inside/outside transitions.

## Clear views through the village

- [x] Move the tree, its gifts, collision, shadow and awards to (0,10). Face the group picture toward the courtyard. Move any old paving under the new tree to its former plot once. Preserve other progress.
- [x] A foreground object should become translucent when the walker passes behind it. Keep the ground and unblocked scenery opaque. Test an actual roof, tree, furniture and rear wall with the camera moving and in photo mode.
- [x] Check the opening view, all door approaches and indoor reset at phone sizes. Retain batching and the triangle budget. Watch for accidental changes to shadows, silhouettes in the wheel and full-turn controls.

## Review and rollback

The reverse-angle phone capture initially showed a solid roof. Blood now marks bounded object ranges in the existing scene. The renderer derives a silhouette from those vertices and preserves one draw for the whole group on multisampled devices. Single-sample Chrome draws the nearest obstructing surface in a second layer only when needed. The small-screen group photograph now excludes the distant roofs and preserves screen order.

Blood passed 127 release tests. The full Node suite checked three doors, a turning camera, blocked and clear rays, furnishings, old save migration and retained actor poses. Desktop, portrait, landscape, small portrait and short landscape Chrome checked full turns, Home, tap reset, the restored walk, and sampled the walker’s clothing through the tree, a low photo, a house and the inside wall. A separate single-sample run passed the same four framebuffer probes. Both compact layouts checked mirror and wheel pixels, photo downloads and repeated immediate menu taps after two-finger travel. The desktop benchmark held 600 callbacks over ten seconds with a 16.8 ms p99, 2.13 ms GPU p95 and at most ten steady draws. Both phone layouts registered 240 in four seconds. Physical phones remain untested.

Revert the complete integrated change, including both deploy files, if acceptance fails. The former tree location will then be reserved again. Preserve a layout 2 save before reverting because a previous build can filter stones at that location.
