import {frameActivity} from './scene.js'
import {dance} from './emotes.js'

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
  'Filippe shows Harry a slow paddle. Harry stays in the shallows.',
  '“Just my toes first,” says Harry. Filippe shows him a stroke.'
]

// Turn each sleeve about its shoulder. Helen's right hand is already raised.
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

function stage(frame,w,h,bottom,elapsed,leader,reduced){
  const t=reduced ? stills[phase(elapsed)] : elapsed/1000
  frame.staged=true
  frame.actors=frame.actors.slice()
  frame.instances=frame.instances.slice()
  frame.photoCenter=[0,.54,-4.35]
  frameActivity(frame.camera,w,h,frame.photoCenter,[7.6,5.4],{tilt:.66,top:bottom?62:0,bottom})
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
    if(glance||finish||leader===id)cheer(frame,id,Math.cos(t*9)*(glance||finish||.55))
  }

  // Two parallel ovals. Ease out of the last turn into a side-by-side portrait.
  const lap=clamp((t-6.5)/7.5)
  const demo=Math.sin(Math.PI*clamp(t/4))**2
  for(const id of [2,3]){
    const seal=id===2, side=seal?1:-1
    const angle=2*Math.PI*lap+(id===leader ? .18*Math.sin(Math.PI*lap) : 0)
    const x=(-2*Math.cos(angle)+(seal?2.5*demo:0))*(1-finish)+side*.76*finish
    const z=-3.55+(.7*side-.66*Math.sin(angle))*(1-finish)
    const facing=seal ? Math.PI/2-Math.PI*clamp(t-1.5) : Math.PI/2+1.02*glance
    const turn=clamp(t-5.5)
    const yaw=t<6.5 ? facing*(1-turn)-side*Math.PI*turn
      :Math.atan2(2*Math.sin(angle),-.66*Math.cos(angle))*(1-finish)
    const moving=t>=6.5||seal&&t<4
    const stroke=moving?Math.sin(t*8+id)*(1-finish):0
    const bounce=clamp(t-10)*.26*Math.max(0,Math.sin(t*5))**3*(1-finish)
    pose(id,x,z,yaw,(moving?-.16:-.05)+bounce+.14*finish,stroke)
  }
}

export function open(ctx){
  const {root,leader,reducedMotion}=ctx
  root.innerHTML=`<div class="ball-note">
    <div class="ball-caption" aria-live="polite"></div>
    <div hidden><div class="ball-friends" style="grid-template-columns:repeat(3,1fr)">
      <button aria-keyshortcuts="V">Photo</button>
      <button aria-keyshortcuts="R">Replay</button>
      <button aria-keyshortcuts="F">Done</button>
    </div></div></div>`
  const note=root.querySelector('.ball-note'), line=root.querySelector('.ball-caption')
  const buttons=root.querySelector('[hidden]')
  const replay=root.querySelector('[aria-keyshortcuts="R"]')
  const captions=[cues[leader],'Harry looks back. Kevin claps and Helen waves him over.',
    'One paw, then the other. Filippe stays beside him.',
    'A splash at the turn! Harry races Filippe home.','Harry swam a whole lap!']
  const actions={
    KeyV:()=>ctx.groupPhoto((frame,w,h)=>stage(frame,w,h,0,duration,leader,reducedMotion),8),
    KeyR:()=>{if(!replay.disabled)ctx.replay()},KeyF:()=>ctx.close()
  }
  for(const [key,action] of Object.entries(actions)){
    root.querySelector(`[aria-keyshortcuts="${key.slice(-1)}"]`).onclick=action
  }
  let elapsed=0,finished=false
  return {
    tableau:8,
    frame(){
      if(!finished)elapsed=Math.min(duration,ctx.elapsed())
      // The host coalesces starts until the last participant leaves.
      const together=elapsed===duration && ctx.participants?.().length>1
      replay.disabled=together
      const caption=together?'Harry did it! Choose Done so the other player can replay.':captions[phase(elapsed)]
      if(line.textContent!==caption)line.textContent=caption
      if(!finished&&elapsed===duration){
        finished=true
        buttons.hidden=false
        ctx.send('finish')
      }
    },
    view(frame,w,h){stage(frame,w,h,h-note.getBoundingClientRect().top+8,elapsed,leader,reducedMotion)},
    key({code}){
      if(!finished||!actions[code])return false
      actions[code]()
      return true
    }
  }
}
