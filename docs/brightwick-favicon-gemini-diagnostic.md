# Brightwick favicon and always-visible top-left logo: Gemini design handoff

Paste `01-brightwick-favicon-prompt.md` into Gemini (Nano Banana / image + reasoning mode) as one message, and attach files `02`–`10` from the same folder.

## 1. Question

Which single square mark should become Brightwick's browser favicon and app icon, and how should the brand sit at the top left of the game at all times, the way Bullet's `BULLET` wordmark does: (A) a miniature snowy sign plate carrying the wordmark initial, (B) promote the cottage-and-wisteria badge that already sits inside the wordmark, or (C) a new Snow Ball glyph built from the story?

Brightwick is a light, cozy winter village. Bullet is a dark, heavy sniper game. The Bullet pattern is the structural reference only: one always-visible top-left wordmark that is also a button, a penalty line under it, a flat two-colour square icon, a maskable variant and a 180 px Apple touch icon. Copy the structure, not the blood-red look.

## 2. Constraints

- Brand: Brightwick is a cozy 3D winter village for phones and computers. Kevin, Helen, Harry Pawter (a teddy bear) and Filippe (a seal) all lead. The current story is Harry's Snow Ball. Published at https://bloodstack.dev/brightwick/ at v3.7.0.
- Tone: cozy, snowy, hand-lettered, Animal-Crossing-adjacent. No gore, no photoreal textures, no horror.
- The mark must read at 16 × 16 CSS pixels on a white tab bar, a dark `#202124` tab bar, cream HUD panels and the sky-blue page background.
- It must be a flat glyph with an opaque plate or heavy outline. No gradients in the 16 px variant; the current wordmark uses two `linearGradient`s (`oak`, `icing`) that must not survive into the icon.
- It must not read as a real-estate, hotel, bank or weather app. A plain cottage glyph is the biggest collision risk. A plain snowflake is the weather-app collision.
- No family member may be the mark. Four characters share the game equally, so featuring one breaks that.
- The in-game brand must never cover the play area, the 44 px top-right menu button, the bottom-centre action prompt, or the existing top-left quest pill's text. It must remain a tap target of at least 44 × 44 px on phones and must not move the quest pill into the avatar strip.
- The top-left brand must be recognisably the same family as the shipped 330 × 96 wordmark, which stays in the Menu popover and on the camp page.
- Ship vectors first. The whole `web/` tree already gzips to 2,595,219 bytes; a full raster size ladder is not wanted.

## 3. Current setup

Measured 2026-12-31 21:24–21:34 EST, repo `blood-stack/brightwick`, branch `main` at `5bf7507` (last commit 2026-12-31 17:17 EST), changelog version v3.7.0.

| Asset | Current state | Evidence |
|---|---|---|
| Browser favicon | Deliberately blank: `<link rel="icon" href="data:,">` | `web/index.html` line 23 |
| Web app manifest / maskable icon | None | no `manifest` reference in `web/index.html` |
| Apple touch icon | None | no `apple-touch-icon` in `web/index.html` |
| Camp page tab icon | The 330 × 96 wordmark used directly as the icon: `<link rel="icon" href="brightwick.svg">` | `web/camp.html` line 6 |
| In-game brand | Only inside the Menu popover, rendered 98 × 29 px, crowded against the gift icon and the "Snow Ball 0/4" label | measured with DevTools at 390 × 844 |
| Camp page brand | Header `<img>` at `min(42vw,175px)` in the top left | `web/camp.html` |
| Wordmark asset | `web/brightwick.svg`, `viewBox 0 0 330 96`, 3,845 bytes: a snowy oak sign, 8 baked letter paths, a cottage group, wisteria, 3 red berries, 2 gradients | file measured |
| Link preview art | `assets/social-preview.png`, 1280 × 640 RGB PNG, 550,368 bytes; wordmark drawn about 390 px wide above the family | `file` on the asset |
| Whole web bundle | 3.5 MB on disk, 2,595,219 bytes gzipped | `tar -c web \| gzip -9 \| wc -c` |

Live layout, measured from the game page, not estimated:

