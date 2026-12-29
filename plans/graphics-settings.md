# Brightwick graphics settings

Target 60 delivered frames per second by adapting rendering independently of the existing fixed simulation. Preserve the touch buffer limit, benchmark overrides and Escape for greetings. Revert this change to restore the previous controller and HUD.

- [x] Measure Chrome at spawn. Define timing, preset and input tests before implementation.
- [x] Add Auto, manual presets, a settings gear and a persistent counter. Check manual changes, tab switches and slow frames.
- [x] Verify Chrome layouts, timing, the release module and the Node suite.

Risk remains on hardware that misses 60 even at Low. Browser callbacks measure delivery to JavaScript, not display scanout.

The missing graphics module and panel failed first. The controller tests now cover slow delivery, 120 Hz misses, manual selection, warm-up, overscaling and tab resets. The browser check covered the four presets, storage, Escape, greetings and context recovery. A short landscape viewport clipped the last row. Moving the panel beside the controls kept the whole panel visible at 844 × 390.

## Delivery

The feature commit includes graphics controls, regression checks and the [measurements](../docs/performance.md). Blood 0.0.25 passed check and all 84 tests. The release rebuild matched the committed module. All six Node checks and the Chrome suite passed against the updated portrait. A separate Chrome run verified storage denial and recovery after freezing the page. Layouts checked at widths 320, 390, 768, 844, 1280 and 1440.

The matched 1440p run reached Low in about five seconds. Average FPS was 49.4 before and 48.8 with Auto. Investigate remaining frame gaps on an idle device. Confirm the pushed SHA reaches Ready and exercise the production gear, Escape and saved choices after deployment.
