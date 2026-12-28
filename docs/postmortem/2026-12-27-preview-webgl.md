# Chrome preview with no WebGL2

A background Chrome automation tab still showed v1.0.8 and its WebGL2 warning after v1.1.0 shipped. The persistent preview serves new builds on navigation. An existing tab can retain the previous page. The same game opened in GPU-enabled Chrome on all six tested display sizes.

Lookup for “headless Chrome WebGL2 unavailable disabled graphics acceleration” returned ext-sandboxed-webgl-renderer-readiness, a verified workaround. Its advice to check a real renderer applies. The iframe details are unrelated. No registered WebGL2 repair matched.

The old tab identified itself as headless and a fresh canvas returned no WebGL2 context. Navigating the Tailscale address returned v1.1.0. The shared bridge subsequently had no selected page. A lookup for “chrome devtools no page currently selected isolated session” found no matching browser repair. Listing pages in an isolated bridge showed that the new tab existed. Selecting it explicitly confirmed that even a blank canvas lacked WebGL2.

Resolved for preview verification. GPU-enabled Chrome opened the same Tailscale URL, displayed Filippe’s greeting and dismissed it at 2560 × 1440, 1280 × 720, 320 × 568, 390 × 844, 568 × 320 and 844 × 390. The production URL passed the same interaction. The default headless bridge still lacks WebGL2. Use the existing Chrome check for actual rendering. No browser security or graphics preferences were changed.
