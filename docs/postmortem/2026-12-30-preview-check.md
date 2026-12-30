# Five-worktree preview check

The first check stopped while importing the multiplayer host, before opening any port or touching a village. The five worktrees were intact.

## Evidence and resolution

Node 22.15.0 exited 1 with `ERR_INVALID_ARG_TYPE` at the CLI entry check in `scripts/multiplayer.mjs:118`. The stdin invocation provided no script path for `pathToFileURL(process.argv[1])`. Searching incident memory for `node pathToFileURL process.argv[1] undefined ERR_INVALID_ARG_TYPE stdin` found no applicable incident or stored fix.

Running Node with an explicit stdin filename (`node --input-type=module -`) supplied the missing argument and passed. The repeatable [preview check](../../plans/family-previews.mjs) now runs as a named module. No production code changed.

Five simultaneous hosts returned each tree's page and Wasm on loopback and the tailnet. Each rejected another host's code. Distinct test inventories reached the correct second player on ports 4411–4415. The named runner and its interactive ten-login check exited 0. These are baseline HTTP checks. Physical phones and the planned gameplay remain untested.
