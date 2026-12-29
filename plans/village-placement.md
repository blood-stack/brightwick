# In-world placement

Expose the existing furniture and path builders for exact paint and orientation previews. Render with a small lift and a dashed outline. Keep invalid cells red and skip duplicate ghosts over committed props. Use pointer capture on the open ground. Furniture commits on release and paving records one undo per stroke. Preserve keyboard and floor-map controls, local saves and replay.

- [x] Observe a failed empty house wall test, off-grid Enter exception and missing turn preview. Add the three wall appearances and shared preview renderer. Keep clear floor space and prevent a blocked initial cursor.
- [x] Run the full-room, editing, palette and 20 mesh checks. Check five viewport sizes for a five-cell drag, one undo, cancelled placement and a rotated chair.
- [x] Keep the save warning readable during an edit, verify old saves and repeat placement after closing.

The compact paint test failed with 29 px buttons and an 8 px chip offset before the CSS change. Five layouts passed interactive placement with 44 px or larger mobile swatches. The 320×568 and 568×320 checks verified the newer save warning and ensured it was impossible to start over from an incompatible save. All 139 native tests passed. The full courtyard stayed at 95,212 triangles. The prior tag can still read the unmodified save format. Roll back both host and Wasm together.
