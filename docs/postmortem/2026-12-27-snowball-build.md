# Snowball build overlap

The forced Wasm build exited 3 with “source was superseded by a newer owner (pid 81416, build)”. Verification paused pending a check of the preview build and a serialized run.

Lookup for “source superseded newer owner blood build” returned unrelated file ownership guidance. The competing compiler had exited and prepare --dry-run reported current. The preview also calls prepare on Wasm requests. Run the checks sequentially after that build finishes.

Chrome CLI reported no selected page. Use a dedicated Google Chrome session for the renderer check.

The serialized forced build and renderer test passed. The second lookup for “no selected page” found no applicable guidance. Google Chrome rendered 31 trail marks without WebGL errors using a dedicated Playwright session. These are verified workarounds. The compiler still allows a concurrent build to supersede another.
