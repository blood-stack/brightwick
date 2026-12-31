# Brightwick family ideas: 3 Astra medium workers, 1 Astra persistent orchestrator, until 20:00

## Context

Helen posted four ideas in the Ideas thread on 2026-12-31. This plan gives each idea to one worker and ends tonight with a playable preview, a written handoff and a Discord ping to Kevin.

| Idea | Card | Outcome tonight |
|---|---|---|
| Neighbourhood holds the house. Town to the east holds the shop | `town` | Playable |
| Beach south of town with shells and ocean fish | `beach` | Playable |
| No decorating. The game arrives decorated | `ready-made-home` | Controls gone, three layouts for Helen to choose from |
| Ensuite bathroom with the bath cutscene | `bathroom` | Playable |

**Settled by Kevin:** 3 Astra medium workers at a time, one idea each. This replaced 4 at low effort at 15:07, before any worker started. `town`, `bathroom` and `ready-made-home` start first. `beach` starts as soon as one worker process exits, without waiting for its merge. Mock up decor for Helen first. Preview only: no merge to `main`, tag, production deploy or version bump.

**Settled by this plan:** Town and beach are new rooms, not a larger courtyard. Each idea then owns its own files and the courtyard triangle budget (99,796) stays safe. The greenhouse stays, because farming is central for the family. The Snow Market stall goes, because it only sells decorations.

## Findings that shape the run

| Fact | Evidence | Consequence |
|---|---|---|
| `persistent` is a real effort level, on `gpt-6.3-astra` only | `~/.codex/models_cache.json` | Workers `gpt-6.3-astra` medium, orchestrator `gpt-6.3-astra` persistent |
| The repo is public | `gh repo view` | No Discord IDs, message text or links in any commit |
| Rooms 0–14 are hard-coded in several files | `runtime.js`, `adventure-host.mjs`, `village-state.js`, `estate.js`, `rooms.blood`, `abi.blood` | The orchestrator commits a scaffold before any worker starts |
| Story and stars require placing stones and furniture | `snow-ball.js`, `achievements.js`, `quests.js` | Removing decorating alone would block the story. The card must fix this |
| `playwright-core` does not resolve from the repo | `require.resolve` fails | Set `NODE_PATH` to a new private install, see Commands |
| Load is about 45–55 on 9 cores | `uptime`, `top` | Workers run focused checks only. One full build or suite at a time |

### Browser: Blood Browser

