# Brightwick 3.18.0

Publish the two mining fixes since v3.17.0. Preserve the existing saves, release history and game assets. Use a follow-up commit for any correction to a published tag.

- [x] Confirm the latest tag, check the production branch and audit the existing link preview.
- [x] Update the page title, in-game notes, changelog and beginner guide.
- [x] The mine check, in-game release check and full pnpm suite passed. All three playtest links served 3.18.0.

Push main and v3.18.0 together. Require a Ready deployment for the tagged SHA and compare both public routes with the tag using scripts/verify-live.mjs before announcing it.
