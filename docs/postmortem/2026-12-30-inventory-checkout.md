# Inventory checkout verification

The Star Lake test initially lacked the ignored web module. Installing the tracked release with `node scripts/prepare.mjs --vercel` verified its digest and made that test pass. The native runtime test then rejected the math pin and the preview returned HTTP 503 for the module. Chrome waited for a frame that could never render.

The default compiler was Blood 0.0.26. The README and lockfile require 0.0.25. Running the build and suite with that compiler on PATH restored HTTP 200, a rendered game frame and a passing suite. Use the pinned compiler for local previews, including in fresh worktrees. No dependency update was needed.

Memory searches for the missing module, math pin and Chrome WebGL found no applicable fix. The server response ruled out a graphics issue. The first desktop screenshot also caught an obscured capacity label. Moving it into normal flow made it visible above the grid, confirmed by a Chrome hit test and screenshot.
