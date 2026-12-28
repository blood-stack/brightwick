# Rolling snowball

- [x] Test oblique contact, growth on snow, trail and reset.
- [x] Steer pushes with Kevin’s movement. Keep scenery and actor clearance as the ball grows.
- [x] Check native, Wasm and Chrome behavior, prepare the compiled web directory for deployment.

Keep pickup samples bounded. Stop collecting at maximum size. Revert the gameplay commit and redeploy to roll back.

The original build missed both edge pushes and stayed at 0.32 m. A longer run then caught growth stalling at 0.455 m. Leaving 1 cm for the next layer fixed it. All 83 native tests passed. Chrome on the tailnet rendered 31 marks after 144 ticks, with a radius of 0.475 m and no WebGL errors.
