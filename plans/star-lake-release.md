# Brightwick 3.15.0

- [x] Review the three Star Lake commits since v3.14.0. Keep the tested Wasm and audio unchanged.
- [x] Update the game title, release notes, README and changelog. The initial version check found 3.14.0.
- [x] The version assertion, pnpm test, node scripts/check-canoe.mjs and Vercel input check passed. PC, Wi-Fi and Tailscale served 3.15.0.

Publish a lightweight tag and GitHub release. Compare both production addresses against the tag with scripts/verify-live.mjs. If deployment fails, restore the previous deployment and keep the tag intact.
