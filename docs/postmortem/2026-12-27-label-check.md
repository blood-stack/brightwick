# Label visibility in Chrome

The first browser check stopped at scripts/chrome.cjs after L. Playwright reported that the label container was invisible. The children use fixed positioning. Check individual rendered names and keyboard toggling before accepting the controls.

Search for "Playwright fixed labels invisible" returned no applicable remedy. The container has zero height because all four spans are positioned independently. The test now checks every named child, then hides the group and checks again. The same Chrome session passed both checks, reset, context loss and restoration, and captured nine views. No application change was needed for the label assertion.
