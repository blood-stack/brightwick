# Native ABI test linking

The first full release run passed 49 Blood checks. Clang 19 refused eight ABI tests because brightwicknative/package.blood supplies --export-memory to every linker. The freestanding Wasm build and Node soak pass. Scope the flag to Wasm if required, then repeat the full suite and memory export check.

Search for "clang --export-memory wasm native linker" returned no relevant precedent. The common linker flags passed a Wasm-specific option to the native linker. Removing the redundant option fixed the native path. Blood 0.0.25 exports memory by default here. An uncached release run executed all 57 checks successfully. The rebuilt module passed tests/probe.mjs and tests/runtime.mjs, including the 30,000-tick parity check.
