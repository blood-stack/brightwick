# Family Ideas Testing

This is an unreleased preview of four family ideas, built on version 3.6.0 (the live game still runs 3.6.0) at commit `006e285`.

## Workflow Usage

1. **Kevin at the holiday tree.** Walk to the lit tree in the courtyard, within 2.5 m of its base. Press **C** so Kevin leads: the prompt reads **Welcome Snowball**. Anyone else leading sees **Talk to Kevin**. Tap it or press **F**. The Snow Ball panel opens and Kevin’s favor gets a tick. The prompt appears only until his favor is done.
2. **East gate to town.** Follow the path east past the pond. Stand under the timber arch and its two lamps; the prompt reads **Town**. Tap or press **F**. The compass arrow keeps working in town.
3. **Snowdrop Tailors.** Walk to the shop on the square; the prompt reads **Snowdrop Tailors**. Tap or press **F** to go in. Try a look with numbers **1–6**, drag the mirror to turn and choose **Wear**. Three closed plots with crossed planks wait around the square.
4. **Beach shells.** Take town's south path until the prompt reads **Beach**. On the sand, walk up to a shell; the prompt reads **Pick up shell**. One tap or **F** keeps it. Eight shells wash in on every visit, in five kinds: Coral, Iris, Jade, Amber and Rose. Open **Menu → Inventory** (or press **I**) to count each kind. Leave and return for a fresh set.
5. **Ocean fish.** Stand on the pier until the prompt reads **Fish here**. Cast, wait for the bite, hold to reel and let go before the line turns red. The panel names the bank, **Pier shallows** or **Open sea**. Six species live here: Mint anchovy, Cinder snapper, Tideglass wrasse, Orchid rayfin, Honeycomb tang and Nightfall grouper. They keep their own count, apart from the pond and lake.
6. **Family bath.** Filippe and Harry wear only their fur during the scene. Harry saves his shorts for the pool. Their outfits return when you close the scene. In the family bedroom, walk to the east door; the prompt reads **Bathroom**. Tap or press **F**. Inside, stand on the mat in front of the tub; the prompt reads **Bath time**. Tap or press **F** and watch for 22 seconds: 0s · Kevin runs the tap. Helen adds foam. Filippe and Harry climb in! · 3s · A sea of bubbles · 8s · Filippe gives Harry a bubble crown · 10s · Harry Pawter laughs! · 13s · Kevin wraps them in warm towels · 16s · Helen turns on the dryer · 21s · All fluffy! Alone, choose **Replay** (**R**) or **Done** (**F**). With two players, the panel says **One of you tap Done to allow replay.**
7. **Ready-made home.** The house and courtyard come furnished. The **Decorate** button in the house, **Paths** outside and **Snow Market** outside are gone. Anything you placed before stays in the save but nothing draws it. Pick a look by ending the address with `?decor=1` for evergreen and cream, `?decor=2` for cranberry hearth or `?decor=3` for moonlit blue. Any other value shows the first look.

**Play together.** In the shared village a bath invite appears as **Join bath time** while the scene runs; tap it to join, or **Later** to skip. Shells and ocean catches go into the shared save, so you build one beach together. Your partner does not see your rod: each player casts on their own screen.

**Preview.** Open https://brightwick-hp-git-swarm-family-ideas-kevin-mok.vercel.app (needs a Vercel sign-in). Or run `pnpm dev` from the repo; it prints an Open link and a Phone link.

## Smoke Test

From the repo root:

```sh
pnpm build && node tests/town.mjs && node tests/ready-made-home.mjs && node tests/beach.mjs && node tests/bath-time.mjs
```

## Expected Output

Exit status **0**. The build prints one line and three tests print one line each. `ready-made-home` prints nothing. The final lines read:

```text
🧱 web/brightwick.wasm built
Town round trips, boundaries and legacy saves passed
Beach visits, inventory, saves, walking bounds and four leaders landing ocean fish passed
Bath timeline, shared replay and walking positions passed for four leaders
```

## Known Limits

- The preview cannot join your live shared village, which still runs 3.6.0. Two-player play has only been tested on a temporary host.
- Your partner does not see your rod at the beach. Each of you casts on your own screen.
- Old furniture, paths and Snow Market pieces stay in your save but do not draw. Their three editors are gone from this preview.
- The preview does not remember your look. A reload without `?decor=` shows evergreen and cream.

## Open In Viewer

Run `nvim docs/user/family-ideas-testing.md` from the repo. Press **F8** to toggle the `github-preview.nvim` window in Chrome. Press **F9** to restart the preview if needed.
