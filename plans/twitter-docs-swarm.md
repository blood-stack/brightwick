# Twitter docs capture + per-post notes

## Purpose and observable outcome

Three X threads are already captured as images under `docs/tweets/` (commit
`79a4b4c`). The remaining outcome is a decision-complete reading of each thread:
one `NOTES.md` per post that turns the cheat sheets into concrete Brightwick
actions, plus one reusable skill that repeats the capture for future posts.

Observable result:

- `docs/tweets/<post>/NOTES.md` exists for all three posts, each with one section
  per image and at least one Brightwick action per section.
- `linux-config/dot_agents/skills/twitter-docs/` holds a skill whose bundled
  script reproduces `docs/tweets/` from Discord message ids, proven by a fresh
  dry run.
- Both repositories are committed and pushed; no other path changes.

## Current context

Captured already, one directory per post, four images each:

| Directory | Post |
| --- | --- |
| `docs/tweets/2138721824376512559-1DavidNorman/` | 19 single-page guides for mapping game systems, mechanics, progression and economy |
| `docs/tweets/2138581990542868943-Kong_Hank/` | lighting and shader cheat sheets for stylized 3D scenes |
| `docs/tweets/2138970278717804911-Kong_Hank/` | stylized foliage, grass and wind cheat sheets |

Relevant files:

- `docs/tweets/README.md` — index and capture instructions.
- `scripts/capture-tweets.py` — resolver: Discord message id to unfurled tweet to
  original `pbs.twimg.com` image.
- `docs/tweets/<post>/post.txt` — source URL, author, post text, message id.

Scope boundaries: documentation only. No gameplay code, no asset pipeline, no
retry of deleted or protected posts through the public web APIs.

## Assumptions and settled decisions

- The three ids the user gave are **Discord message ids**, not tweet ids. They
  resolve to three different posts (tweet ids above). Settled by reading the
  messages.
- Discord unfurls keep the original image URLs, so no X session, cookie or
  private-account access is needed. Proven: twelve `?name=orig` downloads,
  2400x3000 on the first post.
- Workers read images, they do not write code. Splitting by post keeps every
  writer in a disjoint directory, so no worktree is needed.
- Orchestration is Astra xhigh; each worker is Astra medium (`gpt-6.3-astra`,
  effort `medium`). This is Codex CLI work, not OpenCode: the named models exist
  only there.
- Workers do not commit. One orchestrator commit per repository after review, so
  `main` never carries a half-written `NOTES.md`.

## Implementation checklist

- [x] Resolve the three Discord message ids to their tweets and capture images
      into `docs/tweets/` (commit `79a4b4c`).
- [x] Add `scripts/capture-tweets.py` and `docs/tweets/README.md`.
- [ ] Launch three Astra medium workers, one per post, from the card table in
      `prompts/twitter-docs-swarm.md`.
- [ ] Review each `NOTES.md` against its `post.txt` and images; reject any claim
      that is not visible in an image.
- [ ] Commit the three notes in one `docs(tweets): classify each captured thread`
      commit and push.
- [ ] Create the `twitter-docs` skill through `skill-audit`, copy the script into
      its `scripts/`, link it with `refresh-config`, commit and push
      `linux-config`.

## Risks and edge cases

- A worker invents a technique that is not on the sheet. Guard: the done check
  requires every bullet to cite the image number it came from.
- A worker edits another post's directory or the shared index. Guard: only the
  card's directory is writable in the prompt, and the review rejects any extra
  path in `git status`.
- Duplicate capture on re-run. Guard: `capture-tweets.py` numbers after existing
  files and keeps `post.txt` from the first entry only.
- Public-API fallback is a trap for these posts: `api.fxtwitter.com` and the
  logged-out GraphQL endpoint both return no body for all three. Do not spend
  worker time there.
- Rollback: revert the notes commit; images and script stay usable.

## Verification

Automated:

```sh
ls docs/tweets/*/NOTES.md                     # three files
grep -c '^## ' docs/tweets/*/NOTES.md         # >= 5 sections each (4 images + actions)
git status --short docs/tweets                # clean after commit
```

Manual:

- Open one `NOTES.md` beside its four images and confirm every claim maps to a
  visible panel.
- Skill proof: `python3 dot_agents/skills/twitter-docs/scripts/capture-tweets.py --message 1588554590490591410 --out /tmp/td --channel 1555750085101494272`
  prints four saved files, then `ls /tmp/td/*/`.
- `refresh-config` exits 0 and `ls ~/.agents/skills/twitter-docs` resolves.

## Progress and review notes

- 2027-01-01: capture complete, commit `79a4b4c` on `main`, pushed.
- Root cause of the earlier dead end: the ids were treated as tweet ids, and the
  public mirrors 404 because the posts are not publicly viewable. Discord unfurls
  bypass that; recorded in `docs/tweets/README.md`.
