# Native ABI test linking

The first full release run passed 49 Blood checks. Clang 19 refused eight ABI tests because brightwicknative/package.blood supplies --export-memory to every linker. The freestanding Wasm build and Node soak pass. Scope the flag to Wasm if required, then repeat the full suite and memory export check.
