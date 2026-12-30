# Surface array upload

The first desktop texture review returned WebGL error 1282 at the directions screenshot after creating the texture array. Inspect the Chrome warning and confirm the pixel upload path before retesting.

The lookup for WebGL INVALID_OPERATION texImage3D 1282 yielded unrelated interface incidents. Chrome reported that the ArrayBufferView was too small. The 16 one-byte fallback rows need four-byte alignment. The Wasm probe also rejected material 31 because the palette stopped at 23.

Pad the fallback to 64 bytes, extend the palette to 35 entries and move the adjacent buffers past the enlarged table. The probe and renderer tests passed. Chrome returned zero WebGL errors in six rooms. The 404 was the browser requesting favicon.ico when the temporary harness opened a JPEG as a page. Running the same checks inside the game page passed with no console errors.
