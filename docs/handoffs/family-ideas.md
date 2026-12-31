# Family ideas handoff

All four ideas are merged and playable on `swarm/family-ideas`. This is a preview. Version 3.6.0 stays on `main` and in production.

| Idea | Branch | Feature commit | State |
|---|---|---|---|
| Town with Snowdrop Tailors | `swarm/ideas-town` | `e01fb09` | Playable |
| Beach with shells and ocean fish | `swarm/ideas-beach` | `6ed07f5` | Playable |
| Ready-made home | `swarm/ideas-ready-made-home` | `63c609c` | Three looks to choose from |
| Ensuite and family bath | `swarm/ideas-bathroom` | `42ac380` | Playable |

## Question for Helen

Which look should Brightwick keep? Add the ending to the preview address.

![The three looks, living room above and yard below](family-ideas-decor.jpg)

1. `?decor=1` evergreen and cream
2. `?decor=2` cranberry hearth
3. `?decor=3` moonlit blue

Preview: https://brightwick-hp-git-swarm-family-ideas-kevin-mok.vercel.app (needs a Vercel sign-in)

## Proof on the merged build

- 59 of 59 checks pass: `blood check`, the build, all 166 Blood tests and every file in `pnpm test`. The files ran four at a time, not through the `pnpm test` command.
- `node scripts/prepare.mjs --vercel --dry-run` exits 0.
- Three routes passed at 1280×720 and 390×844 in Chrome, and at 1280×720 in Blood Browser: courtyard to shop, bedroom to the full bath, and beach with a shell, a catch and a reload.
- Two browsers on a temporary host shared one bath scene and picked up shells into one save.
- Tests load older saves with progress intact and decor data unchanged.

## Fixed while merging

- Saves standing in the closed south lane now restore at the estate entrance.
- The tailor quest and compass lead through the east gate, and the compass works in town.
- Villages decorated by hand keep Kevin's favor.
- Shared play can collect shells and ocean fish. One press picks up a shell.
- The east gate has a lit arch, and the beach scenery reaches the edge of the view.

## Known limits

- Blood Browser cut draws on this busy machine, so every picture came from Chrome on the GPU.
- Blood Browser was not run at 390×844 on the merged build.
- Two-player ocean fishing is covered by the host test, not by two browsers. A partner does not see your rod at the beach.
- The furniture, path and market editors remain in the source, unused, so this can be reversed.
- `README.md` and `docs/contract.md` are updated. `docs/smoke-tests.md` still describes the removed editors.

## To release after approval

1. Set Helen's choice as the default in `layoutFor`.
2. Update `docs/smoke-tests.md`, What's New, the changelog and the version.
3. Merge to `main`, tag, deploy and verify both live sites.
4. Update the paired village host. It still runs 3.6.0.
