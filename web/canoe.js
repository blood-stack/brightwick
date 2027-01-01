import {frameActivity,modelAt} from './scene.js'
import {sit} from './bench.js'

export const enabled=true
export const duration=20000
export const starts=[0,2500,10000,17000,duration]
export const mooring=[-3,-2.95]
export const route=[[-3,-2.95],[-2.2,-3.5],[-2.15,-5],[-2.2,-6.8],[-1,-8.2],
  [0.9,-8.6],[2.5,-7.6],[2.7,-5.9],[2,-4.3],[0.8,-3.4],[-0.9,-3.5],[-2.3,-3.4],[-3,-2.95]]
export const cues=[
  'Filippe unties the rope. Harry steadies both paddles.',
  'Push off! Harry and Filippe paddle out past the string lights.',
  'Harry splashes. Filippe splashes back. Both laugh.',
  'Harry and Filippe glide back to the post and raise their paddles.'
]

// Reduced motion holds one still per beat so only the cue changes.
const stills=[800,4000,11000,18000,20000]
const phase=ms=>starts.findLastIndex(start=>ms>=start)
const tau=Math.PI*2
const clamp01=t=>Math.min(1,Math.max(0,t))
const smooth=(a,b,t)=>{const u=clamp01((t-a)/(b-a));return u*u*(3-2*u)}

export function restore(raw){
  return { ...(raw?.version===1?raw:{}),version:1,done:raw?.done===true }
}

export function apply(state,{kind,elapsed,leader}){
  if(state.version!==1||state.done||kind!=='finish'||!Number.isFinite(elapsed)||
    elapsed<duration||![0,1,2,3].includes(leader))return false
  state.done=true
  return true
}

export function nearby(x,z){
  return Math.hypot(x+3,z+1)<=1.1?'canoe':null
}

// A constant pace around the loop, closed by the run back to the post.
const legs=route.slice(1).map((to,index)=>{
  const from=route[index],dx=to[0]-from[0],dz=to[1]-from[1]
  return {from,dx,dz,length:Math.hypot(dx,dz)}
})
const total=legs.reduce((sum,leg)=>sum+leg.length,0)
export function position(ms){
  if(!(ms>0))return mooring.slice()
  if(ms>=duration)return route.at(-1).slice()
  let run=total*ms/duration
  for(const leg of legs){
    if(run<=leg.length)return [leg.from[0]+leg.dx*run/leg.length,leg.from[1]+leg.dz*run/leg.length]
    run-=leg.length
  }
  return route.at(-1).slice()
}

// Face the way the hull travels, easing to the post at each end.
export function heading(ms){
  const weight=smooth(0,2500,ms)*(1-smooth(18000,20000,ms))
  if(!weight)return 0
  const before=position(Math.max(0,ms-400)),after=position(Math.min(duration,ms+400))
  const dx=after[0]-before[0],dz=after[1]-before[1]
  if(!dx&&!dz)return 0
  const raw=Math.atan2(dx,dz)
  return Math.atan2(Math.sin(raw),Math.cos(raw))*weight
}

// Village supplies cloned actor and instance buffers, as Star Lake keeps them.
function stand(frame,id,x,z,yaw,lift=0){
  const {instances,actors,scene}=frame
  const {matrix}=modelAt(null,x,lift,z,1,yaw)
  for(let j=0;j<6;j++)instances.set(matrix,scene[34]*16+id*96+j*16)
  actors.set([x,z,yaw,0],4*id)
  const shadow=(scene[26]+id)*16
  instances[shadow+12]=x
  instances[shadow+14]=z
}

// Raise a paw or mitten around its shoulder in local space.
function reach(frame,id,angle,arm=2){
  const m=frame.instances,k=frame.scene[34]*16+id*96+arm*16
  const c=Math.cos(angle),s=Math.sin(angle),height=[1,.94,.38,.38][id]
  for(let i=k;i<k+3;i++){
    const y=m[i+4],z=m[i+8]
    m[i+4]=c*y-s*z
    m[i+8]=s*y+c*z
    m[i+12]+=(y-m[i+4])*height
  }
}

// Turn each sleeve about its shoulder. The swim lesson's cheer, standing.
function cheer(frame,id,beat){
  const {instances:m,scene,actors}=frame
  const [x,z,yaw]=actors.subarray(id*4,id*4+3)
  const height=id ? .94 : 1
  for(const side of [-1,1]){
    const px=side*(id ? .17 : .19)
    const turn=yaw-side*(id ? .25 : .53+.16*beat)
    const pitch=id?(side>0?-.25+.5*beat:-1.15-.35*beat):-1.72
    const c=Math.cos(turn),s=Math.sin(turn),d=Math.cos(pitch),e=Math.sin(pitch)
    const at=(scene[34]+id*6+(side>0?3:2))*16
    m.set([c,0,-s,0,s*e,d,c*e,0,s*d,-e,c*d,0,
      x+px*(Math.cos(yaw)-c)-height*s*e,.01+height*(1-d),
      z+px*(s-Math.sin(yaw))-height*c*e,1],at)
  }
}

