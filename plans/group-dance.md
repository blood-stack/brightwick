# Brightwick 2.0.1 group dance

Outdoor Dance should bring all three friends into view and match the leader's pose clock. Use temporary poses like the Snow Ball. Pause walking during the performance so photos freeze arrivals and stopping restores the village. Keep indoor, preview, reduced motion and story behavior.

- [x] Replace the one-wave test with approach, spacing, synchrony and photo checks.
- [x] Stage the run, shadows and group camera in web/emote-friends.js. Reuse the dance rig and update the guide and version.
- [x] Run focused and full tests, verify packaging and prepare the tagged release.

Review arrival paths near scenery and group framing on narrow screens. Keep saved positions unchanged. Revert the release commit to roll back. Leave untracked attachments and the tree photo alone.

## Camera extension

- [x] Add a Group Photo toggle to Camera. Share the run-in, aim the row and faces toward the lens, accent the existing smiles, and let reduced motion skip the run.
- [x] Test orbit, restore, indoor and outdoor shots, then run the full suite again.

Dance checks passed for four leaders and six moves after the old wave returned -1. The native affine row remains intact in the test fixture. The first full run used Blood 0.0.26. Selecting the documented 0.0.25 passed all 35 checks.

## Review and delivery

The Group Photo test first failed on the missing button. After implementation it covered lens tracking, camera restore, indoor reduced motion and outdoor arrivals. The sightline check reproduced the tree at 25% opacity before full occlusion removal. Chrome on the tailnet-verified preview showed the group at 960 × 640 and 390 × 844. The run-in uses direct staged paths, so distant friends can cross scenery. Walking and saves stay untouched.

Blood 0.0.25 passed the native check and 142 release tests. All 35 pnpm checks passed. The Vercel package fingerprint matched. After push, compare both public routes using node scripts/verify-live.mjs v2.0.1 and report the result in the release reply.
