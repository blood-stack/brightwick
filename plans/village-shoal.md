# Pond shoal

Reward a cast into a visible group of swimming shadows with 200 extra grams on landing. Keep normal casts free and the target still while choosing. Reuse the existing ripple and shadow meshes. Rotate the feeding ground after a catch and preserve the save format.

- [x] Compare direct taps with and without motion, a miss and arrow-key aim.
- [x] Show the target, apply the bonus once and offer another aim after landing.
- [x] Verify Node checks and the release fingerprint. Leave Chrome playtesting to the coordinator.

Risks include resetting aim on a bait change, crediting failed casts or making a moving target harder to hit. Revert this change if the extra aiming distracts from the hook and release loop.

## Verification incident, December 29

After the branch fast-forward, the first runtime parity check compared the prior ignored web binary (bcc7990c) against current native code. Lane zero differed. The tracked release starts with e627650f. The memory lookup surfaced unrelated browser guidance. Installing the verified release with `node scripts/prepare.mjs --vercel` restored parity. Run it after switching revisions. The full Node suite and release dry run passed. Same-roll comparisons gave 633 g on the shoal and 433 g outside. Chrome review remains pending.

Integrated Chrome checks tapped the feeding ground in world space, followed the bite, eased the line, landed the fish and reopened the record. The visible bonus, recast and reload passed at 1366×768, 390×844, 844×390 and 320×568.