// Local z along the shaft, rolled about the grip so the blade can dip.
// The blade tip sits at local (0, 0, 0.9).
function paddle(x,y,z,yaw,dip){
  const c=Math.cos(yaw),s=Math.sin(yaw),d=Math.cos(dip),e=Math.sin(dip)
  return new Float32Array([c,0,-s,0, e*s,d,e*c,0, d*s,-e,d*c,0, x,y,z,1])
}

const cache=new WeakMap()
function mesh(ctx,kind){
  if(!cache.has(ctx.model))cache.set(ctx.model,{})
  return cache.get(ctx.model)[kind]??=ctx.model('canoe',kind)
}

const post=[-3,-1.56]
// The plan starts both at -0.51; the seal's root sits lower, so it lifts less.
const lift=[0,0,-.514,-.404]

// The idle canoe floats at the post with both paddles resting in the hull.
export function moor(frame,ctx){
  const parts=frame.parts??[]
  const [x,z]=mooring
  parts.push({...modelAt(mesh(ctx,0),x,-.02,z,1,0,0),kind:0})
  for(const side of [-1,1])
    parts.push({...modelAt(mesh(ctx,1),x+side*.2,.19,z-.45,1,0,0),kind:1})
  const bowx=x,bowz=z+1,ux=post[0]-bowx,uz=post[1]-bowz
  parts.push({...modelAt(mesh(ctx,4),bowx,.12,bowz,Math.hypot(ux,uz)/.9,Math.atan2(-uz,ux)),kind:4})
  frame.parts=parts
}

const hitsLimit=10
function splash(hits,hit){
  if(hits.length===hitsLimit)hits.shift()
  hits.push(hit)
}

