// The lake uses the dressed rig. Each sleeve is one rigid joint, including
// the paw or flipper at the end. All distances here are in metres.
import {joint} from './scene.js'

const add=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const r=Math.hypot(...a);return a.map(x=>x/r)}
const axes=[[1,0,0],[0,1,0],[0,0,1]]
const matrix=(x,y,z,p)=>new Float32Array([...x,0,...y,0,...z,0,...p,1])

function transform(m,[x,y,z],w=1){
  return [m[0]*x+m[4]*y+m[8]*z+m[12]*w,
    m[1]*x+m[5]*y+m[9]*z+m[13]*w,
    m[2]*x+m[6]*y+m[10]*z+m[14]*w]
}

// Compose a local pose with its parent without moving the underlying walker.
function place(parent,local){
  for(let j=0;j<16;j+=4){
    const x=local[j],y=local[j+1],z=local[j+2],w=local[j+3]
    for(let i=0;i<3;i++)local[j+i]=parent[i]*x+parent[i+4]*y+parent[i+8]*z+parent[i+12]*w
  }
}

// Rotate a sleeve from its actual bind direction onto the grip using the
// shortest arc. Both arms reach forward, away from the opposite-vector pole.
function sleeve(m,shoulder,bind,target){
  const a=unit(bind),b=unit(target),v=cross(a,b)
  const scale=1/(1+dot(a,b))
  for(const [i,axis] of axes.entries()){
    const turn=cross(v,axis)
    m.set(add(add(axis,turn),cross(v,turn),scale),i*4)
    m[i*4+3]=0
  }
  m.set([0,0,0,1],12)
  m.set(add(shoulder,transform(m,shoulder),-1),12)
}

// The top hand lies on a sphere about its shoulder. Slide the other
// shoulder back by the grip spacing, and the top hand must lie on that
// sphere too. Choose the forward point on their intersection circle.
function upperGrip(inner,outer,shaft,side){
  const delta=add([side*.36,0,0],shaft,-.30)
  const d=Math.hypot(...delta),n=unit(delta)
  const radius2=dot(inner,inner)
  const along=(radius2-dot(outer,outer)+d*d)/(2*d)
  const front=[side*.17,0,1]
  const forward=unit(add(front,n,-dot(front,n)))
  return add(n.map(x=>x*along),forward,Math.sqrt(radius2-along*along))
}

function ease(start,end,ms){
  const u=Math.max(0,Math.min(1,(ms-start)/(end-start)))
  return u*u*(3-2*u)
}

export function stroke(frame,hull,id,ms,wave){
  const seal=id===2,side=seal?-1:1
  const start=(frame.scene[34]+6*id)*16
  const part=j=>frame.instances.subarray(start+16*j,start+16*j+16)
  const body=part(0),head=part(1)
  const phase=2*Math.PI*(ms-2500)/1600+(seal?0:Math.PI)
  const rowing=ease(2100,2750,ms)*(1-ease(16600,17400,ms))
  const salute=ease(17000,18600,ms)
  // Reach towards the bow, bury the blade, pull aft, then lift to recover.
  const reach=rowing*Math.cos(phase)
  const pull=rowing*(.5+.5*Math.tanh(2.4*Math.sin(phase)))
  const lean=.04+.08*rowing+.15*pull-.085*salute
  const twist=.16+.13*rowing-.29*reach
  const hip=seal?.08:.245
  const seat=[side*(seal?.06:.115),hip+.13,side*.35]
  joint(body,0,0,hip,0,...seat,0,-side*lean,side*twist)
  // Keep the head up and the legs seated as the shoulders turn.
  joint(head,0,0,.44,0,...transform(body,[0,.44,0]),-.06,-side*.32*lean,side*.35*twist)
  place(hull,body)
  place(hull,head)
  for(const s of [-1,1]){
    const leg=part(s<0?4:5),pivot=[s*(seal?.025:.097),hip,seal?-.22:0]
    // Tuck Harry’s shoes toward the centre so the shaft clears his knees.
    joint(leg,0,...pivot,...add(seat,[pivot[0],0,pivot[2]]),seal?.15:-.83,0,seal?0:-.72)
    place(hull,leg)
  }

  const dip=.12+.13*rowing+.39*pull-.50*salute,sweep=.035+.12*reach
  const shaft=[side*Math.cos(dip)*Math.cos(sweep),-Math.sin(dip),Math.cos(dip)*Math.sin(sweep)]
  // Offsets from the shoulder to each centre in character_pets.blood.
  const inner=seal?[.127,-.187,0]:[-.121,-.129,0]
  const outer=seal?[-.127,-.187,0]:[.121,.173,0]
  const high=upperGrip(inner,outer,shaft,side)
  const low=add(add(high,shaft,.30),[side*.36,0,0],-1)
  const top=add([-side*.18,.38,0],high)
  const free=[-.095+.06*Math.sin(ms*.012),.15,.06]
  const answer=wave?add(high,add(free,high,-1),wave):high
  const inside=part(seal?3:2),outside=part(seal?2:3)
  sleeve(inside,[-side*.18,.38,0],inner,answer)
  sleeve(outside,[side*.18,.38,0],outer,low)
  place(body,inside)
  place(body,outside)

  // Broad face across the pull, blade along the model's positive Z axis.
  const z=transform(body,shaft,0),x=unit(cross(hull.subarray(8,11),z))
  const paddle=matrix(x,cross(z,x),z,transform(body,top))
  return {body,paddle,seat:transform(hull,seat)}
}