| Surface | Box (x, y, w, h) | Note |
|---|---|---|
| Header (390 × 844) | 20, 20, 350, 44 | `left: 20px`, `right: 20px`, `align-items: flex-start` |
| Quest pill "Visit the tree" | 20, 20, 153, 44 | occupies the exact slot a top-left brand would want |
| Menu button (right) | 326, 20, 44, 44 | 44 px tap target, `aria-keyshortcuts="M"` |
| Menu popover (390 × 844) | 98, 12, 280, 539 | fixed 280 px width, also at 1440 × 900 (`1148, 12`) |
| Wordmark inside the popover | 182, 29, 98, 29 | squeezed to 29 px tall at both sizes |
| Camp header logo | about 175 × 51 px at 1000 px viewport | `min(42vw,175px)` |

Colour tokens and measured contrast, read from `web/style.css` and computed fresh:

| Token | Hex | Role | On `#ffffff` | On `#fff7e4` | On `#202124` |
|---|---|---|---|---|---|
| cream | `#fff7e4` | buttons, panels, sign icing | 1.07 : 1 | — | 15.08 : 1 |
| wood | `#815138` | button border, sign outline | 6.63 : 1 | 6.21 : 1 | 2.43 : 1 |
| shadow wood | `#613625` | 3 px lower button shadow | — | — | — |
| ink | `#41291d` | body text | 13.46 : 1 | 12.62 : 1 | — |
| teal | `#236451` | pressed/selected buttons, accents | 6.97 : 1 | 6.53 : 1 | — |
| amber | `#ffad35` | window light, story roof | 1.86 : 1 | 1.74 : 1 | 8.65 : 1 |
| berry red | `#df4336` | wisteria berries | 4.21 : 1 | 3.94 : 1 | — |
| sky | `#c2daec` | page background | 1.44 : 1 | — | — |

Consequence, and the inversion from Bullet: Bullet was a dark game whose bone wordmark vanished on a light tab bar, so it added a `#0c0505` plate. Brightwick is a light game: its cream sign (`#fff7e4`, 1.07 : 1 on white) and amber window (1.74 : 1 on cream) vanish on light surfaces, and only the wood outline `#815138` clears any tab bar. So a Brightwick tab icon needs an opaque wood plate or a heavy wood outline; the white snow and icing cannot carry the edge on their own.

Wordmark legibility math, from the SVG stroke widths:

- Letter strokes are 11 user units; the icing highlight is 7.8 units.
- At the shipped menu size of 164 px (`h1 img{width:164px}`) the scale is 0.497, so strokes draw 5.47 px and 3.88 px.
- At a 16 px tab icon the scale is 0.0485, so strokes draw 0.53 px and 0.38 px: invisible. 8 letters at 16 px is not a viable icon.
- If the cottage badge alone (79 × 78 units) is scaled into a 512 px square, its 3.5-unit outline draws 22.7 px and its window 22 units draw 143 px; at 16 px the outline is 0.71 px. The badge needs redrawing, not just scaling.

Bullet's shipped pattern, for structure only (measured from `/home/kevin/coding/blood/bullet`):

| Piece | Bullet value |
|---|---|
| Top-left brand | `#pause` button holding `logo.svg` (240 × 80), always visible, opens Settings |
| Brand width | `--brand-w: clamp(150px, 47vw, 250px)`, height = `--brand-w / 3` |
| Brand offsets | `left: calc(max(24px, safe-left) - 12px)`, `top: max(10px, safe-top)`; `drop-shadow(0 2px 5px #000c)` only |
| Shrink rules | 180 px when height ≤ 360; 132 px when width ≤ 360 |
| Penalty line | credits under the brand at `top + --brand-h`, hidden while a dialog is open |
| Icon | `favicon.svg`, 512 plate, `rx 96`, two flat colours, 468 bytes |
| Maskable | `icon-maskable.svg`, full bleed, mark inside the 409.6 px safe circle, 536 bytes |
| Apple touch | 180 px opaque PNG, 1,199 bytes, regenerated by `scripts/icons.sh` |
| Wordmark | `logo.svg` 16,767 bytes with Anton outlines baked in; no font request |

## 4. Files to attach for context

Attachment set: [/tmp/web-handoff-brightwick-logo-wtBcRG](/tmp/web-handoff-brightwick-logo-wtBcRG) (prompt is file `01`).

