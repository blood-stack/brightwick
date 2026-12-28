# Smooth camera zoom

Tune wheel, key and button input together. Keep reset, framing and chat independent.

- [x] Reproduce missing smooth zoom support with the new camera test.
- [x] Halve inward logarithmic steps and divide outward steps by three. Ease over elapsed time and honor reduced motion.
- [x] Check wheel, key and button factors, elapsed time, repeated input, limits and reduced motion. The build and all six test scripts passed.

Deploy the compiled web directory and compare production files after push. Automatic builds lack the Blood compiler.

Unequal steps mean opposite clicks no longer cancel. Revert this change to restore instant zoom.
