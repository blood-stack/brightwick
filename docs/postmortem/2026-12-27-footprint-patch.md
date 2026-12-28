# Footprint patch extraction

The temporary renderer patch contained only four header lines. Git rejected it at line 5. The checkout was unaffected. Inspect the selected hunks before applying the patch to the clean test copy.

The lookup for “patch with only garbage” returned unrelated Python syntax guidance. No permanent fix matched “git patch”. The filter checked line numbers at the start of a hunk header, where Git writes two at signs. Selecting by footprint content retained all four intended hunks. Inspection and git apply --check passed, then git apply exited 0 against the exported base. This was a local verification mistake. No product fix or reusable repair is needed.
