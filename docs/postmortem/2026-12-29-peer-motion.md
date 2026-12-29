# Choppy multiplayer movement

Local walking looked smooth but the other walker advanced roughly ten times per second.
The lookup for “brightwick choppy remote movement interpolation” returned unrelated deployment guidance and no registered fix.

The client waits 90 ms after each response. It copied the last pose unchanged on every frame. With a simulated 100 ms interval the original client jumped to the target on the first of six display frames.

The client now blends from the visible pose over the previous reply interval, capped at 200 ms. It turns joints with the walker and skips interpolation for room changes and jumps of two world units or more. Slow networks can still cause pauses.

Run node tests/peer-motion.mjs from the multiplayer checkout. The six frame steps, shadow, U-turn, stop, teleport and room transition passed. The private host serves the updated module. Reload both clients to activate it. Physical devices remain unverified.
