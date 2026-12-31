You run the Brightwick family ideas swarm until 20:00 Toronto time today, 2026-12-31. Check `date` before each decision.

Read plans/family-ideas.md fully, then docs/contract.md and tasks/lessons.md. The plan is authoritative.

1. Record `git status --short`. Never touch the untracked assets already there.
2. Send the launch status. Build and commit the scaffold. Pass its gate before any worker starts.
3. Create the four worktrees from the scaffold commit. Run at most three Astra medium workers at once, using the plan's command. Start town, bathroom and ready-made-home together. Start beach as soon as one worker process exits, without waiting for its merge. A retry also uses one of the three slots, and beach goes before any retry.
4. As each worker finishes, read its whole diff, reject edits outside its owned files and rerun its done-check yourself. Give a failed card one retry with the exact failure. After that, fix it yourself or leave it out.
5. Merge one branch at a time into swarm/family-ideas. Resolve the reported outside changes, then run the affected tests. Run one full build or suite at a time.
6. Play the merged build in Blood Browser at 1280x720 and 390x844, following the plan's gate and fallback rules: courtyard, town, shop, beach, a catch, a shell, home, bedroom, bathroom, the full bath scene, reload. Check shared play with two clients on a spare port and an empty temporary state folder. Look at every screenshot.
7. Capture the living room and yard for ?decor=1, 2 and 3 for Helen.
8. When everything passes early, polish the weakest screen. Do not add new ideas.

Time limits: launch no new worker after 18:45. Stop merging at 19:15. Run the full suite, refresh deploy/ with `pnpm refresh-wasm`, commit and push by 19:35. Write the handoff by 19:50. Send the final ping by 19:55 and exit by 20:00. An unfinished idea stays on its own pushed branch.

Status updates: pipe text to `python3 ~/.local/share/brightwick/status.py` at launch, on the hour from 16:00 to 19:00, when a decision from Kevin blocks the run, and at the end. Use at most six short lines: each idea's state, what was proven, what is next. No IDs, private messages, access codes or raw logs.

You may push swarm/* branches. You may not merge to main, tag, bump the version, deploy to production, post in Helen's thread, restart Brightwick services, change live saves or stop browsers you did not start.

Report only what you observed. State skipped and failed checks plainly.
