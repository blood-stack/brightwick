# Smooth camera zoom

Keep the smooth easing and inward speed. Reverse wheel direction and reduce outward sensitivity fivefold for all controls.

- [x] Reproduce the excessive distance of ten quick wheel steps. The old rates failed the five-to-one round-trip test.
- [x] Scroll down to move closer and up to pull back. Keep + and − aligned with their labels.
- [x] Check ten outward steps over 300 ms. Camera scale reaches 1.393 from 1.27, down from 2.026. Verify five outward clicks undo one inward click away from the limits.

Deploy the compiled web directory after push. Verify the wheel direction in Chrome. Revert this change to restore symmetric rates and the previous direction.
