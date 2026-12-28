# Preview watcher stopped after a failed check

All three probes reported unavailable or stale on v1.0.8. The watcher exited with code 3 and earlier headers retained “op)” from the progress line. The service is active and all three probes now pass. The original outage cause is unconfirmed.

Lookup for “brightwick-version unavailable or stale” found no applicable stored fix. Reproduce a failed poll followed by recovery and check terminal redraw.

The service logged three compiler-store read failures at 20:54:05. The Wasm handler returns HTTP 503 on build failure. This fits the simultaneous errors, though the original responses were not captured.

The watcher caught probe errors outside the loop. A carriage return also left the end of the longer status line visible. It now clears that line, warns once per outage and retries until verification succeeds. Single checks still exit 3. The recovery regression failed before the change and passed afterward. A simulated failure followed by a live probe recovered without restarting the service. Persistent build errors still need investigation in the service log.
