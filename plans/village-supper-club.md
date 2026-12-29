# Village supper club

- [x] Keep guest orders optional and use only the free pantry. A second and third consecutive order bring the earlier plates back onto the table. Each stir still gives one meal.
- [x] Preserve the run on cancellation, break it on a miss or another meal, and retain the record in the recipe book. Clamp saved counts to meals served. Keep the static reward within the counter on small screens.
- [x] Observe the first order fail the streak test, then pass all cooking tests including the 41 dishes.
- [x] Check the full suite and preview build. Branch delivery and integrated visual review follow the commit.

## Verification

After fast-forwarding to dba5b66, the runtime comparison failed at lane 0. Local web Wasm still measured 159,610 bytes while the tracked deploy build measured 205,223. Refresh the local build before comparing runtime behavior.

Running the existing prepare script restored byte parity with the deploy build. The focused cooking test, full Node suite and Vercel dry run passed. Isolated reduced-motion Chrome touch checks served three consecutive orders at 320×568, 390×844 and 844×390 without horizontal overflow. They verified the table model count with stand-in meshes. The coordinator will check the rendered plates in the village.

Review score 45/50. The reward adds no motion or menus and uses up to two extra plates only on the result screen. Review side-plate spacing in the integrated camera. Reverting the feature leaves older saves readable.

Three plates, a single meal per order and a record after reload passed the integrated village journey at 1366×768, 390×844, 844×390 and 568×320. Verified that each extra order adds exactly one real 3D dish.