| File | Shows | Why it matters |
|---|---|---|
| `01-brightwick-favicon-prompt.md` | this handoff as one megaprompt | paste this one |
| `02-brightwick-game-1440.png` | live gameplay at 1440 × 900 | the top-left slot, the empty sky and the quest pill the brand must coexist with |
| `03-brightwick-menu-390.png` | the Menu popover open at 390 × 844 | the only place the wordmark appears in game today, squeezed to 98 × 29 |
| `04-brightwick-camp-header.png` | the camp page at 1000 px | the best existing top-left lockup and the cottage-and-wisteria badge at readable size |
| `05-brightwick-wordmark.svg` | the 330 × 96 wordmark source | plate shape, letter strokes, gradients, badge geometry |
| `06-brightwick-social-preview.png` | 1280 × 640 link preview | the art direction and the wordmark in context |
| `07-brightwick-style.css` | header, nav, button and wordmark CSS | exact sizes, colours, safe-area handling and the 164 px menu wordmark |
| `08-bullet-logo.svg` | Bullet's shipped wordmark | the reference treatment: heavy wordmark that survives as a button label |
| `09-bullet-favicon.svg` | Bullet's shipped favicon | the two-colour plate grammar the square mark should match in spirit |
| `10-bullet-top-left-crop.png` | Bullet live at 390 × 844, top 230 px | the reference composition: wordmark plus credits in the top-left corner |

## 5. What to calculate

- Minimum stroke: at 16 px a glyph element needs about 1.5 device pixels, so no element may be thinner than 9.4 percent of the icon width. Say which elements violate that in each direction.
- Negative space: any two touching shapes need at least 1 px of separation at 16 px, else they merge.
- Plate geometry: the plate is what carries contrast. Give its corner radius as a fraction of 512 and its inner padding, and show that the artwork clears 3 : 1 against `#ffffff` and `#202124` without relying on the cream fill.
- Maskable safe zone: for a 512 px maskable icon the guaranteed visible circle is 409.6 px diameter centred in the square; keep the mark inside it and the outer 10 percent as bleed.
- Apple touch 180 px: no transparency, so the plate colour is part of the design.
- Top-left budget at 390 × 844: 350 px is available across the header, the menu button takes the last 44 px, the quest pill currently takes 153 px. Show the exact boxes for your proposal and prove nothing overlaps at 320 × 568, 390 × 844 and 844 × 390.

## 6. Ask

1. Give three distinct directions with a one-line rationale each: (A) miniature snowy sign plate with an icing initial, (B) the existing cottage-and-wisteria badge promoted to a square plate, (C) a new Snow Ball glyph from the story. Add a fourth only if it clearly beats all three.
2. For each direction describe the flat glyph as geometry only: shapes, overlaps, negative space, and exact hex values from the token table. Provide real SVG markup for the 16 px-optimised variant.
3. Render each direction at 16, 32, 64 and 512 px on `#ffffff`, `#202124`, `#fff7e4` and `#c2daec`. State which direction you would ship and why.
4. Prove the 16 px form: list every element against the 9.4 percent minimum, and give the reduced form (which detail drops, at what size it can return) if the full mark fails.
5. Produce the delivery files as descriptions plus SVG: `favicon.svg` (any size), `icon-maskable.svg` (safe-zone respected), a 180 px opaque `apple-touch-icon.png` layout, and the `site.webmanifest` fields, matching Bullet's `scripts/icons.sh` regeneration approach.
6. Specify the always-visible top-left lockup at four viewports (320 × 568, 390 × 844, 844 × 390, and ≥ 1000 px wide): element, px size, `left`/`top` including `env(safe-area-inset-*)`, z-order versus the quest pill, what the brand tap opens, and the focus-visible treatment. On phones prefer an icon-only 44 px button that opens the Menu; on wide screens a wordmark-sized brand. Say where the quest pill goes in each case.
7. Fix the Menu header: today the wordmark renders 98 × 29 inside a 280 px popover beside a gift icon. Give the corrected header layout (wordmark size, what moves, what the 0/4 counter does) so the brand reads without shrinking the buttons.
8. Name the direction you would reject and the concrete reason, plus one direction we did not list that you considered and dropped. Say whether the cottage stays inside the wordmark, and mark every claim about real browser or OS icon rendering as unverified.

## 7. Falsifier

Which single measured number would have to be wrong for your recommendation to fail? The intended falsifier is the wordmark stroke width: 11 user units draw 0.53 px at a 16 px icon. If a reduced 16 px form of the existing eight-letter wordmark can reach 1.5 px strokes and still read, no new square mark is needed and the recommendation is void.

## 8. Reuse boundaries

This doc records a design decision at `5bf7507`, 2026-12-31. Append a dated snapshot when the wordmark, palette or header layout changes; start a new file if the decision moves from "choose a mark" to "build and verify the icon set". Never let this doc carry secrets, account data or private context; it is public-safe aggregate only.
