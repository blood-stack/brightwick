# Give Harry and Filippe room

Keep Talk at 2.5 m. Separate plush centers by 1.6 m, start visits within 1.25 m and keep every step below half Helen's 1.35 m/s pace.

- [x] Test spacing during congestion, visit range, pace and choosing either speaker.
- [x] Tune simulation only. Preserve human speeds, scenery collisions and the path to the tree.
- [x] Check native and Wasm behavior.

Risk is blocking Kevin or Helen. Revert the scoped movement commit to roll back.

Six native checks failed before tuning. With Filippe at 0.55 m/s and Harry at 0.65 m/s, blood check, all 80 release tests including the 30,000-tick soak, pnpm build and pnpm test passed. The Wasm test holds each selection for one second after a diagonal approach. Publish the committed web build and verify the production files after push.
