import {yardView} from './yard-view.js'
import {modelAt,frameActivity} from './scene.js'
import {bench} from './landmarks.js'
import {sit} from './bench.js'
import {volley,snowball} from './snowplay.js'
import {hit as impact} from './feel.js'

export {nearby} from './landmarks.js'

export function restore(raw) {
  const valid=v=>Number.isInteger(v) && v>0 && v<=3?v:0
  const scores=Array.isArray(raw?.scores)?raw.scores:[]
  return {scores:[valid(scores[0]),valid(scores[1])]}
}

function moveShadow(frame,id) {
  const {scene,instances,actors}=frame
  // The walking cast follows static prop shadows and precedes the rolling ball.
  const i=(scene[26]+scene[27]-4-scene[23]+id)*16
  instances[i+12]=actors[4*id]
  instances[i+14]=actors[4*id+1]
}

export function rest(frame,w,h,order,ms,reduced) {
  frame.focusMask=15
  // This fixed view looks straight at the seat. The foot ray starts inside it.
  frame.staged=true
  frame.instances=frame.instances.slice()
  frame.actors=frame.actors.slice()
  const {x,z}=bench
  for(const [index,id] of order.entries()) {
    const offset=index-1.5
    const seat=x+offset*.66
    sit(frame,id,seat,z,ms,reduced,offset*.12)
    frame.actors.set([seat,z+.25,0,0],id*4)
    moveShadow(frame,id)
  }
  frame.photoCenter=[x,1,z+.2]
  frameActivity(frame.camera,w,h,frame.photoCenter,[4.05,2.95],{tilt:.32,yaw:-.24,top:28,bottom:46})
}

export function flurry(frame,prop,ms,reduced,star,flake=star) {
  const {x,z,scale=1}=prop, tree=prop.kind==='wish'
  const t=reduced?1.1:ms*.001
  const parts=[]
  if(!tree && !reduced) {
    const {instances:m,scene}=frame
    const rock=.122*Math.sin(t*15)*Math.max(0,1-t/1.55)**2
    const c=Math.cos(rock), s=Math.sin(rock)
    for(let i=scene[6]*16;i<(scene[6]+scene[7])*16;i+=16) {
      if(Math.hypot(m[i+12]-x,m[i+14]-z)>.1) continue
      for(const j of [i,i+4,i+8]) {
        const u=m[j],v=m[j+1]
        m[j]=c*u-s*v
        m[j+1]=s*u+c*v
      }
    }
  }
  for(let i=0;i<(tree?17:24);i++) {
    const u=(t-i*.038)/(tree?2.55:1.6)
    if(u<0 || u>=1) continue
    const a=i*2.4+(tree?u*5:u*.3)
    const r=(tree?2.28-1.6*u:1+u*1.08)*scale
    const height=(tree?.45+u*5.2:Math.max(.06,(2.4+.78*Math.cos(i))*(1-u*u)))*scale
    const size=(tree?.49:.29)*Math.sin(Math.PI*u)**.42
    parts.push(modelAt(tree?star:flake,x+Math.cos(a)*r,height,z+Math.sin(a)*r,size,.43*Math.sin(a),t+i))
  }
  return parts
}

export function open(ctx) {
  const {root,state,landmark:prop,actor,reducedMotion:still}=ctx
  const {kind,index,x,z}=prop
  const seated=kind==='bench', tossing=kind==='snowplay'
  const yard=kind==='yard', resting=yard && ['swing','mushroom'].includes(prop.piece.kind)
  const star=ctx.model('guide',0)
  const makeRound=()=>volley(index,x,z,still)
  let round=tossing?makeRound():null
  const order=[2,0,1,3]
  let last,ms=0,flake,thud=false
  root.innerHTML='<button id="play-photo" aria-label="Take a photo (V)" title="Photo (V)"></button><button id="play-next"></button>'
  const photo=root.querySelector('#play-photo'), button=root.querySelector('#play-next')
  photo.append(document.querySelector('#camera svg').cloneNode(true))
  if(yard){
    const edit=document.createElement('button')
    edit.id='play-edit'
    edit.textContent='Move'
    edit.onclick=ctx.moveDecoration
    root.append(edit)
  }
  function label() {
    const ready=round?.label==='Catch!'
    const text=resting?'Get up':seated?'Shuffle  ↻':!tossing?prop.verb+'  ↻':
      round.finished?(round.score===3?'Perfect!':'Splat!')+'  ↻':round.label
    const message=text==='Get ready…'?'Tap on gold':text
    if(button.textContent!==message) button.textContent=message
    if(round) button.dataset.score=round.score
    button.classList.toggle('ready',ready)
    button.classList.toggle('waiting',Boolean(round && !ready && !round.finished))
    button.setAttribute('aria-label',seated?'Shuffle seats':
      round?.finished?'Play again':message)
  }
  function act(){
    if(resting) return ctx.close()
    ctx.cue?.(seated?'fabric_rustle':round?'soft_thud':kind==='fir'?'snow3':'wood_tap',.4)
    if(seated) {
      // Sattolo’s shuffle moves everyone on every tap.
      for(let i=order.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*i)
        ;[order[i],order[j]]=[order[j],order[i]]
      }
    } else if(round) {
      if(round.finished) { round=makeRound(); thud=false }
      else if(round.hit()) {
        impact(round.score===3?.85:.55)
        if(round.score>state.scores[index]) {
          state.scores[index]=round.score
          ctx.save()
        }
      }
    }
    ms=0
    label()
  }
  function view(frame,w,h){
    if(yard){
      if(yardView(frame,w,h,prop.piece,ms,still,ctx.model)) moveShadow(frame,actor)
    } else if(seated) rest(frame,w,h,order,ms,still)
    else if(round) {
      round.view(frame,w,h)
      moveShadow(frame,actor)
      frame.photoCenter=[x+.83,1,z]
    } else {
      const large=kind==='wish', scale=prop.scale??1
      const [px,pz]=frame.actors.subarray(actor*4,actor*4+2)
      const yaw=Math.atan2(px-x,pz-z)+.69
      frame.photoCenter=[x,(large?2.12:1.63)*scale,z]
      frameActivity(frame.camera,w,h,frame.photoCenter,[5.4*scale,(large?6.8:5.8)*scale],{tilt:.44,yaw,top:20,bottom:48})
      flake??=snowball(frame)
      frame.parts=flurry(frame,prop,ms,still,star,flake)
    }
  }
  button.onclick=act
  photo.onclick=()=>ctx.groupPhoto(view,8)
  label()
  return {
    tableau:8,
    view,
    frame(now) {
      const dt=last==null?0:Math.max(0,Math.min(100,now-last))
      last=now
      ms+=dt
      if(round && !round.finished) {
        const text=round.label
        round.step(dt)
        if(text!==round.label || round.finished) label()
        // A dropped catch lands with a dull thud, not a celebration.
        if(round.finished && round.score<3 && !thud) { thud=true; impact(.35) }
      }
    },
    key(e) {
      if(e.repeat) return true
      if(['Enter','KeyF','Space'].includes(e.code)) act()
      else if(e.code==='KeyV') photo.click()
      else if(['KeyW','KeyA','KeyS','KeyD','KeyG','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))ctx.close()
      else return false
      return true
    }
  }
}
