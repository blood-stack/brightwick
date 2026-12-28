# Side-by-side greetings

Make the chat control forgiving and ease into a two-person shot. Keep movement, orbit, speaker order and saved positions intact.

- [x] Check wider reach, touch margins, camera scale, facing and restoration.
- [x] Stage the pair in render state only. Keep the greeting below both faces.
- [x] Check Chrome phone and desktop layouts, native and web suites, prepare for publication.

Watch for foreground obstructions and overlapping controls. Revert this change and rebuild to roll back.

The original build failed the side-by-side check. The first framing pass also crossed speakers approaching from the left. The regression now checks both sides, all three companions, three aspect ratios and exact pose restoration. Chrome accepted taps 14 px beyond the touch button and 8 px beyond the desktop button. Reviewed 320×568, 390×844, 844×390 and 1280×720. Blood check, 78 release tests, Wasm build and Node suite passed on the isolated chat changes. Verify the production alias against the pushed files. Physical touch hardware remains unchecked.

## Narrow touch dialogue

- [x] Reproduce the Bloodstack frame at 372 × 454. Check both plushes and Helen.
- [x] At touch widths up to 480 px, clear the controls and anchor the greeting above the bottom safe area. An outside tap should close chat without moving Kevin.
- [x] Check restored input, wide layouts and the deployed embed. Revert the patch to roll back.

The first regression failed on bubble height. Chrome passed the revised mobile checks at 372 × 454, 320 × 568, 390 × 844 and 844 × 390. The Node suite passed. The Bloodstack frame with the new CSS showed both plushes and restored controls after each tap. Check the production files and repeat after publishing v1.1.2.
