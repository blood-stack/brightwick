# Wisteria drawing room

**Ready for local release review on 1 January 2027.** The candidate keeps Brightwick 3.19.0, the Blood/Wasm interface, WebGL2, walking camera and all four models. No publication, deployment, tag or version bump. The single local milestone is `feat: furnish Wisteria's drawing room and restore shared visits`.

## Scope and decisions

Replace room 11, keep the centre open and verify the ordinary hall route and shared visits. The supplied 3.18.0 patch from d031eb8 applied to 3.19.0 c5b5ef0 without conflicts. Its ten paths had no intervening edits. Use disposable saves and a fresh two-player host. Keep input assets, the extracted archive, probes, screenshots and traces outside version control. The only cross-room changes address three shared-host failures observed on this route. No new dependencies or runtime images.

## Progress and evidence

- [x] Preserve the baseline build. Check the patch with `git apply --check --whitespace=error`. Extract the archive outside the checkout, read Verification.md and inspect all 13 reference images plus the two supplied artwork files.
- [x] Apply tests before source. The old room passed 167/169 native tests and 20/21 host tests. It accepted a blocked chair position and rejected the old table position. Apply the remaining hunks and check the reverse patch. The first integrated module matched the supplied build. Eleven captures matched exactly and two differed by one pixel each.
- [x] Exercise each leader, both doors, furniture, the old table area, the rug perimeter, reload and re-entry. Test touch, peer movement, save migration, full orbit, lighting, camera reset, five viewport sizes, flame openings and resource use.
- [x] Fix the rear light, precision on saved positions, ordinary view framing and a stray spark crossing the sample row. Repeat the gameplay, migration, rendering and width checks.
- [x] Reproduce and fix WebP delivery, duplicate first awards and missing hall shadows on shared visits. Verify distinct conflicts still fail. See [incident details](../docs/postmortem/2027-01-01-drawing-room-qa.md).
- [x] Run the full unmodified suite, refresh and verify the release pair, test it locally, review the diff and prepare the local commit. Preserve unrelated files.

## Reproduction and checks

Run from the repository root with the normal network interfaces. No fixture, preload or disabled assertion was needed.

| Check | Final result |
|---|---|
| `blood check` | Passed |
| `blood test --release` | 169 passed, 0 failed, 0 skipped |
| `pnpm build` | Passed |
| `node tests/estate-walk.mjs` | 4/4 leaders, 0 failures |
| `node tests/adventure-network.mjs` | 21 passed, 0 failed, 0 skipped |
| `node tests/multiplayer.mjs` and `node tests/peer-motion.mjs` | Both scripts passed |
| `pnpm test` | 65/65 chained scripts passed, including the focused Node checks |
| `pnpm refresh-wasm` and `node scripts/prepare.mjs --vercel --dry-run` | Passed. Local release installation and byte comparison passed |

The source fingerprint is `404555f922e95b1a88f8119016ea7d373923b8042daa2b1cf5a0979a856b45bc`. The module SHA-256 is `37443f3d1a7a5c012426a41da0646eb793b4c81aba1cfd79c628a4cbd5326b3d`. Compare deploy/brightwick.inputs with .blood/brightwick.inputs and deploy/brightwick.wasm with web/brightwick.wasm. All 23 exports and zero imports matched the control. The local, LAN and tailnet previews each returned HTTP 200 and served the verified module.

## Playthrough

Start the supported preview with `pnpm dev`. Follow the [smoke tests](../docs/smoke-tests.md) in isolated profiles. Blood Browser 0.1.14 cut the control WebGL2 draw short after 1.2 seconds. Playwright drove isolated Chrome 159.0.8154.112 with hardware WebGL2 for complete game frames. The ordinary URL covered the stock layout, doors, keyboard zoom and reset. The game's benchmark mode exposed stick inputs, light time, quality presets and frame data for repeatable checks. Mobile tests used touch emulation at DPR 1.

Kevin, Helen, Harry Pawter and Filippe each walked from the courtyard through the entrance hall and its right door. The room list marked Drawing room as the current room. The compass indicated Entrance hall as the return destination. Each crossed (0, 0.15), pushed against the chair, lamp table, hearth, books, tree and sofa, circled the rug, saved, reloaded, returned to the hall, re-entered and left again. All 24 obstacle stops and four reloads passed. Companions stood clear and the cutaway faded foreground objects when the leader passed behind them. The portrait and landscape sticks moved Helen across the room. No trapped walker or inaccessible floor island was found.

The supplied 1 cm grid checked 664,041 locations. All 315,720 Wasm-accepted points connected and passed host validation. The live 1 mm allowance admitted 245 extra edge points. Every sample of the 3.1 × 4.0 m centre (124,711) and entrance corridor (21,550) passed. Replaying previously valid positions through migration left zero failures. A displaced Filippe save retained four meals on the mat. Two isolated clients shared motion, left and rejoined, and restored both positions. Restart tests covered displaced places and homes, preserved clear positions and rejected invalid live moves.

