# Brightwick 2.6 movement release

Publish the selected 5.2 walk and 10.4 run as a separate minor version. Both speeds were already live in 2.5.1. Preserve all of that build's game files except the browser title. Keep the pool and in-game release notes in their own follow-up.

- [x] Measure one second at steady speed with all four leaders. Full walking and running covered 5.2 and 10.4 units. Half input covered 2.6 and 5.2. Shift release returned to walking on the next tick. The initial release check failed on the 2.5.1 title.
- [x] Update the title, beginner's guide, changelog and [movement check](../docs/user/brightwick-2.6.0.md). Leave the module, save and multiplayer protocol unchanged.
- [x] Verify the isolated build, title and input in Chrome. The release module and fingerprint match 2.5.1. Only the title changed in the playable files. The PC, Wi-Fi and Tailscale endpoints matched. W, Shift, release, Forest, packing and home passed on the tailnet URL. The preview test and four version checks passed.

Publish the fast-forward on main and multiplayer with the same v2.6.0 tag. Verify both public sites with the tag and send the checked links. Leave a separate solo copy for comparison after the next update. Revert the title and release pointers in a new commit if necessary. No save rollback is needed.
