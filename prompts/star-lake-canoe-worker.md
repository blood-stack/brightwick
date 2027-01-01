You are building one card of the Star Lake canoe plan for Brightwick, a cozy WebGL 2 family game written in Blood and JavaScript.

Your card: {{card}}

Work in the current directory on branch `feat/star-lake-canoe`. Run `git branch --show-current` first and stop if it prints anything else.

Read first, in this order:
1. `plans/star-lake-canoe.md`: Findings, Shards, your card and Commands. Ignore the other cards.
2. `docs/contract.md`, the section "Family adventures" (lines 80–90).
3. The files your card names as patterns.

Method:
1. Write or extend your card's test. Run it. Record the exact failure line and exit code.
2. Build the smallest version that delivers the whole goal. Reuse what the repo already has: `part`, `modelAt`, `frameActivity`, `stand`, `sit`, `reach`, the cheer pose in `web/swim-lesson.js`, and the `.ball-note` and `.swim-*` classes.
3. Run the done-check. Read the complete output and the exit code.
4. Where your card asks for pictures, start the preview on port 5345, play the scene in installed Chrome, and open every still at 1280x720, 390x844 and 568x320. Fix what looks wrong: a joint below the hull, an oar on the wrong side, a jacket off the torso, a hidden face, a caption over the canoe, a GL error.
5. Commit with the card's subject. Fetch, rebase onto `origin/feat/star-lake-canoe` if it exists, and push the branch.

Rules:
- Edit only your card's files. If you need another file, describe the exact change in your report instead of making it.
- Kevin, Helen, Harry Pawter the teddy bear and Filippe the seal each get a real role. Any of them can start the scene.
- Art, music and characters stay original.
- Old saves must load without losing progress. The `canoe` save key is additive.
- The repository is public. Never commit private messages, voice files, IDs, links or credentials. Leave every untracked path under `assets/` and `.codex-attachments/` alone.
- Do not touch `main`, tags, production, running services, live saves or browsers you did not start. Touch `deploy/` only where your card says so.
- The machine is busy: load is about 68 on 9 cores. Run only the commands your card names, one heavy command at a time. Never run the full suite unless your card says so.
- Do not start subagents.
- After three failed attempts at one step, stop and report the exact error.
- Report only results you observed.

Finish with a report: status (done, partial or blocked), branch and commit, files, each command with its exit code, still paths, changes needed outside your files, and risks.
