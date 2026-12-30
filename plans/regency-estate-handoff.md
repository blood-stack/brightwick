# Brightwick estate handoff

Prepare a single web-model request for an implementation against Brightwick at `6f744ce`. Stop before changing gameplay. Keep the photos, copied sources, session metadata and model response local.

- [x] Identify existing rooms, movement, rendering, placement, save and network constraints. Treat the shop as Snowdrop Tailors and the two wings as one room per side per lower floor.
- [x] Save the design brief and assemble the upload files under `prompts/upload-temp/regency-estate/`.
- [x] Compare each source with the pinned commit, check the photos against the originals and review the handoff.
- [x] Restrict Git staging to the brief and plan.

The main risks are stale coordinates, losing existing player edits and asking for concept art without usable geometry. Require an applicable patch with original native meshes, old-save tests and traversal checks. Recheck the base before applying a future response. Rollback of this handoff only removes documents.

## Review

The [implementation brief](../docs/brightwick-regency-estate.md) requests an applicable patch, model dimensions and check results. The supplied extractor recovered 231 unique files matching the base commit byte for byte. Both photos and the courtyard screenshot matched their originals. Independent review verified all four criteria. The public change contains two Markdown files. Web upload and implementation await the external response.
