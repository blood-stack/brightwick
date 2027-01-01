# Brightwick breakdance: can our rig do it, and with which keyframes?

Paste this whole file into Gemini (video-capable, highest reasoning) and attach files 02 to 10.

## Question

1. Can our four characters perform 0:00-0:20 of the reference video as a recognisable dance using only the current six-node rig, driven by keyframes? If not, what is the smallest rig change that gets there? Give the keyframes either way.

## Constraints

- Game: Brightwick, an original cozy 3D winter village. Web renderer is JavaScript plus WebGL. Models and simulation are written in Blood, compiled to Wasm.
- All four family members dance: Kevin (adult human), Helen (adult human), Filippe (seal), Harry Pawter (teddy bear). Any of them can be the lead. Each needs a meaningful role, not a copy with smaller numbers.
- Cute and readable at phone size. It does not need to be anatomically exact. No foot or head may sink through the ground. Seal and bear have very short limbs.
- The dance is 20.0 s, plays once or loops cleanly, and keeps the existing reduced-motion path (a gentle wave).
- Prefer a change in web/emotes.js only. Changing meshes or joint count means Blood changes, a Wasm rebuild and refitting 19 outfits per character.

## Current rig (read from code, 2027-01-01 18:50 America/Toronto)

Each character is 6 rigid nodes. Each node is a full 4x4 instance matrix written by `dance()` every frame, 16 floats per node, 96 per character.

| Node | Part |
|---|---|
| 0 | torso |
| 1 | head |
| 2, 3 | arms, shoulder to hand as one rigid piece (no elbow) |
| 4, 5 | legs, hip to foot as one rigid piece (no knee) |

Pivots in metres: [neck y, shoulder half-width, shoulder y, hip half-width, hip y, hip z]

| id | Character | Rig |
|---|---|---|
| 0 | Kevin | 1.11, 0.19, 1.00, 0.109, 0.59, 0 |
| 1 | Helen | 1.06, 0.17, 0.94, 0.09, 0.55, 0 |
| 2 | Filippe | 0.44, 0.18, 0.38, 0.025, 0.08, -0.22 |
| 3 | Harry Pawter | 0.44, 0.18, 0.38, 0.097, 0.245, 0 |

What `dance()` can animate today: root yaw, root height (jumps), sideways slide, torso roll about the hips, head tilt, arm spread/swing/fan/wave, leg kick and split. It cannot pitch or roll the whole body, so it has no handstand, windmill or back spin. The matrices are free-form, so adding a whole-body pitch/roll about a chosen pivot is a JavaScript-only change. Check that claim against the attached code.

Existing dances last 8.6-11.5 s, are procedural (sines over 12 beats) and sit in a 6-slot radial wheel. Assume this one is added as a seventh entry. The wheel math and `tests/emotes.mjs` assume six, so say what changes.

## Reference video

576x1024, 30 fps, filmed from above at a breaking event. Camera pans. Follow only the dancer in the blue top and blue beanie; ignore everyone else.

Rough read from frames sampled at 2 fps (correct me):

- 0.0-10.5 s: toprock (standing footwork, arm swings, turning, travelling).
- 10.5-12.0 s: drop to the floor.
- 12.0-20.0 s: floor work and power moves (hand-supported spins, inverted legs, freezes).

## Files to attach for context

Attachment set: [/tmp/web-handoff-breakdance-zJfy6b](/tmp/web-handoff-breakdance-zJfy6b)

| File | What it shows |
|---|---|
| 02-reference-0-20s.mp4 | the clip, with audio. Primary source for motion and timing |
| 03-toprock-0-10s-halfspeed.gif | standing section at half speed, timestamped |
| 04-floor-10-20s-halfspeed.gif | floor section at half speed, timestamped |
| 05-sheet-0-10s-5fps.jpg | 50 frames, 0.2 s apart |
| 06-sheet-10-20s-5fps.jpg | 50 frames, 0.2 s apart |
| 07-models-bounce-dance.gif | our four models doing an existing dance |
| 08-emotes.js | the whole dance system |
| 09-character.blood.txt | joint pivots and human meshes |
| 10-character_pets.blood.txt | seal and bear meshes |

## What to calculate

- Tempo from the audio (BPM) and the time of every accent or hit.
- A move list: start, end, move name, which hand or foot bears weight, body yaw, pitch and roll.
- For each move, whether 6 rigid nodes read as that move. Mark each yes, substitute (name it) or needs rig change (say which joint).
- Lowest world-space point of each character in the inverted poses, using the pivots above.

## Ask

1. Verdict: JavaScript-only, or rig change needed. One paragraph.
2. The move table for 0-20 s.
3. Keyframes as a JavaScript array, about every 0.2-0.5 s and denser on power moves: time in seconds, root x/y/z in metres, root yaw/pitch/roll, head tilt, per-arm and per-leg rotation in radians. State your axis and sign conventions and match those in `joint()`.
4. A drop-in function that interpolates the keyframes and writes the matrices, with per-character adaptation for all four and the role each plays (for example one leads the toprock, another takes a power move).
5. The order to build it in, with a visual check after each step.
6. Say which single number or observation would have to be wrong for your verdict to flip.

Watch the video itself before answering. If you cannot play it or hear its audio, say so and work from the frame sheets; do not invent a BPM. If you cite an external library, model or motion-capture tool, verify its current licence and price on the web and cite the URL with the date read. Mark anything unverified.

## Reuse

A later round with new renders goes in a new dated section or a new file; keep this snapshot as is.
