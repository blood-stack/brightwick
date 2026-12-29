# Dance camera

Keep the selected walker at the pivot while friends gather. Allow bounded pan, zoom and orbit with Photo gestures and keyboard controls. Keep the pose running until X, Escape or walking. Preserve framing for V. Leave story choreography and saves alone.

- [x] Reproduce off-center framing for all leaders.
- [x] Share Photo input and add a dance-only surface and exit.
- [x] Check gesture persistence, photo handoff, exit and the wider suite.

Watch for pointer capture after exit and clipping in portrait. Revert this change to restore automatic framing.

## Verification

The original camera failed vertical centering. All four walkers now stay centered during arrivals. The focused gesture tests and full suite passed with Blood 0.0.25. Chrome verified looping, Home, Photo, X, Escape and walking at 1366 × 768, 390 × 844 and 844 × 390. The Vercel package fingerprint passed. Verify the pushed commit against production after delivery.
