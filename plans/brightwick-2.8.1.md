# Brightwick 2.8.1

- [x] Merge main 8c5ee77 into 38b6367 before releasing. Keep the original glass house, library and shared inventory.
- [x] Protect the house materials and correct the texture guide. Rebuild both deployment files together using Blood 0.0.25.
- [x] Exercise the library views and texture menu in Chrome. Run core, web, inventory and deployment checks before publishing.

The shared shader can accidentally change the roof, brick or wood. Keep the original shading there and in the reading scene. Check both live routes with the tagged file verifier after publishing. Roll back by redeploying v2.8.0 if required. No save migration.

## Evidence

The first comparison exposed altered surfaces in all views. A failing renderer test identified shared tree and roof material tags in the library. The painted mesh option now preserves those finishes. Chrome compared isolated draws from 8c5ee77 and the release at 640 × 440. The house exterior matched above the cobbled approach. Room, Fire and Above matched exactly. Snow differed by at most one channel level across 12 pixels.

Desktop, portrait and landscape Chrome walked into the house, read together, cycled views and walked back out. The tailnet game passed the eight-stop guide, inventory, returning-player release note and WebGL checks. All three preview addresses served the rebuilt files. The full web suite, 149 Blood tests, inventory, multiplayer and Vercel dry run passed on Blood 0.0.25.
