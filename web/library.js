import {sit} from './bench.js'
import {frameActivity} from './scene.js'

// Orthographic tilt, heading, focus and minimum span in metres. In Snow,
// the ladder and atlas project between the open door jambs. Above keeps
// enough pitch to see the spines while looking over the front rail.
const views=[
  ['Room',.572,.603,[0,1.955,0],[12.84,9.98]],
  ['Fire',.267,.492,[-.372,1.536,-.395],[8.02,4.56]],
  ['Snow',.139,.375,[0,2.46,0],[15.4,7.42]],
  ['Above',1.06,.037,[0,1.69,0],[10.64,9.76]]
]

// Cast order is independent of the active leader.
// Contact height and horizontal scale of each cast shadow.
const shadows=[
  [.656,.65,.44],
  [1.31,.56,.205],
  [.049,1,.87],
  [.926,.365,.49]
]

// Character origins after the seated depth offset, in library coordinates.
const places=[
  [.186,-.91,0],
  [-2.355,-2.58,Math.PI],
  [-1.624,1.116,1.274],
  [1.354,-.99,0]
]

// Write a rigid joint about a model pivot, placing that pivot at a world
// point. Matrix columns are Ry(heading) Rz(roll) Rx(pitch), as in sit().
function joint(m,k,px,py,pz,x,y,z,pitch,roll,yaw){
  const a=Math.cos(roll),b=Math.sin(roll),c=Math.cos(yaw),s=Math.sin(yaw)
  const d=Math.cos(pitch),e=Math.sin(pitch)
  m.set([c*a,b,-s*a,0, s*e-c*b*d,a*d,c*e+s*b*d,0,
    s*d+c*b*e,-a*e,c*d-s*b*e,0, 0,0,0,1],k)
  m[k+12]=x-m[k]*px-m[k+4]*py-m[k+8]*pz
  m[k+13]=y-m[k+1]*px-m[k+5]*py-m[k+9]*pz
  m[k+14]=z-m[k+2]*px-m[k+6]*py-m[k+10]*pz
}

function reader(frame,k,x,z,breath){
  // Keep the bench hips and feet stationary. Both hands stay under
  // the outer edges of the V, including when the reader looks down.
  sit(frame,0,x,z-.24,0,true)
  const m=frame.instances
  joint(m,k+16,0,1.11,0,x,1.277,z,.368+.019*breath,0,.032*breath)
  for(const side of [-1,1]){
    const dx=side*.19
    joint(m,k+(side<0?32:48),dx,1,0,x+dx,1.167,z,-1.185,-side*.48,0)
  }
}

function ladder(m,k,x,z,yaw,breath){
  // Tread 3 is at .235 + 3*.345 + .04. Face the back wall, so the
  // straight left sleeve reaches to screen right. The bent waving sleeve
  // wraps around tread 6. Neither the soles nor the wrists drift.
  const foot=1.31
  joint(m,k,0,0,0,x,foot,z,0,0,yaw)
  joint(m,k+16,0,1.06,0,x,foot+1.06,z,-.085+.013*breath,0,yaw-.577)
  joint(m,k+32,-.17,.94,0,x+.17,foot+.94,z,-2.3,.545,yaw)
  joint(m,k+48,.17,.94,0,x-.17,foot+.94,z,.485,0,yaw-.32)
  joint(m,k+64,-.09,.55,0,x+.09,foot+.55,z,0,0,yaw)
  joint(m,k+80,.09,.55,0,x-.09,foot+.55,z,0,0,yaw)
}

