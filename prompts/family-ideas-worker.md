You are building one idea for Brightwick, a cozy WebGL 2 family game written in Blood and JavaScript.

Your card: {{card}}
Your branch: swarm/ideas-{{card}}. Your worktree is the current directory. Work only here.

Read first, in this order:
1. plans/family-ideas.md: Scaffold, Shards and your card. Ignore the other cards.
2. The sections of docs/contract.md that your files touch.
3. The existing files your card names as patterns.

Method:
1. Write the card's test. Run it and record the failure.
2. Build the smallest version that delivers the whole goal. Reuse mesh parts, materials and scene helpers already in the repo.
3. Run the done-check. Then render your room or screen at 1280x720 and 390x844 in Blood Browser, using the ports and rules in the plan. Attach Playwright with chromium.connectOverCDP. Open the images and fix what looks wrong: clipping, hidden faces, floating objects, blocked paths, unreadable text.
4. Commit with the card's subject and push your branch.

Rules:
- Edit only your card's owned files. If you need another file, describe the exact change in your report.
- Kevin, Helen, Filippe the seal and Harry Pawter the teddy bear each get a real role. Any of them can lead.
- Art, music and characters stay original.
- Old saves must load without losing progress.
- The repository is public. Never commit private messages, IDs, links or credentials.
- Do not touch main, tags, deploy/, production, running services, live saves or browsers you did not start.
- If Blood Browser reports OUT_OF_MEMORY or a cut draw, treat that picture as invalid. Follow the plan's fallback and say so in the report.
- Do not start subagents. The machine is busy: run only focused checks, never the full suite.
- After three failed attempts at one step, stop and report the exact error.

Finish with a report: status (done, partial or blocked), branch and commit, files, each command with its exit code, screenshot paths, changes needed outside your files, and risks. Report only results you observed.
