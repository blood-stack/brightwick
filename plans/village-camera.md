# Village camera controls

Compose a photo directly in the paused village. Keep controls outside the canvas so downloads show only the scene.

- [x] Exercise input and camera transforms in Node before implementation.
- [x] Add a compact camera tray, shutter, grid, hidden controls and touch gestures.
- [x] Verify the module and existing suite, leave browser and deployment checks to integration.

The host owns opening and closing, the fresh orthographic camera each frame, shader and PNG download. The camera session owns only temporary composition and appearance. Check portrait and landscape in the integrated game for overlapping controls, clean downloads, and return to play. Roll back by removing the host registration and module together.

## Review

The initial Node run failed with ERR_MODULE_NOT_FOUND for photo.js as expected. With the module present, node tests/photo.mjs and pnpm test both exited 0 using Blood 0.0.25 and the bundled Wasm. The standalone test uses simulated controls. The host loads photo.css after village.css and runs the camera tests in the full suite.

Drag or use arrows to pan. Pinch, scroll or use plus and minus to zoom from 0.65× to 4×. Double tap or press Home to restore framing while keeping lighting, filter and exposure. G toggles thirds, H hides controls and a tap restores them. Space saves even while hidden. A failed save restores controls for retry. No save data changes or external assets.

## Integrated verification

- [x] V or camera opens a frozen view. Drag, scroll and pinch work. The two compact layouts recovered from a browser fling that swallowed the next control tap.
- [x] Lighting, filters, thirds and zoom affect only this session. The viewfinder holds a dance pose. A narrow phone keeps the walker above the tray.
- [x] Save downloads a local PNG. Copy uses a PNG clipboard item on supported secure origins. No uploads. An unavailable clipboard leaves Save accessible.
- [x] Chrome compared the actual exported image pixels against the completed WebGL frame on all five layouts. On loopback, clipboard images also matched. Both plain HTTP network addresses passed direct download. Chrome simulated the phone sizes. No physical handset was used.
