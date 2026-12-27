# Persistent Brightwick preview

Keep the game available without a terminal. Preserve port 3002 and resolve current addresses with one command. The existing pns development workflow continues to scan for free ports.

- [x] Confirm the old listener belongs to this checkout. The initial tests/service.sh run reported no installed service or timer.
- [x] Stop only the temporary Brightwick server. Install a user unit with strict binding, restart and a timed Wasm probe. Keep generated host paths outside Git.
- [x] Verify a forced crash changes the PID, the service stays healthy and the timer is active. Check the URL command in a separate directory.
- [x] After the startup grace window a suspended server timed out in 4 seconds. The health service restarted it with a new PID. tests/service.sh passed and HTML and Wasm matched on all three addresses.

The installed service serves the current build from this checkout. The PC must stay awake, port 3002 must be available, and a client must have network access. Boot behavior is inferred from enabled units and lingering. No reboot or logout is required for verification. To roll back, disable the timer and service as described in README.md, then use pns.
