# Drawing room browser checks

## Outcome

Resolved locally on 1 January 2027. The release module, the ordinary preview and a fresh two-player host passed the affected routes. No changes to existing villages or the public ABI. Use the drawing room checks in [the smoke guide](../smoke-tests.md) after changing the camera, furniture, room lighting or host.

## Floor and saved positions

The patch passed the supplied grid, but a second pass tried to resume every previously valid point with the actual new Wasm. Among 664,041 samples, 60 positions including (−4.47, −0.50) were left on blocked floor. The host allows 1 mm of slack for live updates. Reusing that tolerance for saves, and using double precision around rotated edges, disagreed with Blood.

Keep the live allowance. Round the local axes and squared distances like Blood and require full clearance for a save. The boundary regression covers blocked and valid neighbours. The repeated scan found zero failed migrations. A disposable Filippe save moved to (−3, 1) with its inventory intact.

## Appearance and camera

- The first orbit exposed three light pools on the rear wall. Limit room 11 lighting to the interior side of the firebox. The normalized red range across a 200 × 82 rear crop fell from 0.412 to 0.047. A second orbit confirmed the result.
- The regular square view cut off the east sofa. The default 120% multiplier gave the walking camera 1.0583 and triggered tracking at the door. Use the automatic viewport aspect and the existing 1.27 overview in this room, keeping player zoom and reset. The projected right rim moved from 1.386 to 0.971 in clip space. Five regular views now fit.
- The adjusted 740 px square showed seven bright runs across the fire instead of six. A floating spark projected 0.00428 m from the central row. Lower that spark row, preserve all three log beds and test the projection in Blood. The regular views and the full 128–409 px sweep passed.

## Two-player visits

1. Both clients failed to decode the wardrobe. The shared host returned 404 for the existing WebP file while the static server returned 200. Serve WebP through the existing allowlist. The HTTP test now verifies MIME type and bytes.
2. Two clients starting a new home received 409 when both claimed identical initial achievements. This also reproduced without the hand-written save fixture. Accept a repeated achievement value only when it equals the value already stored. A distinct competing write still returns 409.
3. Helen received 400 in the entrance hall. Its frame has no walker shadows. The negative offset produced an empty slice for Helen and unrelated data for Kevin. Send sixteen zeros for a missing shadow. Both roles now supply 116 values in the hall and drawing room. Host validation is unchanged. Two fresh profiles saw each other enter, move, separate, reunite and reload without a failed request.

## Test environment and follow-up

Blood Browser 0.1.14 rejected the HTTP-only workers flag in CDP mode. With the documented port option it reached WebGL2, then cut a 1200 × 740 control draw short at its 1.2 s safety limit. Only part of the floor appeared. Isolated Chrome rendered complete frames on the GTX 1070. Two long-running preview processes and one extended timing run received SIGTERM 143. Dedicated tmux sessions kept the previews available. Repeat the interrupted walk in fresh profiles and count only complete matched pairs for timing. All final game sessions were free of console, resource and WebGL errors.

The external incident index returned three existing validation errors for lookups including “blood-browser serve cdp --workers” and “SIGTERM 143 preview Playwright”. The missing local-backup-restore-stdin-confirmation anchor and broken local-hex-terminal-paste-keeps-dictation links prevented a reviewed match. No stored fix was applied. The index and browser guidance already had unrelated edits. They remain untouched. The local findings are in tasks/lessons.md and the regressions above. The external index still needs reconciliation before this report can be registered.
