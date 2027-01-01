import {frameActivity} from './scene.js'
import {dance} from './emotes.js'
import {poolMotion} from './swim-motion.js'

export const enabled=true
const duration=15000
const starts=[0,4000,6500,10000,duration]
const stills=[2,5,8,12,15]
const phase=ms=>starts.findLastIndex(start=>ms>=start)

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
  const dx=Math.max(0,Math.abs(x)-3.5), dz=Math.max(0,Math.abs(z+3.5)-2.5)
  return (dx>=.39||dz>=.39)&&Math.hypot(dx,dz)<=1.25?'swim':null
}

const clamp=t=>Math.min(1,Math.max(0,t))
const cues=[
  'Kevin counts out a beat. Filippe shows Harry how to paddle.',
  'Helen calls, “Watch Filippe’s flippers, Harry!”',
  'Filippe sweeps his tail and paired hind flippers to swim. Harry stays in the shallows.',
  '“Just my toes first,” says Harry. Filippe shows him a stroke.'
]

// Turn each sleeve about its shoulder. Helen's right hand is already raised.
function cheer(frame,id,beat,lift){
  const {instances:m,scene,actors}=frame
  const [x,z,yaw]=actors.subarray(id*4,id*4+3)
  const height=id ? .94 : 1
  for(const side of [-1,1]){
    const px=side*(id ? .17 : .19)
    const turn=yaw-side*(id ? .25 : .53+.16*beat)
    const pitch=(id?(side>0?-.25+.5*beat:-1.15-.35*beat):-1.72)-.86*lift
    const c=Math.cos(turn),s=Math.sin(turn),d=Math.cos(pitch),e=Math.sin(pitch)
    const at=(scene[34]+id*6+(side>0?3:2))*16
    m.set([c,0,-s,0,s*e,d,c*e,0,s*d,-e,c*d,0,
      x+px*(Math.cos(yaw)-c)-height*s*e,.01+height*(1-d),
      z+px*(s-Math.sin(yaw))-height*c*e,1],at)
  }
}

function stage(frame,w,h,bottom,elapsed,leader,reduced,motion,reaction=0){
  const t=reduced ? stills[phase(elapsed)] : elapsed/1000
  frame.staged=true
  frame.actors=frame.actors.slice()
  frame.instances=frame.instances.slice()
  const {actors,instances,scene}=frame
  function pose(id,x,z,yaw,lift,stride){
    actors.set([x,z,yaw,0],id*4)
    dance({...frame,player:id},0,240,false,stride)
    const start=(scene[34]+6*id)*16
    for(let i=start;i<start+96;i+=16)instances[i+13]+=lift
    const at=(scene[26]+id)*16
    instances.set([x,id<2 ? .012 : .165,z],at+12)
  }
  const glance=clamp((t-3.8)*2)*clamp((6.5-t)*2)
  const finish=clamp((t-13.5)/1.5)
  for(const id of [0,1]){
    const x=id?1:-1
    pose(id,x,-6.64,-x*.32,.01,0)
    if(reaction||glance||finish||leader===id)cheer(frame,id,Math.cos(t*9)*(glance||finish||.55),reaction)
  }

  motion(frame,t,reaction)
  frame.smiling=t>=6.5||reaction>0
  // Follow the lesson a little on narrow screens without losing the deck.
  const mid=(actors[8]+actors[12])*.5
  const track=reduced?0:mid*.43
  frame.photoCenter=[track,.54,-4.42]
  frameActivity(frame.camera,w,h,frame.photoCenter,[5.85,4.8],{tilt:.62,top:bottom?54:62,bottom:bottom||Math.min(120,h*.27)})
}

export function open(ctx){
  const {root,leader,reducedMotion}=ctx
  const motion=poolMotion(ctx)
  root.innerHTML=`<div class="ball-note">
    <div class="swim-cue"><div class="ball-caption" aria-live="polite"></div>
      <button class="swim-cheer" aria-keyshortcuts="F" hidden>Cheer Harry on<kbd> · F</kbd></button>
    </div>
    <div class="swim-end" hidden><div class="ball-friends" style="grid-template-columns:repeat(3,1fr)">
      <button aria-keyshortcuts="V">Photo</button>
      <button aria-keyshortcuts="R">Replay</button>
      <button aria-keyshortcuts="F">Done</button>
    </div></div></div>`
  const line=root.querySelector('.ball-caption')
  const buttons=root.querySelector('.swim-end'), prompt=root.querySelector('.swim-cheer')
  const replay=root.querySelector('.swim-end [aria-keyshortcuts="R"]')
  const captions=[cues[leader],'Harry looks back. Kevin claps and Helen waves him over.',
    'Harry tries a doggy paddle. Filippe stays close.',
    'Now the front crawl! Harry races Filippe home.','Harry swam a whole lap!']
  const actions={
    KeyV:()=>ctx.groupPhoto((frame,w,h)=>stage(frame,w,h,0,duration,leader,reducedMotion,motion),8),
    KeyR:()=>{if(!replay.disabled)ctx.replay()},KeyF:()=>ctx.close()
  }
  for(const [key,action] of Object.entries(actions)){
    root.querySelector(`.swim-end [aria-keyshortcuts="${key.slice(-1)}"]`).onclick=action
  }
  let elapsed=0,finished=false,cheeredAt=null,reaction=0
  const canCheer=()=>cheeredAt===null&&elapsed>=4000&&elapsed<9500
  prompt.onclick=()=>{
    if(!canCheer())return
    ctx.cue?.('pop_in',.6,1.2)
    cheeredAt=elapsed
    prompt.hidden=true
  }
  return {
    tableau:8,
    frame(){
      const before=phase(elapsed)
      if(!finished)elapsed=Math.min(duration,ctx.elapsed())
      if(phase(elapsed)!==before && elapsed<duration)ctx.cue?.('slosh',.42)
      // The host coalesces starts until the last participant leaves.
      const together=elapsed===duration && ctx.participants?.().length>1
      replay.disabled=together
      prompt.hidden=!canCheer()
      const age=elapsed-cheeredAt
      const responding=cheeredAt!==null&&age>=0&&age<1800
      reaction=responding?(reducedMotion?1:Math.sin(Math.PI/2*clamp(age/580))**2*Math.sin(Math.PI/2*clamp((1800-age)/500))**2):0
      const answer=cheeredAt<5400?'Harry grins!':'Harry nods!'
      const caption=responding?'Kevin and Helen cheer. '+answer:together?'Harry did it! Choose Done so the other player can replay.':captions[phase(elapsed)]
      if(line.textContent!==caption)line.textContent=caption
      if(!finished&&elapsed===duration){
        finished=true
        buttons.hidden=false
        ctx.send('finish')
      }
    },
    // Reserve the caption space even when the cheer button disappears.
    view(frame,w,h){stage(frame,w,h,h<=440?88:112,elapsed,leader,reducedMotion,motion,reaction)},
    key({code,repeat,ctrlKey,metaKey,altKey}){
      if(repeat||ctrlKey||metaKey||altKey)return false
      if(code==='KeyF'&&canCheer()){
        prompt.onclick()
        return true
      }
      if(!finished||!actions[code])return false
      actions[code]()
      return true
    }
  }
}
