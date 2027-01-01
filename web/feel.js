// Impact feel: a short camera shake scaled by the force of a real hit.
// Offsets touch the camera only, never the actors, colliders or level.

const MAX = 6            // pixels at full force
const DECAY = .82        // amplitude left after one 60 Hz frame
const FLOOR = .4         // snap below this so the camera never drifts
const FRAME = 1000 / 60
const F1 = 17, F2 = 23   // Hz, close enough to feel joined, apart enough to wander
const Y_SCALE = .72      // vertical travel reads larger than horizontal
const ZERO = Object.freeze([0, 0])

let amplitude = 0, phase1 = 0, phase2 = 0, muted = false

// Off means the setting is unchecked; reduced means the operating system asked
// for calm motion. Both silence new hits and stop the current one.
export function configure({ off = false, reduced = false } = {}) {
  if (muted === (off || reduced)) return
  muted = off || reduced
  if (muted) amplitude = 0
}

export function hit(force = 1) {
  if (muted) return
  const power = Math.min(MAX, Math.max(0, force) * MAX)
  if (power > amplitude) amplitude = power
}

export function frame(ms = FRAME) {
  if (muted || !amplitude) return ZERO
  const dt = Math.max(0, Math.min(100, ms))
  phase1 += (dt / 1000) * Math.PI * 2 * F1
  phase2 += (dt / 1000) * Math.PI * 2 * F2
  amplitude *= DECAY ** (dt / FRAME)
  if (amplitude < FLOOR) {
    amplitude = 0
    return ZERO
  }
  return [amplitude * Math.sin(phase1), amplitude * Y_SCALE * Math.sin(phase2)]
}

// Screen-space pixels become projection offsets on an orthographic camera.
// Offsets move what the viewer sees: right adds to clip x, down adds to clip y.
export function shiftCamera(camera, offset, width, height) {
  if (!offset[0] && !offset[1]) return camera
  camera[12] += 2 * offset[0] / Math.max(1, width)
  camera[13] += 2 * offset[1] / Math.max(1, height)
  return camera
}

export function level() {
  return amplitude
}

export function reset() {
  amplitude = phase1 = phase2 = 0
  muted = false
}
