# Footprint delivery copy

Git rejected the isolated local clone with “Invalid cross-device link” before the push. The working checkout stayed intact. The lookup for “Invalid cross-device link git clone” pointed to local-git-index-same-filesystem-publish. The filesystem limit applies, though this failure involved Git objects instead of the index. The repository and temporary directory have device IDs 66307 and 66306. Retry with object copies and check the commit before delivery.

Resolved. A local clone with --no-hardlinks copied the objects, the upstream rebase reported the branch current and the clean copy retained 9804d4a. Use object copies for future checks across filesystems.
