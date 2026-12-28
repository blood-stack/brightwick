# Concurrent preview tag

Git declined the rebase before publishing the v1.0.12 tag because new chat edits arrived in the shared checkout. The original commit was already on main and Vercel. The tag was the only pending step. No work was stashed or reset.

Lookup for “cannot rebase unstaged changes concurrent checkout” returned local-deployable-file-set-verification. Its advice to check the delivered files applies. To keep in-progress changes separate, verify the release in an independent copy, then tag the tested commit and confirm the remote tag.

Resolved. A clone with independent objects rebased cleanly. Blood check, build and Node tests passed with 99,400 triangles. The remote tag points to 9c1e3e6. All in-progress chat edits remained in the original checkout.
