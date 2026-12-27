# Brightwick — High-Fidelity 60 FPS Courtyard

**No commit · Plan Mode · Performance requirements updated**

Build an original, cozy 3D winter village with Blood-generated geometry, WebAssembly simulation and raw WebGL2 rendering. Make **stable 60 FPS on mainstream consumer hardware a release requirement**, alongside visual fidelity.

## 1. Performance targets

| Hardware | Render resolution | Target |
|---|---:|---:|
| Mainstream laptop — [Intel Iris Xe 80 EU](https://www.intel.com/content/www/us/en/products/sku/208658/intel-core-i51135g7-processor-8m-cache-up-to-4-20-ghz/specifications.html), 16 GB dual-channel RAM | 1920×1080 | 60 FPS |
| Your Ryzen 5 5500 + GTX 1070 8 GB | 2560×1440 minimum | 60 FPS |
| Your 4K primary monitor | Up to 3840×2160 when headroom permits | 60 FPS |
| Modern gaming PC | Native display resolution within budget | Display refresh rate |
| Mobile | Adaptive resolution | 30 FPS minimum, 60 preferred |

Verified your machine has a GTX 1070 with 8 GB VRAM, hardware-accelerated OpenGL and three approximately 60 Hz displays.

### Frame budget

Each 60 FPS frame has **16.67 ms** available.

| Work | Target |
|---|---:|
| Blood simulation and collision | 0.5 ms |
| Animation and transform generation | 0.8 ms |
| Browser input and GPU submission | 1.7 ms |
| GPU world and character rendering | 7.0 ms |
| Shadows, water and particles | 3.0 ms |
| Remaining headroom | 3.67 ms |

These are engineering budgets to validate through profiling.

**Acceptance thresholds**

- At least 59.4 presented FPS on a 60 Hz display.
- 99th-percentile frame interval under 20 ms.
- Fewer than 1% missed presentation opportunities.
- No gameplay stalls exceeding 50 ms during steady-state tests.
- 95th-percentile input-to-visible-response latency under 50 ms.
- No recurring shader compilation, geometry generation or Wasm memory growth during gameplay.

## 2. Smooth movement and responsiveness

Upgrade the original simulation from 20 Hz to **60 Hz fixed-step simulation**, with independent display-rate rendering.

```text
Keyboard / thumbstick
        │
        ▼
Latest input sampled every frame
        │
        ▼
Blood simulation — fixed 60 Hz
        │
        ▼
Previous and current poses
        │
        ▼
Interpolated display-rate transforms
        │
        ▼
Raw WebGL2 — synchronized presentation
```

- Use an integer time accumulator to prevent cumulative timing drift.
- Clamp elapsed time to 100 ms and limit catch-up to six ticks.
- Interpolate position, joint rotations and camera motion in Blood.
- Accelerate Kevin quickly, with responsive braking and immediate directional changes.
- Apply frame-rate-independent camera damping. Keep movement visually stable during orbit and rapid reversals.
- Pause simulation when the tab is hidden. Clear stale input and accumulated time on return.
- Preserve Helen's pacing, yielding and companion-following behavior at the new tick rate.

Verified the proposed accumulator arithmetic produces exactly 7,200 simulation ticks over 120 seconds at 30, 60, 90, 120, 144 and 165 Hz.

## 3. Art direction and fidelity

`models-init.webp` remains authoritative. Its pixels match Image #1 exactly.

| Inspiration | Visual contribution |
|---|---|
| Animal Crossing | Rounded silhouettes and expressive gestures |
| Stardew Valley | Compact village composition and seasonal charm |
| Disney Dreamlight Valley | Soft lighting and expressive faces |
| Heartopia | Pastel styling and detailed clothing |
| Petit Planet | Miniature proportions and playful movement |
| My Time at Sandrock | Handcrafted architecture |
| Story of Seasons | Friendly countryside atmosphere |
| Hogwarts Legacy | Enchanted winter lighting and detailed timberwork |

### Characters

| Character | Height | Preserve at every quality level |
|---|---:|---|
| Kevin | 1.750 | Spiked hair, glasses, festive sweater lettering, red joggers, high-tops |
| Helen | 1.645 | Expressive brown eyes, layered hair, blue snowflake knit, fur boots |
| Filippe | 0.875 | Seal silhouette, whiskers, bucket hat, black shirt, striped scarf |
| Harry Pawter | 0.875 | Plush muzzle and ears, cream tracksuit, matching high-tops |

Use sculpted procedural silhouettes, tapered limbs, articulated body parts, dimensional hair, curved clothing and shared sneaker geometry.

### Environment

Retain three detailed cottages, decorated Christmas tree, presents, cobblestone plaza, snowy bench, lily-pad pond, mooring post, picket fences, bushes, distant pines, snow and chimney smoke.

Protect character detail, nearby clothing textures, tree decorations, warm window glow and recognizable silhouettes under every automatic performance adjustment.

## 4. Rendering architecture

### Blood-native pipeline

Use Blood `0.0.25`, the official pure-Blood `pkg/math` package and raw WebGL2.

Bloodstack's verified background provides the precedent for typed-buffer uploads, custom lighting and procedural surface normals. Extend these techniques to indexed 3D geometry with depth testing.

| Layer | Responsibility |
|---|---|
| `brightwickcore` | Geometry, simulation, animation, transforms, camera and spatial visibility |
| `brightwicknative` | Preallocated Wasm buffers and ABI |
| `brightwick` | Headless simulation benchmarks and invariant checks |
| `web/` | WebGL2 submission, shaders, input, cosmetic particles and recovery |

No Three.js, external modeling pipeline, CDN or bundler.

### Geometry and GPU budgets

| Resource | Initial target |
|---|---:|
| Visible triangles | ≤150,000 |
| Draw calls per frame | ≤80 |
| Character geometry | ≤15,000 triangles each at closest detail |
| Texture atlas | 2048×2048 with mipmaps |
| GPU resources | ≤256 MB |
| Wasm steady-state allocations | Zero per simulation tick |

Treat these as profiling guardrails. Raise a budget only when measured performance supports the additional detail.

Generate vertex and index buffers once. Upload them once. Reuse GPU resources throughout gameplay.

Use 36-byte vertices containing positions, normals, UVs and packed colors. Use `u32` indices and 64-byte instance matrices. Batch repeated scenery through [WebGL2 instanced drawing](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/drawElementsInstanced).

### High fidelity at low rendering cost

| Technique | Benefit |
|---|---|
| Instanced geometry | Hundreds of ornaments, trees and fence pieces with few draw calls |
| Distance-based detail | Spend geometry on nearby models |
| Frustum culling | Skip objects outside the camera view |
| Cached static shadows | Avoid redrawing stationary cottage and tree shadows every frame |
| Character contact shadows | Keep feet and companions grounded |
| Vertex ambient occlusion | Add depth around timber beams, clothes and crevices |
| Texture atlases and mipmaps | Preserve clothing detail and reduce distant shimmer |
| Procedural pond normals | Create moving highlights without a full fluid simulation |
| Emissive materials | Glow from windows and decorative lights without dozens of dynamic lights |
| Precompiled shaders | Prevent first-use stutters |

Use one directional sun, hemisphere ambient lighting and restrained material-specific rim highlights.

### Automatic quality adjustment

Measure rolling frame times. Reduce optional rendering costs only after sustained pressure.

Apply adjustments in this order:

1. Reduce distant snow and smoke density.
2. Simplify distant foliage and off-center decorations.
3. Reduce shadow-map resolution and update frequency.
4. Reduce pond reflection detail.
5. Reduce internal rendering resolution as a last resort.

Restore quality gradually after ten seconds of sustained headroom. Use separate upgrade and downgrade thresholds to prevent oscillation.

The integrated-graphics acceptance test must pass at native 1080p. Scaling below 1080p remains available for weaker hardware and cannot qualify that benchmark.

Keep HUD and text at native display resolution.

## 5. Gameplay and ABI

Retain the 24×24 courtyard, six-stop Helen route and defined landmark positions.

- Kevin walks at 2.6 units/s and jogs at 3.8.
- Helen walks at 1.35 units/s, pauses at landmarks and yields to Kevin.
- Filippe follows 1.05 units behind and 0.55 left.
- Harry follows 1.25 units behind and 0.60 right.
- Preserve the 0.35/0.14 movement hysteresis and 3-unit follower-distance bound.
- Support WASD, arrows, Shift, Q/E orbit, touch, L labels and R reset.

Maintain the versioned little-endian ABI with input, actor, scene, camera, mesh, index, material and instance buffers.

Use one serialized Wasm owner. Reacquire memory views after every Wasm call. Discard trapped instances and recover without duplicate animation loops.

## 6. Implementation cards

### Day-0 gates

- [x] Verify the original visual reference.
- [x] Inspect Bloodstack's rendering pipeline and compiled Wasm.
- [x] Confirm installed compiler, graphics hardware and display resolutions.
- [x] Validate fixed-timestep arithmetic across refresh rates.
- [ ] Initialize private `blood-stack/brightwick` repository.
- [ ] Verify freestanding Blood mathematics and ABI probe.
- [ ] Render a representative indexed 3D benchmark scene.
- [ ] Establish GPU timings, frame pacing and visual comparison checks before detailed modeling.

### Worker waves

| Wave | Card | Deliverable | Acceptance |
|---|---|---|---|
| 1 | `scaffold` | Workspace, layout, colliders, waypoints | 8 scene tests |
| 2 | `mesh-core` | Blood geometry, normals, indexing, detail levels | 16 mesh tests |
| 2 | `sim` | 60 Hz gameplay, interpolation and followers | 14 simulation tests |
| 3 | `wasm-abi` | Buffers, exports, headless benchmarks | 8 ABI tests and soak |
| 3 | `webgl` | Renderer, lighting, instancing, profiling | Representative 60 FPS benchmark |
| 4 | `world-models` | Complete procedural courtyard | Geometry and environment checks |
| 4 | `character-models` | Four articulated character models | Appearance and proportion checks |
| 5 | `web-wire` | Browser integration, controls and recovery | Integrated gameplay suite |
| 6 | `performance` | Profile bottlenecks and tune fidelity | Hardware acceptance matrix |

Use separate `.worktrees/brightwick-<ID>` worktrees. Establish shared contracts before each parallel wave.

**Estimated effort:** 9–14 focused engineering days, subject to the geometry proof and access to representative integrated graphics.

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

## 8. Release verification

### Automated checks

- Pass all 46 foundational Blood tests plus model and performance tests.
- Complete 30,000 ticks, preserving the original 500-second soak duration.
- Verify deterministic results across different display refresh rates.
- Verify zero overlapping actors, invalid geometry, out-of-bounds movement and unexpected memory growth.
- Validate native and Wasm simulation parity.

### Performance benchmark

Run three two-minute sessions in hardware-accelerated Chrome after warm-up, covering:

1. Full courtyard overview with maximum visible scenery.
2. Continuous jogging and camera rotation.
3. Close-up movement through the decorated tree and cottages.
4. Following Helen and both companions around the pond.
5. Rapid direction changes, shadow transitions and snow effects.

Record frame intervals, missed presentations, CPU and GPU timing, input latency, resolution, draw calls and triangle count. Use [Chrome's presented-frame diagnostics](https://developer.chrome.com/docs/devtools/performance/reference) and asynchronous GPU timer queries where available.

Real integrated-GPU testing is required for its performance claim.

### Visual acceptance

Capture the original four requested screenshots, a four-character turnaround and matching high-quality versus adaptive-quality comparisons. Reject clipping, visible detail popping, blurry sweater lettering, unstable shadows and obvious resolution oscillation.

### Delivery

Save `plans/snowy-courtyard-mvp.md` and `prompts/snowy-courtyard-mvp.md` together under `docs(plan): add snowy courtyard MVP`.

Keep farming, quests, sewing, save files, audio and multiplayer outside this MVP.

**No commit · Plan Mode · Hardware verified. Actual gameplay FPS remains unmeasured until implementation.**

## Implementation record

- [x] Private origin created. Preserve the supplied WebP. Roll back by reverting individual feature commits.
- [ ] Build and verify core, Wasm and renderer against docs/contract.md.
- [ ] Integrate world and character art, then check controls, recovery and benchmarks.

The original checkout contained only the image. Landmark coordinates and camera views are reconstructed. The user selected five Astra medium workers, staggered by available slots. Run blood test, pnpm build and pnpm test, then follow docs/smoke-tests.md. Hardware results require direct measurement.

### Playable checkpoint

- [x] Blood 0.0.25 math and exported-memory probe, 110,892-triangle Chrome prototype, 16 mesh tests and 24 initial scene/simulation checks.
- [x] Integrated all five workers, four characters, village, controls, orbit, labels and context recovery. Initial Chrome captures in ignored captures/. Native/Wasm final poses matched after 30,000 ticks. Memory stayed at 19,529,728 bytes in the latest Wasm soak.
- [x] User requested a current-state commit before continuing. Commit subject feat: build playable Brightwick winter courtyard.
- [ ] Resolve native Clang rejection of --export-memory on eight ABI checks. 49 other release checks passed. Repeat blood check, blood test --release, pnpm build and pnpm test.
- [ ] Finish three Chrome runs at 2560×1440, review captures and document acceptance gaps. Iris Xe and mobile hardware unavailable here. No release claim.

### Native linker correction

- [x] Remote checkpoint 3967237 verified. Removed the redundant common linker flag. blood check, BLOOD_NO_VERDICT_CACHE=1 blood test --release (57/57), pnpm build and pnpm test passed. The exported memory and 36-byte layout remain intact.
- [ ] Complete Chrome profiling, final captures and operating instructions.

### Mobile and preview delivery

- [x] a2463bc verified on private origin/main. All 57 Blood tests, ABI probe, trap reconstruction, active-instance bounds, 30,000-tick parity and mobile input checks passed.
- [x] Three 120-second samples recorded on the GTX 1070 at 2560 × 1440. See docs/performance.md. Pacing failed the release thresholds. Back-face culling and active-only instance uploads followed the long runs.
- [x] Custom illustrated Brightwick sign, circular safe-area thumbstick, two-finger camera control and tighter framing. Chrome checks covered 390 × 844, 844 × 390, a 320 × 568 visual check, four village views, turnaround and adaptive pair. The four view angles were chosen from the available scene because the earlier shot list was absent.
- [x] pnpm pns builds on first start and reuses current Wasm. Verified the fish pns expansion through serve-web in tmux, automatic free port selection, identical HTML and Wasm via loopback and tailnet, and a clean temporary project start with --dry-run. See README.md and docs/smoke-tests.md.
- [ ] Physical mobile, Iris Xe, 4K, input-to-photon and stable 60 FPS acceptance remain open. Followers may reposition when cut off by scenery. Review close-up lettering on hardware.

### Direct preview command

- [x] Reproduced command lookup failure in Fish and Bash. Installed the managed pns forwarder, verified argument forwarding, and compared both live endpoints with the game files from a fresh Fish launch. The original server stayed online. Use pnpm pns on machines without the shortcut.
