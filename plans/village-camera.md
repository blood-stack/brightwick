# Village camera controls

Compose a photo directly in the paused village. Keep controls outside the canvas so downloads show only the scene.

- [x] Exercise input and camera transforms in Node before implementation.
- [x] Add a compact camera tray, shutter, grid, hidden controls and touch gestures.
- [x] Verify the module and existing suite, leave browser and deployment checks to integration.

The host owns opening and closing, the fresh orthographic camera each frame, shader and PNG download. The camera session owns only temporary composition and appearance. Check portrait and landscape in the integrated game for overlapping controls, clean downloads, and return to play. Roll back by removing the host registration and module together.

## Review

The initial Node run failed with ERR_MODULE_NOT_FOUND for photo.js as expected. With the module present, node tests/photo.mjs and pnpm test both exited 0 using Blood 0.0.25 and the bundled Wasm. The standalone test uses simulated controls. The host must load photo.css after village.css and include the new test in its suite.

Drag or use arrows to pan. Pinch, scroll or use plus and minus to zoom from 0.65× to 4×. Double tap or press Home to restore framing while keeping lighting, filter and exposure. G toggles thirds, H hides controls and a tap restores them. Space saves even while hidden. A failed save restores controls for retry. No save data changes or external assets.
