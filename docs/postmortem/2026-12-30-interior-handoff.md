# Interior handoff delivery

The temporary local clone stopped before push with “Invalid cross-device link” while linking a Git object. The prompt and prior edits remain intact. Check the filesystem boundary and verify a transport clone against the fetched upstream.

Lookup for “Invalid cross-device link git clone” found local-git-index-same-filesystem-publish. The boundary applies, but this was a clone, not an index replacement. The object directory and temporary destination had different device IDs. Explicit local cloning required hard links.

Resolved with a transport clone using Git’s --no-local option. Rebasing that clean copy on the fetched main retained 77ab34d. The prompt comparison and diff check passed and origin accepted the commit. Use transport cloning across mounts. No game files changed.
