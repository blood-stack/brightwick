# Tune Brightwick graphics

Keep the default view unchanged. Reduce Epic pixel cost independently of detail and preserve projected labels and solo saves.

- [x] Test centered width, square sizing and portrait rotation.
- [x] Add a saved width control and solo dev tuning with live telemetry.
- [x] Check runtime and renderer, review scoped changes and run the Vercel dry run.

Risk remains hardware-specific performance. Restore full width and reload without ?dev to remove overrides.

Chrome verified 75% width on reload, dev-only FPS defaults and a 540 px square with 405 px Epic rendering at 60% scale. Runtime, renderer, mobile, bench and Vercel preparation passed with Blood 0.0.25. Reviewed the staged diff separately from estate work.
