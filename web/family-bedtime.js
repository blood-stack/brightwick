import {anchor,frameActivity,modelAt} from './scene.js'

export const enabled=true
const duration=10000
export function restore(raw){
  return { ...(raw?.version===1?raw:{}),version:1,done:raw?.version===1 && raw.done===true }
}

export function apply(state,{kind,elapsed,leader}){
  if(state.version!==1 || state.done || kind!=='finish' || !Number.isFinite(elapsed)
    || elapsed<duration || ![0,1,2,3].includes(leader)) return false
  state.done=true
  return true
}

export function nearby(x,z){
  return Math.abs(x)<=2.48 && z>=0 && z<=1.45?'bedtime':null
}

// Stretch one stitched camp cover across the whole mattress.
let cover
function quilt(frame,model,tuck,lift){
  cover??=model('camp',22)
  const part=modelAt(cover,0,.6+lift*.38,-.16)
  const m=part.matrix
  m[0]=3.75
  m[5]=.46+.77*tuck
  m[10]=.28+.72*tuck
  m[14]-=1.29*m[10]
  frame.parts=[part]
}

export function draw(frame,{model}){
  if(!frame.staged) quilt(frame,model,0,0)
}

// Pillow X, face centre, hip, shoulder height and half-width in cast order.
const beds=[
  [-1.74,1.385,.59,1,.19],[1.74,1.31,.55,.94,.17],
  [-.58,.538,.08,.38,.18],[.58,.647,.245,.38,.18]
]

function stage(frame,ms,leader,reduced,model){
  const step=(start,length)=>{
    if(reduced)return Number(ms>=start)
    const t=Math.min(1,Math.max(0,(ms-start)/length))
    return t*t*(3-2*t)
  }
  const wake=step(8900,1100)
  const stretch=reduced?0:step(8900,620)-step(9520,480)
  const dim=step(1450,500)-wake
  const lift=step(2000,750)-step(3900,750)
  const tuck=step(2400,1800)-wake
  quilt(frame,model,tuck,lift)
  frame.staged=true
  frame.asleep=ms>=4800 && ms<8900
  frame.smiling=ms>=duration
  frame.actors=frame.actors.slice()
  frame.instances=frame.instances.slice()
  const {actors,instances,scene}=frame
  beds.forEach(([bed,face,hip,shoulder,width],id)=>{
    const wave=id===leader?step(0,350)-step(600,300):0
    const reach=id===0?step(900,550)-step(1600,450):0
    const snuggle=id===3?step(2900,500)-step(3400,500):0
    const settle=id===2?step(3500,900)-wake:0
    const lie=step([2150,3100,3850,3250][id],850)-wake
    const x=bed-(id<2?Math.sign(bed)*.18*lie:0)-.13*snuggle+.08*settle-.23*reach
    const z=-2.25+(face-hip)*lie+.49*(1-lie)
    const rest=id<2?.24:.33
    const y=.7+hip+(rest-hip)*lie+.08*snuggle
    actors.set([x,z,0,0],id*4)
    const shadow=(scene[26]+scene[27]-4+id)*16
    instances[shadow+12]=x
    instances[shadow+14]=z
    // Roll back around the hip. Keep legs on the mattress and arms on the shoulders.
    const body=-Math.PI/2*lie
    for(let j=0;j<6;j++){
      const arm=j===2 || j===3
      const side=j===2?-1:1
      const pivot=arm?shoulder:j===1?face-.12:hip, dx=arm?side*width:0
      // Helen and Harry have a raised right hand in the standing mesh.
      const fold=j===3 && id%2?1.7:.22
      const relax=j===3 && id%2?-1.45:.12
      const roll=arm?side*(wave*2.3-fold*lie+reach*(side<0?1.7:0)+stretch*.92+relax*wake):0
      // Tip chins up towards the fixed camera and rest hands near the knees.
      const pitch=j>=4?-Math.PI/2:body-(arm && id===1?1.45*lift:0)-(j===1?.74:arm?.65:0)*wake
      const a=Math.sin(pitch),b=Math.cos(pitch),s=Math.sin(roll),c=Math.cos(roll)
      const offset=dx*s+pivot*c
      instances.set([c,b*s,a*s,0, -s,b*c,a*c,0, 0,-a,b,0,
        x+dx-dx*c+pivot*s,y+(pivot-hip)*Math.cos(body)-offset*b,
        z+(pivot-hip)*Math.sin(body)-offset*a,1],scene[34]*16+id*96+j*16)
    }
  })
  return dim
}

export function open(ctx){
  const {root,leader,reducedMotion,model}=ctx
  root.innerHTML=`
    <div style="position:absolute;inset:0;pointer-events:none;background:#17214d"></div>
    <div style="position:absolute;translate:-50% -50%;pointer-events:none;background:radial-gradient(#fff7a9cc,transparent 70%)"></div>
    <div style="position:absolute;bottom:max(16px,env(safe-area-inset-bottom));width:100%;display:flex;justify-content:center;align-items:center;gap:10px">
      <strong role="status" style="background:#fff3d9;color:#593625;padding:8px 14px;border-radius:20px"></strong>
      <button aria-keyshortcuts="R" style="display:none;min-height:44px;padding:0 16px">Replay</button>
      <button aria-keyshortcuts="F" style="display:none;min-height:44px;padding:0 16px">Done</button>
    </div>`
  const [shade,glow,controls]=root.children
  const [caption,replay,done]=controls.children
  replay.onclick=ctx.replay
  done.onclick=ctx.close
  let finished=false,alone=false
  return {
    tableau:8,
    frame(){
      if(!finished && ctx.elapsed()>=duration){
        finished=true
        ctx.send('finish')
        done.style.display='grid'
        caption.textContent='To replay, one of you tap Done.'
      }
      if(finished){
        // A start while the partner remains would rejoin the old host timeline.
        alone=(ctx.participants?.().length??1)===1
        caption.hidden=alone
        replay.style.display=alone?'grid':'none'
      }
    },
    key({code,repeat}){
      if(!finished||repeat)return false
      if(code==='KeyF')ctx.close()
      else if(code==='KeyR'&&alone)ctx.replay()
      else return false
      return true
    },
    view(frame,w,h){
      const ms=finished?duration:ctx.elapsed()
      const pixels=frameActivity(frame.camera,w,h,[0,1,-1.52],[7.3,4.6],{tilt:1.07,top:66,bottom:78})
      const dim=stage(frame,ms,leader,reducedMotion,model)
      shade.style.opacity=.34*dim
      anchor(glow,frame.camera,-2.67,1.01,-1.77)
      glow.style.width=glow.style.height=pixels*1.65+'px'
      glow.style.opacity=1-dim
      if(finished)return
      const line=ms<900?['Kevin','Helen','Filippe','Harry Pawter'][leader]+' says goodnight':
        ms<2000?'Kevin dims the lamp':ms<2900?'Helen lifts the quilt':
        ms<3600?'Harry snuggles in':ms<4800?'Filippe settles beside Harry':
        ms<8900?'Sweet dreams…':'Time to stretch!'
      if(caption.textContent!==line)caption.textContent=line
    }
  }
}
