# View width fix looked unshipped because the browser tab kept old modules

## Symptom

After releasing 3.0.4, the View width crop still looked like the old shrink-to-fit
behavior in the captain's existing browser tab. At 50% the room and props got
smaller and squeezed instead of cropping. A fresh private window showed the
correct crop. The tab used `http://127.0.0.1:3025/`, then a new `3031` tab also
looked wrong until reopened without the old session's module copy.

## Impact

The fix was live and byte-verified on both public hosts while the reporter still
saw the pre-fix behavior. Two extra diagnostic rounds were spent before the
stale client module cache was separated from the code path.

## Evidence

- `v3.0.4` tag `3aaa86b`; `verify-live.mjs v3.0.4` matched 99 files on
  brightwick-hp.vercel.app and bloodstack.dev/brightwick/.
- Ports 3002, 3025 and 3031 all served the 3.0.4 index, `main.js` with the fit
  aspect and the matching Wasm hash.
- A fresh headless Chrome session on the same URL and window cropped at 50%:
  the mat stayed ~510 px wide and Kevin ~140 px tall while only the sides were
  clipped. The reporter confirmed it works in a private window.
- The old tab kept the pre-fix module graph and painted the previous
  shrink-to-fit frame even after the file changed on disk.
- Diagnostic noise: a saved `brightwick.square=1` with `brightwick.width=50`
  reproduced the old square lens distortion, which looked like the same bug.
  Those exploratory web tweaks were reverted and never committed.

## Cause

The browser session reused the 3.0.3 JavaScript module objects while the server
and deployment already served 3.0.4. `Cache-Control: no-cache` plus ETag
revalidation is not enough for an already-running tab that was never reloaded,
and a private window was the first client with no cached module graph.

## Remedy

Ship and verify the code, then require a fresh client: close the game tab and
reopen it from the same URL, or use a private window / new origin port. Confirm
the title reads `Brightwick 3.0.4` and What's New shows "Crop, don't squeeze"
before judging the behavior. Do not diagnose the camera from a tab that has not
loaded the new title.

## Verification

- Native crop regression passed (152/152) and `pnpm test` passed.
- Chrome at 1440 × 1350: 100% mat 780 px, 50% mat ~710 px clipped, Kevin
  ~180 px in both.
- Live archive and both public hosts matched tag `v3.0.4`.
- Reporter confirmed correct crop in a private window.

## Limits and next steps

Existing tabs still need one manual reload; the release cannot force a module
graph refresh. If repeat reports appear, add an explicit build-stamp indicator
or versioned module entry points rather than debugging the camera again.

## Memory lookup record

- Query: `stale browser cache private window old JavaScript after deploy`
  and `cache-control must-revalidate module reload activation`.
- Matches: `local-browser-reload-request-containment` (verified workaround) and
  `local-static-export-stale-on-content-save` (verified fix); neither applies
  directly because this was a served static module graph in an unreloaded tab,
  not background polling or a prerendered content export.
- Applicability: reuse the activation lesson (verify a fresh client, never
  accept a stale tab as evidence) only; no stored permanent fix was run.
