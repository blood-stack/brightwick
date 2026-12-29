import {modelAt,frameActivity,anchor} from './scene.js'

// Bed X, face centre, resting height, hip and shoulder pivots in cast order.
const beds=[
  [-2.4,1.385,.43,.59,1],
  [2.4,1.31,.43,.55,.94],
  [-.8,.538,.46,.08,.38],
  [.8,.647,.42,.245,.38]
]

function ease(t){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}

export function sleepTogether(frame,ms,reduced,covers){
  frame.staged=true
  frame.instances=frame.instances.slice()
  frame.actors=frame.actors.slice()
  const {actors,scene,instances:m}=frame
  const time=Math.min(ms,15000-ms)
  frame.asleep=time>(reduced?0:2900)
  beds.forEach(([bed,face,rest,hip,shoulder],id)=>{
    const t=reduced && time>0?3200:time-id*85
    const walk=ease(t/1450), sit=ease((t-1350)/620), lie=ease((t-1770)/850)
    const tuck=ease((t-2110)/820)
    const breath=reduced?0:.009*Math.sin(ms*.002+id*1.4)*tuck
    const duvet=modelAt(covers[id],bed,0,-.65)
    const fold=ease(t/950)-tuck
    duvet.matrix[5]=.38+.62*tuck+breath
    duvet.matrix[10]=1-.74*fold
    duvet.matrix[14]+=1.29*.74*fold
    frame.parts.push(duvet)
    if(t<=0) return

    const i=id*4, dx=bed-actors[i], dz=face-hip-1.48-actors[i+1]
    const x=actors[i]+dx*walk, z=actors[i+1]+dz*walk
    const heading=ms<7500?Math.atan2(dx,dz):Math.atan2(-dx,-dz)
    const turn=actors[i+2]-heading
    const yaw=t>=1480?0:(heading+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-ease(t/310)))*(1-ease((t-970)/510))
    const stride=walk===1?0:.42*Math.sin(t*.015)*Math.sin(Math.PI*walk)
    actors.set([x,z,yaw,stride],i)
    const shadow=(scene[26]+scene[27]-4+id)*16
    m[shadow+12]=x
    m[shadow+14]=z

    // Sit at the hips, then roll the torso back while the legs stay on the mat.
    const body=-Math.PI/2*lie
    const height=hip+.11*walk+(rest-hip-.11)*sit+breath+.12*stride*stride
    const c=Math.cos(yaw), s=Math.sin(yaw)
    for(let j=0;j<6;j++){
      const arm=j===2 || j===3
      const pivot=arm?shoulder:hip
      const offset=pivot-hip
      const swing=j%2?-stride:stride
      const angle=j>=4 ? -Math.PI/2*sit-swing : arm?body+swing:body
      const a=Math.sin(angle), b=Math.cos(angle)
      const depth=offset*Math.sin(body)-pivot*a
      const y=height+offset*Math.cos(body)-pivot*b
      m.set([c,0,-s,0, s*a,b,c*a,0, s*b,-a,c*b,0,
        x+s*depth,y,z+c*depth,1],scene[34]*16+id*96+j*16)
    }
  })
}

// Use the same projection for the four tappable bags and the sleeping poses.
export function tentView(frame,covers,buttons,ms,reduced){
  const resting=ms!==undefined
  frame.parts=[]
  const zoom=resting?(reduced?1:ease(Math.min(ms,15000-ms)/2300)):0
  frameActivity(frame.camera,innerWidth,innerHeight,[0,1-.72*zoom,-.12-.53*zoom],
    [8.7-1.9*zoom,6.95-2.8*zoom],{tilt:.88+.29*zoom,top:resting?24:10,bottom:resting?62:54})
  if(resting) return sleepTogether(frame,ms,reduced,covers)
  beds.forEach(([x],id)=>{
    const duvet=modelAt(covers[id],x,0,-.65)
    duvet.matrix[5]=.38
    frame.parts.push(duvet)
    anchor(buttons[id],frame.camera,x,.32,-.32)
  })
}

export function nearestBag(x){
  return beds.reduce((best,[bed],id)=>Math.abs(x-bed)<Math.abs(x-beds[best][0])?id:best,0)
}
