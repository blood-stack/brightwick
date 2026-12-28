# Portrait check left the game in turnaround mode

The first desktop movement sample timed out after a successful three-speaker greeting and 591 orbit callbacks. Phone checks had not yet started. Searching “brightwick portrait keydown reset waitForFunction timeout” yielded unrelated shell startup guidance. No matching stored fix. The gallery sets input slot 7 while normal play leaves it untouched. Check whether removing the gallery controller restores Kevin's position, then repeat the full browser run.

Resolved. After removing the gallery controller and resetting, the rendered X coordinate remained in the lineup for the entire two-second check. The reused input array retained the portrait flag. Initialize it to gameplay before each optional benchmark override. Normal play had no controller to set that flag.

The targeted reset check and the complete Chrome run now pass on desktop, 390 × 844 and 844 × 390. The checks also cover holding E to turn, walking out of dialogue and all three greetings. Keep the reset assertion in the browser suite.