function seal(m,k,x,z,yaw,breath){
  // Roll the body forward around its belly. Carry the neck with it,
  // but keep the face up and the rear flippers trailing along the rug.
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const pitch=1.326
  const belly=.25+.004*breath
  joint(m,k,0,.25,0,x,belly,z,pitch,0,yaw)
  const neck=.19*Math.sin(pitch)
  joint(m,k+16,0,.44,0,x+s*neck,belly+.19*Math.cos(pitch),z+c*neck,
    -.064+.016*breath,0,yaw-.51)
  for(const side of [-1,1]){
    const dx=side*.18,forward=.13*Math.sin(pitch)
    joint(m,k+(side<0?32:48),dx,.38,0,x+c*dx+s*forward,
      belly+.13*Math.cos(pitch),z-s*dx+c*forward,.21,side*.71,yaw)
    const hip=side*.025
    joint(m,k+(side<0?64:80),hip,.08,-.22,x+c*hip-s*.24,
      .123,z-s*hip-c*.24,.008,0,yaw-side*.26)
  }
}

function teddy(frame,k,x,z,breath){
  // Raise the seated hips by the armrest/seat height difference.
  // The bear's right paw starts raised in the source mesh.
  sit(frame,3,x,z-.28,0,true)
  const m=frame.instances
  for(let j=0;j<6;j++)m[k+j*16+13]+=.27
  joint(m,k+16,0,.44,0,x,1.217,z,.123+.018*breath,0,-.159)
  joint(m,k+32,-.18,.38,0,x-.18,1.157,z,-1.224,-.04,.653)
  joint(m,k+48,.18,.38,0,x+.18,1.157,z,1.522,0,-.945)
}

export function readTogether(frame,w,h,view,ms,still){
  const [,tilt,yaw,center,size]=views[view]
  frame.camera=frame.camera.slice()
  // Keep the full roof on narrow screens, with less empty street at the sides.
  const span=view===2 && w<h ? [12.76,size[1]] : size
  frameActivity(frame.camera,w,h,center,span,{tilt,yaw,top:18,bottom:66})
  frame.instances=frame.instances.slice()
  frame.actors=frame.actors.slice()
  frame.scene=frame.scene.slice()
  const {instances,actors,scene,objects}=frame
  // Only the opaque prefix changes. Glass is drawn separately after the cast.
  frame.library={glass:view>=2,evening:view===1||view===2,still}
  scene[1]=objects[[0,0,2,1][view]]
  scene[23]=0
  scene[27]--
  frame.smiling=true
  const t=still?0:ms*.001
  places.forEach(([x,z,heading],id)=>{
    actors.set([x,z,heading,0],id*4)
    const shadow=(scene[26]+scene[27]-4+id)*16
    instances[shadow+12]=x
    instances[shadow+14]=z
    // The high seats and the rung have smaller contact patches than
    // the floor. Retain the renderer's shadow orientation and local bias.
    const [surface,sx,sz]=shadows[id]
    instances[shadow+13]+=surface
    for(let i=0;i<12;i+=4){
      instances[shadow+i]*=sx
      instances[shadow+i+2]*=sz
    }
    const start=scene[34]*16+id*96
    const breath=still?0:Math.sin(t*(1.46+id*.12)+id*1.37)
    if(id===0)reader(frame,start,x,z,breath)
    if(id===1)ladder(instances,start,x,z,heading,breath)
    if(id===2)seal(instances,start,x,z,heading,breath)
    if(id===3)teddy(frame,start,x,z,breath)
  })
}

export function open({root,actor,reducedMotion}){
  let view=[0,0,3,2][actor],ms=0
  const bar=document.createElement('div')
  bar.className='library-views'
  bar.setAttribute('role','group')
  bar.setAttribute('aria-label','Living room views')
  function choose(index){
    view=index
    for(const [i,button] of Array.from(bar.children).entries())button.setAttribute('aria-pressed',i===view)
  }
  views.forEach(([name],i)=>{
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>choose(i)
    bar.append(button)
  })
  root.append(bar)
  choose(view)
  return {
    tableau:10,
    frame(now){ms=now},
    view(frame,w,h){readTogether(frame,w,h,view,ms,reducedMotion)},
    key(e){
      if(!['KeyF','ArrowRight','ArrowLeft'].includes(e.code))return false
      if(!e.repeat)choose((view+(e.code==='ArrowLeft'?3:1))%4)
      return true
    }
  }
}
