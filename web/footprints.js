// Two vertex uniform vectors each, leaving room for the camera on WebGL2.
const maxPrints = 120

export function footprints() {
  // Two vec3s per print: center and age in ticks, then forward direction and signed scale.
  const marks = new Float32Array(maxPrints * 6)
  const walkers = Array.from({length:4}, () => ({x:0,z:0,distance:0,side:1}))
  let used = 0, ready = false
  return (actors, ticks, riders) => {
    let expired = 0
    for (let i=2; i<used; i+=6) {
      marks[i] += ticks
      if (marks[i] >= 360) expired += 6
    }
    if (expired) {
      marks.copyWithin(0, expired, used)
      used -= expired
    }
    for (let id=0; id<4; id++) {
      const w = walkers[id], x = actors[id*4], z = actors[id*4+1]
      const dx = x-w.x, dz = z-w.z
      w.x = x
      w.z = z
      const distance = Math.hypot(dx,dz)
      if (!ready || !distance || (id>=2 && riders?.includes(id))) continue
      // Half a swing cycle in move_actor. Carry overshoot across rendered frames.
      const stride = Math.PI / (id < 2 ? 5 : 8)
      w.distance += distance
      if (w.distance < stride) continue
      w.distance -= stride
      const fx = dx/distance, fz = dz/distance
      const scale = w.side * (id < 2 ? 1 : .68)
      w.side *= -1
      const px = x - fx*w.distance + fz*.125*scale
      const pz = z - fz*w.distance - fx*.125*scale
      // Match plaza() so the gaps between stones stay clear too.
      if ((px-.45)**2 + (pz-3)**2 < 7.2) continue
      if (used === marks.length) {
        marks.copyWithin(0,6)
        used -= 6
      }
      marks[used++] = px
      marks[used++] = pz
      marks[used++] = 0
      marks[used++] = fx
      marks[used++] = fz
      marks[used++] = scale
    }
    ready = true
    return marks.subarray(0,used)
  }
}

export const printVertex = `#version 300 es
uniform mat4 camera;
uniform int trail;
uniform vec3 marks[${maxPrints*2}];
out vec2 sole;
out float strength;
void main() {
  vec3 center = marks[trail != 0 ? gl_InstanceID : gl_InstanceID*2];
  vec3 stepDir = marks[gl_InstanceID*2+1];
  vec2 right = vec2(stepDir.y,-stepDir.x);
  vec2 corner = vec2(float(gl_VertexID%2)*2.-1.,1.-float(gl_VertexID/2)*2.);
  if (trail != 0) {
    sole = corner;
    strength = -float(trail);
    vec2 p = center.xy + corner*center.z*1.12;
    gl_Position = camera*vec4(p.x,-.005,p.y,1.);
    return;
  }
  sole = corner * vec2(sign(stepDir.z),1.);
  strength = 1.-smoothstep(90.,360.,center.z);
  vec2 p = center.xy + abs(stepDir.z)*(.13*corner.x*right + .22*corner.y*stepDir.xy);
  // Snow tops out at -0.01 m. Paving and pond occlude the impressions.
  gl_Position = camera*vec4(p.x,-.005,p.y,1.);
}
`

export const printFragment = `#version 300 es
precision highp float;
in vec2 sole;
in float strength;
out vec4 color;
void main() {
  if (strength < 0.) {
    float d = length(sole)*1.12;
    float edge = clamp(fwidth(d),.02,.12);
    if (strength < -1.5) {
      color = vec4(vec3(1.-smoothstep(1.08-edge,1.08+edge,d)),1.);
      return;
    }
    vec3 ice = mix(vec3(.46,.66,.82),vec3(.69,.84,.93),smoothstep(.45,.94,d));
    color = vec4(mix(ice,vec3(1.),smoothstep(.94-edge,.94+edge,d)),1.);
    return;
  }
  vec2 toe = (sole-vec2(-.055,.32))/vec2(.71,.54);
  vec2 heel = (sole-vec2(.04,-.54))/vec2(.58,.31);
  float d = min(length(toe),length(heel));
  float edge = clamp(fwidth(d),.055,.48);
  float inside = 1.-smoothstep(.92-edge,.92+edge,d);
  float rim = 1.-smoothstep(1.13-edge,1.13+edge,d);
  vec3 ice = mix(vec3(1.),vec3(.20,.35,.54),inside);
  color = vec4(ice,strength*rim*(.46+.16*smoothstep(.58,1.,d)));
}
`
