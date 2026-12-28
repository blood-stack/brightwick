# Isolated haircut verification

A local clone into /tmp stopped with “Invalid cross-device link” while linking Git objects. The main checkout was unaffected. Check a copy without hard links.

The lookup for “Invalid cross-device link” matched local-git-index-same-filesystem-publish. The filesystem boundary applies, but this failure involved cloning objects, not publishing an index. Using git clone --no-hardlinks copied the objects successfully. The isolated ad8c444 checkout passed blood check and pnpm build. Use copies for future cross-device checks.
