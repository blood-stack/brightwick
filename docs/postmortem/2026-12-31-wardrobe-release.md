# Wardrobe release integration

Rebasing local main onto its ancestor c4b0695 flattened the existing feast merge and conflicted in README.md at e842c6c. The subsequent merge refused the unresolved index. Preserve the existing release history and tag by aborting the in-progress rebase and using Git’s merge-preserving rebase. Verify the original main remains an ancestor before merging the wardrobe.

The memory search for rebase merge README conflict returned unrelated managed configuration advice. Git confirmed origin/main was already an ancestor. Aborting the rebase and running git rebase --rebase-merges origin/main preserved 2521986 and the v3.5.0 tag. The wardrobe merge retained the feast models and added the new outfit fields. Rebuild the combined Wasm before publishing.
