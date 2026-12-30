# Camp preview compiler mismatch

The preview served HTTP 503 for Wasm and Chrome received text. The runtime test rejected the math package pin under Blood 0.0.26. The checked-in Wasm passed the probe. Verify the pinned compiler and use the release artifact for the browser comparison.

The lookup for `math exceeds its package.blood edge` returned unrelated environment results. The lock requests v0.0.25 while the default compiler is v0.0.26. Using the installed v0.0.25 first on PATH resolved both checks without updating the lock. The release artifact matched its served SHA-256 and Chrome rendered both views with WebGL error 0.

Rebuild with the pinned compiler from the worktree before starting the local server.

```fish
env PATH="$HOME/.blood/toolchains/v0.0.25:$PATH" pnpm refresh-wasm
```

The rebuild and node tests/camp-trail.mjs passed. Keep the compiler and lock in sync when updating dependencies.