Kevin chose [context-dot-dev/blood-browser](https://github.com/context-dot-dev/blood-browser) for both Playwright and hands-on headless checks. It replaces `agent-browser`. Version 0.1.14, MIT, written in Blood, no Chromium inside.

| Documented fact | What it means here |
|---|---|
| Playwright attaches with `chromium.connectOverCDP` to `blood-browser serve --cdp` | New checks use this. Existing repo scripts launch Chrome and stay unchanged |
| It implements WebGL 2 in software | Brightwick may run. This is unproven until the gate below |
| A draw is cut at 1.2 s, then at 350 ms once a page has drawn for 2.4 s. A cut draw reports `OUT_OF_MEMORY` and can miss geometry | Likely on this busy machine. A missing object may be a browser limit, not a game bug |
| No security audit yet. Pages can reach private addresses and local files by default | Open only the local Brightwick origin, using `--allow-origin` and loopback |
| Docs ask for Node 24 and `playwright-core@1.66.1`. This machine has Node 22.15 | The gate checks the pair that is installed |

**Gate, before the scaffold:** load the current 3.6.0 game at 1280x720 and 390x844 on Low graphics. Require a WebGL 2 context, a loaded Wasm module, a walking input that moves Kevin, a readable screenshot and no GL error.

- **Pass:** all play checks and screenshots use Blood Browser.
- **Fail, or a later draw is cut:** use Blood Browser for DOM, input and state checks. Take only the affected pictures in a fresh installed Chrome that the script closes. Name each such picture in the handoff.

**Gate result, 15:04 on 3.6.0 at machine load 70:** both sizes started with WebGL 2 and Wasm, and holding A moved Kevin. Both also reported GL error 1285 and a draw cut at the 1.2 s limit. The house lost geometry and characters were missing from the pictures.

- Use Blood Browser for controls, text, state, saves and the bath timeline.
- Accept a Blood Browser picture only when `getError()` is 0 and the console has no cut-draw warning.
- Take every other picture in installed Chrome, one browser at a time, and close it.

**Other browsers stay running.** The orchestrator stops only browsers that this run started.

## Order of work

1. **Publish the plan.** Write this file to `plans/family-ideas.md`, the worker prompt to `prompts/family-ideas-worker.md` and the orchestrator prompt to `prompts/family-ideas-orchestrator.md`. Commit `docs(plan): add family-ideas` and push. Leave the seven untracked asset paths alone.
2. **Private status script.** Keep it and its settings outside this repository. It filters private text and mentions only Kevin.
3. **Install Blood Browser** and run its gate. Record the result in `plans/family-ideas.md`.
4. **Launch the orchestrator** as a user service, so it survives this session.
5. **Orchestrator:** integration worktree, scaffold, run the 4 cards with 3 workers at a time, verify, merge, play, hand off.

## Scaffold (orchestrator, before workers)

Branch `swarm/family-ideas` in `.worktrees/family-ideas`, from current `main`. Commit `feat: scaffold town, beach and bathroom rooms`.

| Room | Name | Way in | Way back |
|---|---|---|---|
| 15 | town | Courtyard east gate at (17, 1). Arrive (−8.5, 0) | Within 1.25 m of (−9.2, 0) to room 0 at (16, 1) |
| 16 | beach | Town south path at (0, 9.2). Arrive (0, −8.5) | Within 1.25 m of (0, −9.2) to room 15 at (0, 8) |
| 17 | bathroom | Bedroom east door at (4.3, 1). Arrive (−3, 1) | (−4.3, 1) to room 7 at (3, 1) |

- **Shop door:** town (0, −4) opens room 3. Leaving room 3 returns to town (0, −2.4).
- **Bounds:** rooms 15 and 16 use |x|, |z| ≤ 10 with the whole family present, like Star Lake. Room 17 uses 4.6 × 3.6. None is a camping trail room.
- **Registries to extend:** room lists and entry guards in `web/runtime.js`; `validPlace`, scene `rooms` and scene durations in `scripts/adventure-host.mjs`; `checkpoint` in `web/village-state.js`; `parents`, `doors` and `estateSpace` in `web/estate.js`; `gates`, `labels`, `duration` and `features` in `web/adventures.js`; titles and `body.dataset.room` in `web/village.js`; `arrange_room` and `room_clear` in `rooms.blood`; the mesh and model dispatch in `abi.blood`.
- **Model families:** 12 `beach` (0–4 shells, 5–10 ocean fish) and 13 `bath` (0 bubbles, 1 bubble handful, 2 towel, 3 dryer, 4 air stream).
- **Stubs:** each new Blood file exports a floor and a clear function. Each new web module exports `enabled`, `restore`, `apply`, `nearby`, `open` and `draw`, the shape in `web/family-bedtime.js`.
- **Saves:** keep layout 5 and version 1. Older clients already send unknown rooms to a safe start.
- **Gate:** `blood check`, `blood test --release`, `pnpm build`, `node tests/adventure-rooms.mjs`, `node tests/estate-walk.mjs`, `node tests/village-state.mjs` all exit 0. Extend `tests/adventure-rooms.mjs` first and see it fail on room 15.

## Shards

| Card | Branch and worktree | Owned files |
|---|---|---|
| `town` | `swarm/ideas-town`, `.worktrees/ideas-town` | `town.blood`, `town_tests.blood`, `world.blood`, `sim.blood`, `snow.blood`, `web/town.js`, `web/landmarks.js`, `web/estate.js`, `tests/town.mjs` |
| `beach` | `swarm/ideas-beach`, `.worktrees/ideas-beach` | `beach.blood`, `beach_tests.blood`, `web/beach.js`, `web/inventory.js`, `tests/beach.mjs` |
| `ready-made-home` | `swarm/ideas-ready-made-home`, `.worktrees/ideas-ready-made-home` | `web/ready-made-home.js`, `web/{decorating,paving,market,placement,quests,achievements,snow-ball,story-compass,guide,village,index}.*`, `tests/ready-made-home.mjs` |
| `bathroom` | `swarm/ideas-bathroom`, `.worktrees/ideas-bathroom` | `bathroom.blood`, `bathroom_tests.blood`, `estate_rooms.blood`, `bedroom.blood`, `web/bath-time.js`, `tests/bath-time.mjs` |

Blood files live in `brightwickcore/`. All four depend only on the scaffold. Existing tests that a card breaks on purpose are reported by the worker and updated by the orchestrator at merge. Only the orchestrator edits scaffold registries, `package.json`, `deploy/`, `README.md` and `docs/`.

## Cards

### `town`
- **Goal:** walk from the courtyard's east gate into a town square where Snowdrop Tailors stands.
- **Contract:** `pub fn town(mut m: Mesh, variant: i32)` and `pub fn town_clear(p: math.Vec2, variant: i32) -> bool`. Move the tailor building from (6, 22.4) to town with its door at (0, −4). Add a square, benches, lamps and three clearly closed plots for later shops. No new neighbours yet.
- **Courtyard:** remove the shop, its shadow, chimney and bushes, the south lane, the court and the market stall, with their collision. Close the south fence and open the east gate at (17, 1). Retarget the tailor thought and patrol stop to the gate. A save standing in the removed lane restores at (0, −4).
- **RED/GREEN:** `tests/town.mjs` walks each of the four leaders gate → square → shop → square → gate, and checks that no courtyard point beyond z = 17.74 is legal.
- **Done-check:** `blood test --release && pnpm build && node tests/town.mjs && node tests/estate-walk.mjs` exits 0.
- **Commit:** `feat(town): move Snowdrop Tailors to an eastern town`

### `beach`
- **Goal:** collect shells and catch ocean-only fish south of town.
- **Contract:** `pub fn beach(mut m: Mesh, variant: i32)`, `beach_clear`, `shell(mut m: Mesh, kind: i32)`, `ocean_fish(mut m: Mesh, kind: i32)`. Sand spans z −10 to 3 and ocean lies beyond. A pier at x = −5 runs from z 3 to 7 with the line cast toward +x, as in `web/star-lake.js`.
- **Play:** five shell kinds at eight spots, refreshed on each visit. One press collects a shell, and the inventory shows unlimited counts. Six ocean species use `fishing.open` with their own catalog and never appear in the pond or lake. The other three family members help on the pier.
- **Save:** `beach: {version:1, shells:[5 counts], total, catches}`. `apply` accepts only valid shell and catch actions.
- **RED/GREEN:** `tests/beach.mjs` covers pickup, refresh, reload, invalid actions, species separation and walking bounds.
- **Done-check:** `blood test --release && pnpm build && node tests/beach.mjs && node tests/fishing.mjs && node tests/star-lake.mjs` exits 0.
- **Commit:** `feat(beach): add shells and ocean fishing`

### `ready-made-home`
- **Goal:** nobody can or must decorate, and Helen can compare three finished looks.
- **Contract:** `export const layouts` holds three authored layouts, each with living-room pieces, a wall finish, paths and yard pieces that pass `allowed()`. `layoutFor(search)` returns 0–2 from `?decor=1|2|3` and defaults to 0. Suggested directions: evergreen and cream, cranberry hearth, moonlit blue.
- **Remove:** Decorate, Paths and Snow Market buttons, the P and O shortcuts, prompts, guide text and quests.
- **Keep:** saved `decorating`, `paving` and `market` data stays byte-for-byte in the save and is not drawn. This keeps the change reversible.
- **Story and stars:** Kevin's first favour becomes "visit Kevin at the tree", completed by talking to him within 2.5 m. Stars that need placement count as earned. Star bit order does not change. Earlier progress never decreases.
- **RED/GREEN:** `tests/ready-made-home.mjs` finishes the story from an empty save with no placement, proves old decor data survives a save, and validates all three layouts.
- **Done-check:** `pnpm build && node tests/ready-made-home.mjs && node tests/snow-ball.mjs && node tests/quests.mjs && node tests/village-state.mjs` exits 0.
- **Commit:** `feat(home): replace decorating with ready-made layouts`

### `bathroom`
- **Goal:** open a door in the bedroom, enter a large luxurious bathroom and watch the bath scene.
- **Contract:** `pub fn bathroom(mut m: Mesh, variant: i32)`, `bathroom_clear`, and `bath_prop(mut m: Mesh, kind: i32)` for family 13. Include a glass walk-in shower, toilet, double sink with mirror and a large freestanding tub. Open the bedroom's east wall at (4.3, 1) to match the west door.
- **Scene `bath`, 22 s:** 0–3 Kevin runs the water, Helen adds bubbles, Filippe and Harry climb in. 3–8 they enjoy the bubbles. 8–10 Filippe puts a handful on Harry's head. 10–13 Harry laughs with joy. 13–16 they climb out and Kevin wraps them in towels. 16–21 Helen dries both with a high-velocity dryer, fur rippling. 21–22 fluffy pose.
- **Rules:** any of the four can start it. Follow `web/family-bedtime.js` for replay, Done, shared play and reduced motion. The camera must show both faces during the bubble and laugh beats.
- **RED/GREEN:** `tests/bath-time.mjs` checks each beat's time, all four roles, finish rules, replay, and that walking positions do not change.
- **Done-check:** `blood test --release && pnpm build && node tests/bath-time.mjs && node tests/family-bedtime.mjs && node tests/estate-walk.mjs` exits 0.
- **Commit:** `feat(bathroom): add the ensuite and family bath scene`

## Worker prompt

See `prompts/family-ideas-worker.md`. The only variable is `{{card}}`, which takes a card name from the table.

The prompt file is the source of truth.

**Depth pass.** Expert gap: hidden dependencies between decorating and story progress. Raw material: the engine contract and existing scenes. Method: failing test first, then inspect renders at two sizes. Outside judge: deterministic checks rerun by the orchestrator, then Helen's choice of layout.
**Adapter notes.** Plain sections suit Astra at medium effort. No persona or reasoning instructions.
**Eval set (prepared, not run).** Each card's done-check, a forbidden-file diff check, and a check that the report matches rerun exit codes.
**Residual risk.** Rooms may still look plain. The orchestrator's visual review and one retry cover this.

## Orchestrator prompt

See `prompts/family-ideas-orchestrator.md`.

The prompt file is the source of truth.

## Commands

```bash
# Launch the orchestrator. The hard stop at 20:05 is a safety net.
cd /home/kevin/coding/blood/brightwick
systemd-run --user --unit=brightwick-ideas --working-directory="$PWD" \
  --setenv=PATH="$PATH" \
  --setenv=NODE_PATH="$HOME/.local/share/brightwick/browser/node_modules" \
  timeout --signal=INT "$(( $(date -d '20:05' +%s) - $(date +%s) ))" \
  codex exec -m gpt-6.3-astra --effort persistent -C "$PWD" \
  -o "$HOME/.local/share/brightwick/ideas-orchestrator.md" \
  "Follow prompts/family-ideas-orchestrator.md"

# The orchestrator launches each worker (card = town | beach | ready-made-home | bathroom).
codex exec -m gpt-6.3-astra --effort medium --no-subagents -C ".worktrees/ideas-$card" \
  -o "$HOME/.local/share/brightwick/ideas-$card.md" \
  "$(sed "s/{{card}}/$card/g" prompts/family-ideas-worker.md)"

# Browser install, before launch: pinned release, checksum verified, no installer script
d="$HOME/.local/share/brightwick/browser"; mkdir -p "$d" && cd "$d"
gh release download v0.1.14 -R context-dot-dev/blood-browser -p blood-browser-linux-x64.gz -p SHA256SUMS
sha256sum --ignore-missing -c SHA256SUMS   # must report OK before the next line
gunzip -k blood-browser-linux-x64.gz && install -m 755 blood-browser-linux-x64 "$HOME/.local/bin/blood-browser"
npm install --prefix "$d" playwright-core@1.66.1

# One browser per agent, on its own port. Stop it when the check ends.
# Browser ports: orchestrator 9440, town 9441, beach 9442, ready-made-home 9443, bathroom 9444
# Game ports:    orchestrator 5340, town 5341, beach 5342, ready-made-home 5343, bathroom 5344
blood-browser serve --cdp --port 9441 --allow-origin=http://127.0.0.1:5341
```

The launch commands are unverified until step 4, because planning mode is read-only. Before launch, prove both effort levels with a one-line `codex exec --ephemeral -s read-only` probe. Then run the Blood Browser gate.

## Handoff

`docs/handoffs/family-ideas.md` on `swarm/family-ideas`, linked from the final ping:

- State of each idea with branch, commit and proof.
- Preview links: Vercel branch preview, Wi-Fi and Tailscale, each opened before listing.
- The three decor links and screenshots, with one question for Helen: which look?
- Failures, skipped checks and known limits.
- Exact next steps to release after approval.

## Progress

- [x] Plan and prompts written
- [x] Blood Browser gate, run 15:04 at load 70: partial
- [x] Scaffold
- [x] town, merged
- [x] beach, merged
- [x] ready-made-home, merged
- [x] bathroom, merged
- [x] Merged playtest and handoff

## Run log and review notes

- 15:06 Toronto. Recorded the seven original untracked paths in the main checkout. All work uses isolated worktrees. The launch script reported success. No second launch message after the restart.
- 15:08. Fast-forwarded the clean integration branch from `2f2da9f` to `50bb61f` before creating any worker checkout. Read-only Astra probes returned READY at persistent and medium effort.
- 15:09. RED on the installed 3.6.0 Wasm. `node tests/adventure-rooms.mjs` exited 1 at the first room 15 visit with “Unknown village room”. The shared-host test also reproduced an accepted whole-record bath edit before the new action guard.
- 15:12. Scaffold gate passed. `blood check`, `blood test --release` (163/163), `pnpm build`, `node tests/adventure-rooms.mjs`, `node tests/estate-walk.mjs` and `node tests/village-state.mjs` exited 0. The estate, adventure hooks, village and adventure network (19/19) tests passed too. `pnpm refresh-wasm` and `node scripts/prepare.mjs --vercel --dry-run` exited 0.
- The new outdoor rooms use the native follower camera without activating an expedition. The host and solo client share the bath clock. The shop now has town as its parent. Tests exercise all four walkers, the new return positions and new prop IDs. These are placeholder floors until the cards land. Only the integration branch carries refreshed deploy files.
- Next run town, bathroom and ready-made-home together. Launch beach on the first exit, before retries. Review each owned diff and rerun each card before merging.

## Verification

- [x] `git ls-files --error-unmatch plans/family-ideas.md prompts/family-ideas-worker.md prompts/family-ideas-orchestrator.md` exits 0.
- [x] The launch status was accepted once by the status service.
- [ ] The Blood Browser gate result is recorded, and every Chrome fallback picture is named.
- [ ] All four done-checks pass on the merged branch, rerun by the orchestrator.
- [ ] `blood check`, `blood test --release`, `pnpm build`, `pnpm test` and `node scripts/prepare.mjs --vercel --dry-run` exit 0 on the merged branch. `pnpm test` includes the new tests.
- [ ] A 3.6.0 save loads with progress intact and its decor data unchanged.
- [ ] The preview serves the pushed commit. `main` and production still serve 3.6.0.
- [ ] A scan of the branch diff finds no Discord IDs, private messages or credentials.

## Risks and rollback

- **Paired village:** its host runs 3.6.0. The preview cannot join it, so shared play is tested only on the temporary host.
- **Young browser:** Blood Browser was first released on 2026-12-25. A failure there does not fail a card until Chrome shows the same fault.
- **Scaffold delay:** all workers wait for it. If it has not passed by 16:15, launch `ready-made-home` first and tell Kevin.
- **Merge overlap:** `rooms.blood`, `abi.blood` and `village.js` have one owner each after the scaffold.
- **Rollback:** delete the `swarm/*` branches. Nothing reaches `main` except the plan and prompts.

## Bath wardrobe follow-up

- [x] Keep the preview scope. Reuse the pool poses throughout bath time, with Harry's trunks confined to the pool. Preserve the towel scene, adult outfits and saved clothes.
- [x] Verify separate renderer keys. The regression first failed with the everyday key 1876 during the bath. After rebuilding, the bath mesh matched Filippe's pool model and Harry's torso and legs contained only fur. Closing restored the fitted outfits.
- [x] Run the full pnpm test suite and verify the Vercel Wasm inputs. Both passed. Revert this change together with its Wasm files if the wardrobe persists outside the scene.
