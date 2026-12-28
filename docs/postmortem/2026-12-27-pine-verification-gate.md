# Pine verification commit blocked by a Wi-Fi fixture

The session privacy check blocked the documentation commit after the pine release was already live. The lookup for “privacy gate ip_address” returned local-privacy-gate-full-index-rescan. Its full-index scope explains why the detailed check identified four lines in the unchanged Wi-Fi test and none in the staged plan.

The fixture contained example private network addresses. The selector checks interface names, family and internal flags. Replacing only those address literals and the expected URL with documentation addresses preserved the distinct interfaces and the Wi-Fi selection assertion. The standalone Wi-Fi test passed before and after the substitution. The full-index privacy check passed. No live networking settings changed.
