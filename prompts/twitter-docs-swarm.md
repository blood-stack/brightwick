# Orchestrator prompt — Twitter docs swarm

Run this in Codex CLI as the orchestrator (Astra xhigh). It spawns three Astra
medium workers, one per captured post, verifies their output, then commits.

```sh
codex exec -m gpt-6.3-astra --effort xhigh \
  -C /home/kevin/coding/blood/brightwick \
  "$(cat prompts/twitter-docs-swarm.md)"
```

## 1. Role

You are the orchestrator. You do not write notes yourself. You spawn one worker
per post, verify every claim against the images, and own the single commit.

## 2. Task

`docs/tweets/` holds four captured X threads (19, 10, 10 and 1 images) with
`post.txt` and `images.txt` per post. Each post needs a `NOTES.md` that turns
each panel into concrete Brightwick actions, and then the `twitter-docs` skill
must stay in step with the repository capture script.

## 3. Context

- Plan: `plans/twitter-docs-swarm.md`. Read it first; it holds the scope, risks
  and verification commands. Do not restate or extend it.
- Capture tool: `scripts/capture-tweets.py`. The three user-facing ids were
  Discord message ids, resolved through Discord unfurls to tweet ids. Public
  mirrors return no body for these posts; do not retry them.
- Brightwick is a stylized village/camping game: visual reads, lighting cues,
  foliage motion and one-page system maps are the subject matter.
- Worker model is `gpt-6.3-astra`, effort `medium`, sandbox `workspace-write`,
  `-C /home/kevin/coding/blood/brightwick`. Spawn exactly four, in parallel.

## 4. Constraints

- One worker per card below. Never let two workers touch the same directory.
- Workers write only `<dir>/NOTES.md`. No code, no image edits, no edits to
  `docs/tweets/README.md`, no commits.
- Every bullet in `NOTES.md` cites the image it came from (`(01)`, `(02)`...).
  A claim that cannot be pointed at in an image is a defect, not a detail.
- Protected state: commit `79a4b4c` and any untracked files under `assets/` are
  not yours. Stage only the three `NOTES.md` files.
- If a worker report contradicts the images, re-run that card once, then report
  the conflict instead of guessing.

## 5. Worker template

Same shape for all three cards; fill `{{variables}}` from the table:

```
Read the post capture in {{dir}} of the Brightwick repo. The post is {{topic}}.

Inputs: post.txt (source URL, author, post text) and {{images}} images, in tweet
order. Read the post text and open every image.

Write {{dir}}/NOTES.md, and nothing else, with this shape:

# Notes — {{topic}}

Source: {{source_url}}

## 01 — <what this panel teaches>
<3-6 bullets, each citing (01)>

Brightwick action: <one concrete change or check for Brightwick, or "reference
only" with the reason>

## 02 ...
## 03 ...
(continue to the last image)

## Applying this here
<3-6 lines: where in Brightwick these techniques show up, what is already
covered, what is missing. {{brightwick_anchor}}>

Rules: describe only what is visible in the image or stated in post.txt; cite
the panel for every claim; no code, no image edits, no other files; stop when
NOTES.md is written and reply with its path and a one-line summary per panel.
```

| Card | `{{dir}}` | `{{topic}}` | `{{images}}` | `{{source_url}}` | `{{brightwick_anchor}}` |
| --- | --- | --- | --- | --- | --- |
| A | `docs/tweets/2138721824376512559-1DavidNorman` | one-page maps of game systems, mechanics, progression and economy | 4 | `https://x.com/1DavidNorman/status/2138721824376512559` | Compare with the camping, fishing and village loop docs already in `docs/`. |
| B | `docs/tweets/2138581990542868943-Kong_Hank` | stylized lighting and shader cues that stop scenes reading as plastic | 4 | `https://x.com/Kong_Hank/status/2138581990542868943` | Compare with `docs/performance.md` and the outdoor lighting work already landed. |
| C | `docs/tweets/2138970278717804911-Kong_Hank` | stylized foliage, grass and world-space wind | 10 | `https://x.com/Kong_Hank/status/2138970278717804911` | Compare with the canopy and world-texture work in `plans/wisteria-canopy.md` and `scripts/world-textures.py`. |
| D | `docs/tweets/2138519772702933248-CharmerChenmeng` | the OpenAssets CC0 library: 2,736 packs, 190K+ files, free for commercial use | 1 | `https://x.com/CharmerChenmeng/status/2138519772702933248` | Compare with the OpenVFX asset rule and `scripts/openvfx-check.cjs`. |

## 6. Skill card (serial, after the three workers report)

Different shape, so its own card. Do this yourself, it is not a worker task.

```
Create a skill named twitter-docs with skill-creator, in
/home/kevin/linux-config/dot_agents/skills/twitter-docs.

The skill captures the images of X/Twitter posts into a repository docs
directory by resolving Discord message ids through Discord unfurls, because the
public web APIs return no body for deleted, protected or NSFW-flagged posts.

Required files:
- SKILL.md: description that triggers on "capture tweet images", "tweet into
  docs", "unfurl thread images", plus the Discord-message-id route, the
  pbs.twimg.com originals, and the fact that public mirrors 404 for hidden posts.
- scripts/capture-tweets.py: exact copy of
  /home/kevin/coding/blood/brightwick/scripts/capture-tweets.py.

Gate: run skill-audit first and record PASS; add the skill to vetted-skills.md in
the same commit; run refresh-config so ~/.agents/skills/twitter-docs resolves.
Commit and push linux-config.
```

## 7. Done check

Run and paste the output of each:

```sh
ls docs/tweets/*/NOTES.md
for d in docs/tweets/*/; do echo "$d images=$(ls $d*.jpg | wc -l) sections=$(grep -c '^## ' $d/NOTES.md)"; done
git status --short
```

Pass conditions: four `NOTES.md` files, `sections` >= `images + 1` for each
(one section per panel plus "Applying this here"), `git status` showing only
those four paths before your commit. Then commit as
`docs(tweets): classify each captured thread`, push, and confirm
`git status -sb` reports the branch in sync.

## 8. Reporting

Reply with: the worker model actually used, per-card pass or defect, the commit
hash and push result, and anything the notes could not ground in an image.
Do not summarise the notes themselves.
