// Clockwise screen turns add to Blood's g.angle. Drag down to look more
// steeply at the ground. A spread enlarges the scene (divide Blood zoom).
export function twist(a,b,nextA,nextB) {
  const x=b.clientX-a.clientX, y=b.clientY-a.clientY
  const u=nextB.clientX-nextA.clientX, v=nextB.clientY-nextA.clientY
  const start=Math.hypot(x,y), end=Math.hypot(u,v)
  const pitch=(nextA.clientY+nextB.clientY-a.clientY-b.clientY)*.003
  // Nearly coincident fingertips have no reliable heading.
  if(Math.min(start,end)<8) return {yaw:0,pitch,scale:1}
  return {yaw:Math.atan2(x*v-y*u,x*u+y*v),pitch,scale:end/start}
}

// Rotate every row about the walker's torso, preserving even a blended
// dance camera's projection and depth. Always start with a fresh matrix.
export function orbit(m,x,y,z,yaw,pitch) {
  if(!yaw && !pitch) return 0
  const heading=Math.atan2(-m[8],m[0])
  const tilt=Math.atan2(Math.hypot(m[1],m[9]),m[5])
  pitch=Math.max(.12-tilt,Math.min(1.42-tilt,pitch))
  const a=Math.cos(heading), b=Math.sin(heading)
  const c=Math.cos(pitch), s=Math.sin(pitch)
  const u=Math.cos(heading+yaw), v=Math.sin(heading+yaw)
  for(let i=0;i<3;i++){
    const X=m[i], Y=m[i+4], Z=m[i+8]
    const right=a*X-b*Z, forward=b*X+a*Z
    const depth=c*forward-s*Y
    m[i]=u*right+v*depth
    m[i+4]=c*Y+s*forward
    m[i+8]=u*depth-v*right
    m[i+12]+=(X-m[i])*x+(Y-m[i+4])*y+(Z-m[i+8])*z
  }
  return pitch
}
