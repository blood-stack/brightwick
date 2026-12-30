# Graphics runtime check

The default Blood 0.0.26 rejected the math pin at the native comparison in tests/runtime.mjs. Sizing assertions had passed. The existing toolchain lesson applies. Check with 0.0.25 and leave the lockfile alone.
The first software-rendered Chrome run timed out waiting for FPS. Inspect the startup message and WebGL logs.

The preview also invoked 0.0.26 on Wasm requests and returned HTTP 503. Starting both preparation and serving with the pinned compiler on PATH restored HTTP 200 on all three addresses. Runtime, renderer, mobile, bench and the Vercel dry run passed. Chrome confirmed a 405 × 405 Epic buffer and persisted width. Keep the compiler selection for the server process too.
