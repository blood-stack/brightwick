# Sitting and dancing ignored the cropped canvas

## Symptom

At the Snow Market bench and while dancing, setting Graphics → View width below
100% or checking Square squeezed the close-up. The family looked narrower than
the room and props. The walking view, the greenhouse and the 3.2.1 Square fix
looked correct, so only activity close-ups regressed.

Reported 2026-12-31 while sitting on the bench with the Camera open. The camera
image in the report showed the group compressed inside the cropped canvas.

## Impact

Every activity close-up and the dance camera used the window dimensions. On a
1280 × 720 window at 50% width, a 640 × 720 canvas rendered the bench family at
half the horizontal pixel scale. Square produced the same 0.5625 squeeze that
was fixed for the walking camera in 3.2.1. Group Photo, dance framing and every
`frameActivity` close-up inherited the defect.

## Evidence

Chrome, `?bench`, `brightwick.quality=5`, saved place at the bench
(`room:0, x:-9.5, z:5`). Pixel scale per axis is
`canvas.clientWidth * |camera x axis|` against
`canvas.clientHeight * |camera y axis|`.

Before the fix, bench close-up:

| View width | Square | Canvas | x scale | y scale | Ratio |
| ---------- | ------ | ------ | ------- | ------- | ----- |
| 100%       | off    | 1280 × 720 | 438 | 438 | 1.000 |
| 50%        | off    | 640 × 720  | 123 | 219 | 0.562 |
| 100%       | on     | 720 × 720  | 123 | 219 | 0.562 |
| 50%        | on     | 640 × 640  | 123 | 219 | 0.562 |

Dance showed the same 0.562 pattern through `emotes.focus` and
`emote-friends.gather`.

## Cause

`village.update` passed `innerWidth`/`innerHeight` to `session.view`,
`heldScene.view`, `respond`, `emotes.focus` and `danceCamera.view`. The WebGL
canvas is sized by the Graphics view (`view.width`/`view.height`), so a narrow
or square canvas received a projection normalized for the full window. The
walking camera was already correct because it reads `view.width`, `view.height`
and `view.fit` through `input[4]` and `input[10]`.

The greenhouse planting camera was fixed earlier by reading `frame.viewport`;
the rest of the activity call sites were never converted.

## Remedy

`village.update` now derives `viewWidth`/`viewHeight` from `frame.viewport`
(the live Graphics view) and passes them to every close-up and the dance
camera, falling back to the window when no viewport is present. Activity
compositions fit the canvas that renders them, so the whole curated group
stays visible and proportions stay uniform. Square therefore fits the square
canvas; View width composes into the narrower canvas. Walking keeps its
full-window crop behavior.

## Verification

- New Node coverage inside `tests/runtime.mjs`: bench-style and dance close-ups
  keep equal pixel axes at 1280 × 720, 640 × 720, 720 × 720, 390 × 844,
  390 × 390 and 568 × 320; a window-sized projection into a 640 px canvas is
  asserted to squeeze, so the regression cannot pass silently. The checks live
  in an existing suite because `package.json` is part of the Wasm release
  fingerprint and must not change between builds.
- New Chrome test `scripts/activity-view-chrome.cjs` run against the preview:
  bench and dance both pass every 100/75/50% width × Square on/off × three
  viewport combination (24 checks each). Before the fix the same measurement
  read 0.562.
- Screenshots at 100% and 50%, Square on and off, show the bench family with
  equal proportions and the complete group inside the canvas.
- `node tests/village.mjs`, `emotes`, `emote-friends`, `photo`, `party`,
  `bench`, `playground`, `snowplay`, `star-lake`, `swim-lesson`,
  `family-bedtime`, `greenhouse`, `quests` and `runtime` pass against the same
  build; see limits below.

## Limits and next steps

- The shipped close-up policy is "fit the composition to the canvas", not
  "crop the sides". A 50%-width dance is a complete but smaller group, which is
  intentional so Group Photo never cuts a family member.
- Full `pnpm test` could not finish in this task because an unrelated,
  uncommitted wardrobe-v2 change set was live in the checkout (`web/runtime.js`,
  six-outfit expectations in tests, rebuilt native ABI). Its
  `tests/inventory.mjs` "Aurora dress" assertion fails independent of this fix.
  Rerun the full suite after that work lands.
- A stale browser tab still needs one reload before judging the change.

## Memory lookup record

- Query: `bench dance photo square width` and `Brightwick crop width square`.
- Matches: `local-browser-stale-module-graph-after-deploy`
  (verified workaround) and the 3.2.1 square-width report. The stale-module
  finding does not apply to the fresh Chrome runs used here; the square-width
  report supplies the axis-scale measurement used as the diagnostic.
- Applicability: reuse the canvas-vs-window projection check and the
  `frame.viewport` remedy from the greenhouse follow-up; no stored permanent
  fix was run.
