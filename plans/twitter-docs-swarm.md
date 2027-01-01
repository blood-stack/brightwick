# Twitter docs capture + per-post notes

## Purpose and observable outcome

Four X threads are captured as images under `docs/tweets/` (40 images, commit
pending). The remaining outcome is a decision-complete reading of each thread:
one `NOTES.md` per post that turns each panel into concrete Brightwick actions,
plus one reusable skill that repeats the capture for future posts.

Observable result:

- `docs/tweets/<post>/NOTES.md` exists for all four posts, each with one section
  per image and at least one Brightwick action per section.
- `dot_agents/skills/twitter-docs/` holds a skill whose bundled script reproduces
  `docs/tweets/` from a Discord message window, proven by a fresh dry run.
- Both repositories are committed and pushed; no other path changes.

## Current context

One directory per post, images in tweet order, provenance in `post.txt` and
`images.txt`:

| Directory | Post | Images |
| --- | --- | --- |
| `docs/tweets/2138721824376512559-1DavidNorman/` | 19 single-page guides for mapping game systems, mechanics, progression and economy | 19 |
| `docs/tweets/2138581990542868943-Kong_Hank/` | stylized lighting and shader cues that stop scenes reading as plastic | 10 |
| `docs/tweets/2138970278717804911-Kong_Hank/` | stylized foliage, grass and world-space wind | 10 |
| `docs/tweets/2138519772702933248-CharmerChenmeng/` | OpenAssets CC0 game asset library entry point | 1 |

Capture window: every Discord message in `#「🤣」twitter-b` newer than
`1588417379497418762`.

Relevant files:

- `docs/tweets/README.md` — index and capture instructions.
- `scripts/capture-tweets.py` — Discord message window to unfurled tweet to
  original `pbs.twimg.com` image, merged per tweet across messages.

Scope boundaries: documentation only. No gameplay code, no asset pipeline, no
retry of hidden posts through the public web APIs.

## Assumptions and settled decisions

- The ids the user gave are **Discord message ids**, not tweet ids. They resolve
  to four different posts. Settled by reading the messages.
- One Discord message carries at most four embed images, so a 19-image post spans
  five messages. Merging by tweet id, oldest message first, reproduces tweet
  order; the earlier 4-image capture was incomplete and has been replaced.
- Discord unfurls keep the original image URLs, so no X session, cookie or
  private-account access is needed. Proven: 40 `?name=orig` downloads.
- Workers read images, they do not write code. Splitting by post keeps every
  writer in a disjoint directory, so no worktree is needed.
- Orchestration is Astra xhigh; each worker is Astra medium (`gpt-6.3-astra`,
  effort `medium`). This is Codex CLI work, not OpenCode: the named models exist
  only there.
- Workers do not commit. One orchestrator commit after review, so `main` never
  carries a half-written `NOTES.md`.

## Implementation checklist

- [x] Resolve the Discord ids to tweets and capture all 40 images into
      `docs/tweets/` with `post.txt` and `images.txt` provenance.
- [x] Complete `scripts/capture-tweets.py` (`--after` window, per-tweet merge,
      `--replace`) and `docs/tweets/README.md`.
- [ ] Launch four Astra medium workers, one per post, from the card table in
      `prompts/twitter-docs-swarm.md`.
- [ ] Review each `NOTES.md` against its images; reject any claim that is not
      visible in an image.
- [ ] Commit the four notes in one `docs(tweets): classify each captured thread`
      commit and push.
- [ ] Keep `dot_agents/skills/twitter-docs/scripts/capture-tweets.py` in step with
      the repository copy and refresh it live.

## Risks and edge cases

- A worker invents a technique that is not on the sheet. Guard: every bullet
  cites the image number it came from.
- A worker edits another post's directory or the shared index. Guard: only the
  card's directory is writable, and the review rejects extra paths.
- Duplicate capture on re-run. Guard: images deduplicate by URL, and `--replace`
  rewrites a tweet directory in one pass.
- Public-API fallback is a trap: `api.fxtwitter.com` and the logged-out GraphQL
  endpoint both return no body for these posts. Do not spend worker time there.
- Rollback: revert the notes commit; images and script stay usable.

## Verification

Automated:

```sh
find docs/tweets -name '*.jpg' | wc -l                       # 40
ls docs/tweets/*/NOTES.md                                   # four files
for d in docs/tweets/*/; do echo "$d $(ls $d*.jpg | wc -l) $(grep -c '^## ' $d/NOTES.md 2>/dev/null)"; done
git status --short docs/tweets                              # clean after commit
```

Manual:

- Open one `NOTES.md` beside its images and confirm every claim maps to a visible
  panel.
- Skill proof:
  `python3 dot_agents/skills/twitter-docs/scripts/capture-tweets.py --after 1588417379497418762 --channel 1555750085101494272 --out /tmp/td --dry-run`
  prints 19, 10, 10 and 1 image groups.
- The skill copy is live at `~/.agents/skills/twitter-docs/scripts/` after
  `chezmoi apply`.

## Progress and review notes

- 2027-01-01: first capture used one message per tweet and got only 4 images
  each. The window scan showed 19/10/10/1; directories were recaptured. Root
  cause: Discord splits a multi-image unfurl across messages and one message
  never holds more than four.