export function open(ctx){
  const {root,leader,reducedMotion}=ctx
  root.innerHTML=`<div class="ball-note">
    <div class="swim-cue"><div class="ball-caption" aria-live="polite"></div>
      <button class="swim-cheer" aria-keyshortcuts="F" hidden>Wave hello<kbd> · F</kbd></button>
    </div>
    <div class="swim-end" hidden><div class="ball-friends" style="grid-template-columns:repeat(3,1fr)">
      <button aria-keyshortcuts="V">Photo</button>
      <button aria-keyshortcuts="R">Replay</button>
      <button aria-keyshortcuts="F">Done</button>
    </div></div></div>`
  const line=root.querySelector('.ball-caption')
  const buttons=root.querySelector('.swim-end'),prompt=root.querySelector('.swim-cheer')
  const replay=root.querySelector('.swim-end [aria-keyshortcuts="R"]')
  let elapsed=0,finished=false,wavedAt=null,reaction=0
  const hits=[],down=[false,false]
  let lastBow=null
  const canWave=()=>wavedAt===null&&elapsed>=3000&&elapsed<14000
  prompt.onclick=()=>{
    if(!canWave())return
    wavedAt=elapsed
    prompt.hidden=true
  }
  function view(frame,w,h){
    const ms=reducedMotion?stills[phase(elapsed)]:elapsed
    const t=ms/1000
    const bob=reducedMotion?0:.012*Math.sin(tau*t/2.6)
    const roll=reducedMotion?0:.03*Math.sin(tau*t/3.1)
    frame.staged=true
    frame.actors=frame.actors.slice()
    frame.instances=frame.instances.slice()
    const parts=frame.parts??[]
    frame.parts=parts
    const [cx,cz]=position(ms),yaw=heading(ms)
    const dx=Math.sin(yaw),dz=Math.cos(yaw),px=Math.cos(yaw),pz=-Math.sin(yaw)
    const baseY=-.02+bob,bowx=cx+dx,bowz=cz+dz
    parts.push({...modelAt(mesh(ctx,0),cx,baseY,cz,1,yaw,roll),kind:0})
    if(ms<2500){
      // A slack line runs from the bow to the post until Filippe unties it.
      const ux=post[0]-bowx,uz=post[1]-bowz
      parts.push({...modelAt(mesh(ctx,4),bowx,.12,bowz,Math.hypot(ux,uz)/.9,Math.atan2(-uz,ux)),kind:4})
    }
    for(const [id,side,seat,arm] of [[2,-1,-.35,2],[3,1,.35,3]]){
      const ax=cx+dx*seat,az=cz+dz*seat
      stand(frame,id,ax,az,yaw)
      sit(frame,id,ax,az,ms,reducedMotion,0)
      const start=(frame.scene[34]+id*6)*16
      for(let j=0;j<6;j++)frame.instances[start+j*16+13]+=lift[id]
      parts.push({...modelAt(mesh(ctx,id),frame.instances[start+12],
        frame.instances[start+13],frame.instances[start+14],1,frame.actors[id*4+2]),kind:id})
      // Half a stroke apart, each paddle dips on its own side of the hull.
      const cycle=(ms-2500)/1600+(side>0 ? .5 : 0)
      const dip=ms<2500?-.35:.9*Math.tanh(6*Math.sin(tau*cycle))/Math.tanh(6)
      const gx=cx+px*.36*side+dx*seat,gz=cz+pz*.36*side+dz*seat,gy=.42+bob
      parts.push({mesh:mesh(ctx,1),matrix:paddle(gx,gy,gz,side*Math.PI/2,dip),kind:1})
      reach(frame,id,1.1+.3*Math.sin(tau*cycle),arm)
      const index=side>0?1:0,below=gy-.9*Math.sin(dip)<-.06
      if(ms>=2500&&below&&!down[index]){
        if(!finished)ctx.cue?.('slosh',.24,index?1.09:.94)
        const now=ctx.now??performance.now()
        splash(hits,{x:gx+.9*Math.cos(dip)*side,z:gz,at:now/1000,power:.5})
      }
      down[index]=below
    }
    if(reaction)reach(frame,2,2.1+.22*Math.sin(tau*t),3)
    stand(frame,0,-2,-.95,Math.PI+.25)
    stand(frame,1,-3.75,-.8,Math.PI-.25)
    if(ms<2500)reach(frame,0,1.0)
    if(reaction||ms>=17000){
      const beat=reducedMotion?1:Math.cos(t*9)*.6
      cheer(frame,0,beat)
      cheer(frame,1,beat)
    }
    const now=ctx.now??performance.now(),time=now/1000
    const moving=ms>=2500&&ms<17000
    if(moving){
      if(lastBow===null)lastBow=now
      else if(now-lastBow>=800){
        lastBow=now
        splash(hits,{x:bowx,z:bowz,at:time,power:.35})
      }
    }
    frame.lakeWater={time,reduced:!!reducedMotion,impacts:hits.filter(hit=>time-hit.at<1.5)}
    frame.smiling=ms>=2500||reaction>0
    frame.photoCenter=[cx*.55,.35,cz*.6]
    frameActivity(frame.camera,w,h,frame.photoCenter,[6.2,4.6],
      {tilt:.55,top:54,bottom:h<=440?88:112})
  }
  const actions={
    KeyV:()=>ctx.groupPhoto(view,8),
    KeyR:()=>{if(!replay.disabled)ctx.replay()},
    KeyF:()=>ctx.close()
  }
  for(const [key,action] of Object.entries(actions))
    root.querySelector(`.swim-end [aria-keyshortcuts="${key.slice(-1)}"]`).onclick=action
  return {
    tableau:8,
    frame(){
      if(!finished)elapsed=Math.min(duration,ctx.elapsed())
      // The host coalesces starts until the last participant leaves.
      const together=elapsed===duration&&(ctx.participants?.().length??1)>1
      replay.disabled=together
      prompt.hidden=!canWave()
      const age=wavedAt===null?Infinity:elapsed-wavedAt
      const responding=wavedAt!==null&&age>=0&&age<1800
      reaction=responding?(reducedMotion?1:Math.sin(Math.PI/2*clamp01(age/580))**2*Math.sin(Math.PI/2*clamp01((1800-age)/500))**2):0
      const caption=responding?'Kevin and Helen wave from the shore. Harry waves back, grinning.':
        together?'Harry and Filippe are back! Choose Done so the other player can replay.':
        cues[Math.min(cues.length-1,phase(elapsed))]
      if(line.textContent!==caption)line.textContent=caption
      if(!finished&&elapsed===duration){
        finished=true
        buttons.hidden=false
        ctx.send('finish')
      }
    },
    // Reserve the caption space even when the wave button disappears.
    view,
    key({code,repeat,ctrlKey,metaKey,altKey}){
      if(repeat||ctrlKey||metaKey||altKey)return false
      if(code==='KeyF'&&canWave()){
        prompt.onclick()
        return true
      }
      if(!finished||!actions[code])return false
      actions[code]()
      return true
    }
  }
}
