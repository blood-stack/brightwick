# Impact Shake Testing

Brightwick 3.17.0 shakes the camera when a real hit lands. Catch a snowball at
the winter playground, strike a seam in the Lantern Mine or snap a fishing line
and the whole scene moves six pixels at most, then settles inside a quarter
second. Nothing else moves: walkers, colliders, name labels and picking keep
the steady view, and photos never shake.

## Workflow Usage

Open [Brightwick](https://brightwick-hp.vercel.app/) or start a local copy from
the repo root, then open the link it prints:

```sh
node scripts/serve.mjs static --dir web
```

Then, in any order:

| Where to look | What should you see? |
| --- | --- |
| Winter playground · walk to the snowball ring, choose **Winter play**, wait for **Catch!** then tap or press **F**. | Each catch nudges the camera and settles. The third catch, **Perfect!**, moves it most. Tapping early or letting the ball drop gives a lighter thud. |
| Lantern Mine · follow the mine action as any leader, choose the ore button. | The hammer strike moves the camera hard; the lift lamp is a slow rumble. |
| Pond or Star Lake · **Cast** and reel until a bite, a landing or **Line broke**. | A bite is a light tug, a landing is medium and a snapped line is the hardest shake in the game. |
| **Esc → Settings → Impact shake**, uncheck it, then catch again. Reload the page. | The view stays still for every hit. The box stays unchecked after reload. Turn on reduced motion and the shake is off too. |

## Smoke Test

From the repo root:

```sh
node tests/feel.mjs
```

## Expected Output

```text
Impact shake, reduced motion, projection offsets and pitch drift passed
```

Exit status `0`. The test proves the hit ceiling and force scaling, the same
decay at 60 and 144 Hz, the stop time, the mute paths for the setting and
reduced motion, the projection offsets, and that 60 plain plus 24 forced sound
cues stay inside their pitch range. Check the motion by eye; the browser shake
itself is not asserted.

## Open In Viewer

In Neovim: `nvim docs/user/impact-shake-testing.md` from the repo root, then
press **F8** to toggle the `github-preview.nvim` Chrome preview window. Press
**F9** to stop and restart the preview if needed.
