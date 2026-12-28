# Release copy across filesystems

Git refused to hard-link objects into a temporary local clone with “Invalid cross-device link”. This blocked release preparation before upload. The lookup for “Invalid cross-device link git clone” found an index publication case. The filesystem constraint applies here, but the failed operation copied objects. Using git clone --no-hardlinks copied objects independently. The clean copy rebased, pushed and built 71cd45d. Vercel reported Ready. Use independent copies when a release directory crosses mount boundaries.
