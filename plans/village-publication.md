# Publishing the game guide

Use the game as the source of truth for the beginner’s guide and link preview. Capture the actual browser, keep the first visit short and verify a shared link on both public hosts.

- [x] Audit GitHub, Vercel and Bloodstack with Blink. The game pages have no social image. The repository serves the generic GitHub card. Save the previous artwork and inspect it at 1280 × 640 and 400 × 200. Its greeting is tiny at feed size and it shows only two friends.
- [x] Describe the four friends, the Snow Ball invitation, the first five minutes, the five activities and local progress before developer setup. Update the guide each minor or major release.
- [x] Capture fresh screenshots and generate a 1280 × 640 card with the in-game sign and a single hook. Verify text, size, image availability and the entry page with tests.
- [x] Refresh About, verify topics, review the full-size image and inspect the custom image setting. After publishing, compare the tagged build and rerun Blink on all three links.

Use a clean Chrome context without personal data. Keep the previous artwork in Git for rollback. Verify what each server actually returns. Hosted metadata, a local image and the GitHub setting each have separate evidence.

The new card weighs 448,737 bytes. At 400 pixels it shows all four friends and the one-line hook. OCR matches the title in the page metadata. Tests first rejected the missing canonical URL, then checked the image dimensions, card metadata, screenshot files, packaging and stale responses. The live comparison matched all 25 files of v1.2.0 on both addresses and rejected v1.4.0 while production was still pending. GitHub’s settings page currently requires a browser sign-in.

The v1.5.0 main commit 6ed1d4b served all 46 files identically at both game links. Blink read the new title, description and card image on both. The GitHub About field and twelve topics are published. Its default dynamic preview picked up the new description. The custom repository image still needs a signed-in Settings page.

The v1.6.0 captures show the wide avenues, new plaza and snowmen. The fresh 1280 × 640 card is 426,673 bytes. OCR picked up both the game name and the hook.

## Version 2.0

The first audit found 18 stars in the repository description after the game had reached 21. The new About line introduces the guest and the village. The public homepage and all twelve topics were verified. The README keeps the controls and story up front, with the stack inside an optional section. The wrapper passed using the gh-publish contract. The new social image shows the four in-game models with “Join the Snow Ball”, measures 1280 × 640 and weighs 438,052 bytes. At 400 × 200 the line and the sign are readable. GitHub showed a signed-out settings page. Its generated repository card is separate from the game image.