## Geometry and appearance

| Metric | Original | Candidate |
|---|---:|---:|
| Room triangles | 3,260 | 11,436 |
| Active triangles | 32,072 | 40,248 |
| Vertices, capacity 250,000 | 74,521 | 84,977 |
| Indices, capacity 600,000 | 208,572 | 233,100 |
| Visibility ranges | 5 | 9 |
| Public room objects | 2 | 2 |
| Draw calls | 3 | 3 |
| Wasm bytes | 466,753 | 509,717 |

Use the archive's count probe before replacing the control release. For a later comparison, give the probe a copy of the previous release as its first module. Mesh, object and visibility hashes matched in rooms 7, 10, 12, 13 and 14. Sixteen 960 × 600 day and dusk WebGL2 images matched byte for byte across the hall and kitchen, dining room, landing, bedroom, bathroom, observatory, reading room and separate reading scene.

Inspected 1200 × 740, 1920 × 1080, 2560 × 1440, 390 × 844 and 844 × 390. Checked day, dusk, night, both 30° turns, a complete orbit in twelve steps, all four leaders at the hearth, live wheel zoom and the supplied close-up projection of the same mesh. The fire showed separate log beds, dark openings, serrated tongues and one V tip. The subtle owl and veins were easiest to see up close. The dark TV, six snowy panes, mugs, pleated lamp, curved sofa, pillows and fringe remained visible. No persistent clipping, light leaks, floating furniture, flicker or HUD overlap was visible on the tested routes.

The release retained the supplied framing. Moving the low sparks and limiting the rear light changed 1,130 day pixels, 1,492 dusk, 6,155 full, 335 detail, 395 portrait and 867 turned, each below 0.18% of its frame. The reference probe used Chrome SwiftShader, four samples, the existing renderer and the supplied pixel detector. Only the local probe server's favicon and detector path were adjusted.

| View and framebuffer | Left O | V gap | Right O |
|---|---:|---:|---:|
| Reference 1200 × 740, day and dusk | 48 × 31 | 19 | 48 × 29 |
| Reference 390 × 844, day and dusk | 22 × 13 | 8 | 22 × 13 |
| Live full-width High 1200 × 740 | 43 × 28 | 17 | 42 × 26 |
| Live full-width High 390 × 844 | 22 × 13 | 8 | 22 × 13 |
| Live Low portrait, 242 × 523 | 14 × 8 | 5 | 13 × 8 |
| Live Epic portrait, 488 × 1055 | 28 × 17 | 11 | 27 × 17 |
| Default desktop square, 740 × 740 | 42 × 27 | 15 | 41 × 26 |
| Default phone square, 293 × 293 | 17 × 10 | 6 | 17 × 10 |

The default square, UI margins and quality scaling change actual framebuffer coverage. Each stock viewport passed the detector. At height 844 the first isolated pass was 90 px. All 282 widths from 128 through 409 passed. The sweep sampled every integer width from 30 to 409 plus three fixed readings.

## Performance and limits

Chrome, GTX 1070, ANGLE OpenGL, 4× MSAA, DPR 1, 1200 × 740 viewport, Kevin at (−3, 1), dusk, same camera. Four complete pairs in alternating order, each with 45 warm-up frames and 180 recorded intervals per preset and build. Pool 720 intervals per cell including stalls. FPS is 1000 divided by mean animation-frame interval. These numbers describe browser scheduling on this machine.

| Preset | Mean ms before → after | FPS before → after | Median ms both | p95 ms both |
|---|---:|---:|---:|---:|
| Low 744 × 459 | 25.323 → 25.786 | 39.49 → 38.78 | 16.7 | 33.4 |
| Epic 1200 × 740 | 23.263 → 23.934 | 42.99 → 41.78 | 16.7 | 33.3 |

Both builds had long stalls, up to 767 ms before and 867 ms after. The averages varied substantially between runs. Median render submission stayed at 0.3 ms. There were zero large static uploads during the measured frames or a walk plus 90 idle frames. Each room transition uploaded the two static buffers once.

After twelve exit and return cycles, live counts stayed at five buffers, five textures, six programs, one framebuffer, two vertex arrays and 335 DOM nodes. After garbage collection, JS heap grew from 3,166,440 to 3,470,992 bytes, including 18,100 bytes in the final three cycles. Backing storage settled at 2,563,930 bytes. No console, page, resource or WebGL errors occurred in the final runs. This short check cannot rule out a slow leak. Physical mobile hardware and production were outside this local run.

## Release and rollback

No known gameplay blocker remains in the tested build. Publishing requires separate authorization. Keep the release pair together with the source. To roll back, back up newer saves first and revert the complete milestone. The old table occupies the newly accessible centre.
