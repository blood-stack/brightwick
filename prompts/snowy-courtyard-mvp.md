## 7. Updated worker metaprompt

**Target.** One isolated 1214-eco worker per card.

**Success criteria.** Pass functional, visual and performance checks assigned to the card.

**External context.** Tracked plan, ABI specification, owned files, `models-init.webp` and inspected Bloodstack rendering sources.

**Optimized prompt**

```prompt
Implement ONLY {{CARD_ID}} from plans/snowy-courtyard-mvp.md.

Run git status --short. Confirm your worktree and read your
card, dependencies and shared contracts.

Record RED before implementation. Record GREEN afterward.

Brightwick targets stable 60 FPS at native 1080p on mainstream
integrated graphics, with higher resolution on discrete GPUs.

Use Blood for all procedural geometry, gameplay, collision,
animation, camera mathematics and render-instance transforms.
Use raw WebGL2 for drawing.

Generate static geometry once. Reuse buffers and batch draws.
Avoid per-frame geometry allocation and synchronous GPU waits.
Preserve near-character fidelity and outfit details.

Use models-init.webp as the primary visual reference.
Apply the plan's game influences to original models.

Run the assigned correctness and performance checks.
Report measured frame times, hardware and resolution.
Never claim 60 FPS from simulation timing alone.

Reacquire memory views after every Wasm call.
Discard trapped instances and reconstruct cleanly.

Never invent compiler flags, introduce rendering frameworks,
install OS packages, edit vendor sources or expand scope.

After three failed attempts at one step, stop and report evidence.
Commit explicit owned paths only. Never stash, push or merge.

Report status, file line counts, commands and exit codes,
RED/GREEN evidence, performance measurements and risks.
```

**Adapter notes.** Use `opendesign/deepseek-v4.1-flash-eco`. Visual approval remains with the vision-capable orchestrator.

**Eval set.** Refresh-rate changes, sustained camera orbit, maximum scenery visibility, follower congestion, shader warm-up, memory growth and trap recovery.

**Optimization log.** Upgraded simulation to 60 Hz. Added measurable responsiveness, geometry budgets, automatic quality control and a dedicated performance card.

**Residual risks.** Actual integrated-GPU throughput, Wasm mathematics compatibility and procedural character fidelity.


## Follow-up for Cursor

Read the implementation record, docs/performance.md and docs/contract.md. Reproduce the 1440p pacing issue in an unoccluded Chrome window. Compare callback and compositor timestamps with and without tracing. Identify the first missed presentation and test one change against the same route. Preserve the native-resolution gate, costume detail and fixed-step behavior. Run the release, Wasm parity and browser checks in the README. Report the hardware, measured intervals and remaining gaps.
