// Only presentation consumes this clock. One turn of the dial is five minutes.
export function advanceDay(seconds,ms,held=false) {
  return held?seconds:(seconds+Math.max(0,ms)*.001)%300
}
const hour=t=>(9+(t%300)*.08)%24
const rise=(a,b,h)=>{
  const t=Math.max(0,Math.min(1,(h-a)/(b-a)))
  return t*t*(3-2*t)
}
export function daylight(seconds) {
  const h=hour(seconds)
  const night=1-rise(4.5,7.9,h)+rise(16.9,20.8,h)
  const sunset=rise(12,16.6,h)*(1-rise(17.3,20.6,h))+
    .52*rise(4.4,6.7,h)*(1-rise(6.7,9,h))
  return {sunset,night}
}

export function menuTime(seconds) {
  const quarters=Math.floor(hour(seconds)*4)
  return (Math.floor(quarters/4)%12 || 12)+':'+['00','15','30','45'][quarters%4]+(quarters<48?' AM':' PM')
}

// Each bulb or window is one contiguous strip of the same emissive material.
// Read it once per rebuild, so even a new string added by a cottage has a glow.
export function bulbs({scene,vertices,indices}) {
  const words=new Uint32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  const xyz=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  const lights=[]
  for(let i=scene[0],end=i+scene[1];i<end;) {
    const a=indices[i]*9,tint=words[a+8],material=tint>>>24
    if(material!==6 && material!==20){i+=3;continue}
    let x=0,y=0,z=0
    const start=i
    do {
      const v=indices[i++]*9
      x+=xyz[v];y+=xyz[v+1];z+=xyz[v+2]
    } while(i<end && words[indices[i]*9+8]===tint)
    const n=i-start
    const size=material===20?2.2:y/n>4.7?1.7:.85
    lights.push(x/n,y/n,z/n,(tint&255)/255,(tint>>8&255)/255,(tint>>16&255)/255,size)
  }
  return new Float32Array(lights)
}
