# Brightwick persistent wordmark and favicon

Make the full Brightwick sign always visible at the top left of the game,
place the existing quest pill directly beneath it, and give both game pages
the supplied snowy B favicon. Keep the Menu wordmark, camp page branding and
social preview unchanged.

## Scope

- `web/index.html`: add a transparent brand button that invokes the existing
  `#pack` popover, wrap the live `#guide` quest node under it, and replace the
  blank favicon declaration.
- `web/camp.html`: replace the wordmark favicon declaration.
- `web/style.css`: size the brand for desktop, phone and short landscape
  viewports, preserve safe areas, keep a 44 px tap target, and keep the brand
  visible during conversations while hiding the quest and Menu controls.
- `web/favicon.svg`: copy the supplied Option A vector exactly.
- `docs/smoke-tests.md`: add the persistent brand and favicon check.

## Decisions

- The full 330 x 96 wordmark is used at every width. The square B is favicon
  only and never enters game UI.
- Brand widths: 132-155 px on phones, 165-180 px on desktop, 130-150 px on
  screens shorter than 440 px. Aspect ratio stays `330 / 96`.
- Brand button is `position: static`, background and border free, with the
  same `popovertarget="pack"` target as the hamburger. The existing Menu
  handler stays untouched.
- Quest remains the existing `#guide` node. The brand column stacks it with an
  8 px visual gap. No duplicate quest markup or JavaScript.
- Brand is hidden only with existing modal gameplay panels. It stays visible
  during conversations where the old layout hid the whole header, and it sits
  behind the Menu popover's top layer while that menu is open.
- Favicon links are the supplied SVG only. No manifest, service worker or
  other PWA change.

## Checks

- [x] Capture before/after at 320 x 568, 390 x 844, 844 x 390, 1440 x 900 and
      1920 x 1080 (`captures/branding/{before,after}/`).
- [x] Assert brand box, quest box, header, nav and safe-area offsets at all
      five sizes; no overlap or clipping.
- [x] Confirm wordmark and hamburger both open `#pack`.
- [x] Confirm `favicon.svg` is byte-identical to the asset pack and both pages
      reference it.
- [x] Run `pnpm test`.
- [x] Update smoke tests and plan evidence.

## Verification

Measured live in Chrome with the game canvas rendering, 2026-12-31:

| Viewport | Brand box | Quest top | Hamburger | Tap target |
| --- | --- | --- | --- | --- |
| 320 x 568 | 10,10 132 x 44 | 59 | x 266, 44 x 44 | 132 x 44 |
| 390 x 844 | 10,10 155 x 51 | 66 | x 336, 44 x 44 | 155 x 51 |
| 844 x 390 | 10,10 143 x 48 | 63 | x 790, 44 x 44 | 143 x 48 |
| 1440 x 900 | 20,20 180 x 58 | 83 | x 1376, 44 x 44 | 180 x 58 |
| 1920 x 1080 | 20,20 180 x 58 | 83 | x 1856, 44 x 44 | 180 x 58 |

The quest stayed left-aligned under the wordmark, with 8 px from the image
bottom to the pill at every size. Neither box crossed the viewport or the
hamburger. Brand and hamburger each opened `#pack`. `web/favicon.svg` has the
same SHA-256 as the Option A asset, both pages link it, and the server returns
`image/svg+xml`. `pnpm test` passed all suites, including
`tests/branding.mjs`.

## Risks

- The full wordmark is wider than the old 44 px tile. At 320 px the brand and
  quest share the left column while the 44 px hamburger stays right; the
  stacked column must not force the header past the viewport.
- A brand button inherits the game's 44 px button background. Explicit
  transparent, border-free rules are required.
- `#guide` is hidden by existing modal selectors; the brand must not be
  included in those display-none rules.
