# Basketball verification

The daytime and renderer checks passed. The full suite stopped at the native comparison in tests/runtime.mjs because the default Blood compiler expected math v0.0.26. The release pins v0.0.25.

The existing toolchain lesson covers this mismatch. Run the suite with the matching installed compiler first on PATH and leave the lockfile intact.

With Blood v0.0.25 first on PATH, pnpm test passed in the isolated release snapshot, including all 16 network cases. No compiler or dependency change was needed. The smoke-test row was applied separately to preserve existing edits around it.

During 3.0.1 verification the preview returned its HTML but rebuilding the Wasm failed on the same pin. The Vercel installer copies the release without the local build stamp. Start the preview with the pinned compiler and compare the served Wasm to the release before checking What’s New.

The pinned build matched the tagged Wasm byte for byte over loopback, Wi-Fi and Tailscale. Chrome showed one new basketball tip for a 3.0.0 player and cleared the badge on reload.
