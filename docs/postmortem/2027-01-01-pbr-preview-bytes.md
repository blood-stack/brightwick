# Comparing protected preview bytes

The branch preview of `15772c3` reported Ready. An anonymous request redirected to sign-in. Comparing authenticated Vercel CLI 59.1.3 stdout with the local index matched all 14,159 local bytes and then reported extra output. That stopped the comparison before the renderer and binary packs.

Lookup for `vercel curl cmp EOF extra newline protected preview` encountered pre-existing reference and reciprocal-link validation errors in both copies of the incident index. A direct check of the deployment, artifact and shell guidance and registered fixes found no matching remedy.

Writing the response directly with curl returned 14,322 bytes and empty wrapper stdout. The extra 163 bytes were one Vercel feedback tag after the complete local HTML. Its deployment ID matched the authenticated preview record.

The [preview check](../../scripts/check-pbr-preview.mjs) requires a Ready Brightwick preview at the current Git SHA. It accepts the exact page or that page followed by the single known tag for the same deployment. All other files require a byte match. Keep production release checks unchanged.

The initial comparison exited 1. The new matcher tests failed on the missing module, then passed with altered HTML, duplicate tags, other hosts, trailing bytes and changed binary files rejected. The authenticated check at `15772c3` exited 0 for the page, renderer, release Wasm and both model packs. This verifies the preview files only. A future change to Vercel markup requires inspection before changing the matcher.
