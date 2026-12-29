import {frameActivity} from './scene.js'

// Silhouettes share a round head. Their limbs echo each move's peak.
export const emotes=[
  {name:'Shuffle',duration:8640,cue:6820,icon:'M7 13l9-3 8 3M16 10l-3 9-8 6M13 19l7 1 5 6M2 29h9m10 0h8'},
  {name:'Spin',duration:11520,cue:6280,icon:'M4 10l12 2 11-4M16 11v8l-1 10M16 19l7 4-5 1M6 18c-9 8 28 8 20 0m0 0 3 1'},
  {name:'Snow hop',duration:9600,cue:395,icon:'M6 5l10 7 10-7M16 12v6l-7 2-3-4M16 18l7 2 3-4M9 28l2-3m10 3-2-3'},
  {name:'Bounce',duration:9120,cue:7320,icon:'M8 18l8-7 8 7M16 11v8M7 25l9-6 9 6M4 9v4m24-4v4M10 29h12'},
  {name:'Star',duration:10800,cue:3870,icon:'M5 5l11 7 11-7M16 12v6M7 28l9-10 9 10'},
  {name:'Wave',duration:10080,cue:1400,icon:'M8 19l8-8 7 2 2-8M16 11v8M11 28l5-9 5 9M29 4v5'}
]

export function open(ctx){
  const {root}=ctx
  const ring=root.ownerDocument.createElement('div')
  ring.className='emote-wheel'
  ring.setAttribute('role','group')
  ring.setAttribute('aria-label','Choose a dance')
  let current=0, pointer=null, done=false
  let preview=0, last
  function highlight(index){
    if(current!==index) preview=0
    current=index
    for(const button of ring.children) button.dataset.active=String(+button.dataset.emote===index)
  }
  function choose(index){
    if(done || index<0) return
    done=true
    ctx.perform(index)
  }
  emotes.forEach(({name,icon},i)=>{
    const button=root.ownerDocument.createElement('button')
    button.type='button'
    button.dataset.emote=String(i)
    button.setAttribute('aria-label',name)
    button.setAttribute('aria-keyshortcuts',String(i+1))
    button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="16" cy="5" r="4" fill="currentColor" stroke="none"/><path d="${icon}"/></svg>${name}`
    button.onfocus=button.onpointermove=()=>highlight(i)
    button.onclick=()=>choose(i)
    ring.append(button)
  })
  highlight(0)
  root.replaceChildren(ring)

  function sector(e){
    const {left,top,width}=ring.getBoundingClientRect()
    const x=(e.clientX-left)/width-.5, y=(e.clientY-top)/width-.5
    const radius=Math.hypot(x,y)
    if(radius<.2 || radius>.55) return -1
    return (Math.round(Math.atan2(x,-y)*3/Math.PI)+6)%6
  }
  ring.onpointerdown=e=>{
    if(e.button!==0 || pointer!==null) return
    pointer=e.pointerId
    ring.setPointerCapture(pointer)
    ring.onpointermove(e)
  }
  ring.onpointermove=e=>{
    if(pointer!==e.pointerId) return
    const i=sector(e)
    if(i>=0) highlight(i)
  }
  ring.onpointercancel=ring.onlostpointercapture=e=>{
    if(pointer===e.pointerId) pointer=null
  }
  ring.onpointerup=e=>{
    if(pointer!==e.pointerId) return
    pointer=null
    choose(sector(e))
  }
  return {
    frame(now){
      if(last!=null && !ctx.reducedMotion) preview+=Math.max(0,Math.min(now-last,100))
      last=now
    },
    view(frame,width,height){
      focus(frame,width,height)
      dance(frame,current,emotes[current].cue+preview)
    },
    key({code}){
      if(/^Digit[1-6]$/.test(code)) choose(Number(code.at(-1))-1)
      else if(code==='Enter') choose(current)
      else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(code)){
        ring.children[(current+(['ArrowLeft','ArrowUp'].includes(code)?5:1))%6].focus()
      }else return false
      return true
    },
    dispose(){done=true;root.replaceChildren()}
  }
}

// brightwickcore/character.blood pivot dimensions in metres, in cast order.
// Neck, shoulder half-width and height, hip half-width, height and depth.
const rigs=[
  [1.11,.19,1,.109,.59,0],
  [1.06,.17,.94,.09,.55,0],
  [.44,.18,.38,.025,.08,-.22],
  [.44,.18,.38,.097,.245,0]
]
const tau=Math.PI*2
function smooth(t){
  t=Math.max(0,Math.min(1,t))
  return t*t*(3-2*t)
}

// Ease in once and hold the same framing across every repeat.
export function focus({camera,actors,player,room},width,height,elapsed=-1,reduced=false){
  const person=player<2, heightM=person?1.75:1.04
  const ring=Math.min(width*.96,height*.94,460)
  const beat=elapsed<0 || reduced ? 0 : smooth(elapsed/300)
  const pixels=(ring*.40+beat*Math.min(ring*.23,height*.15))/heightM
  const x=actors[player*4],z=actors[player*4+1]
  // Look outward from the plaza. A straight shot puts the tree over the dancer.
  const yaw=room ? 0 : (x<0?-1:1)*(person?.37:.62)
  frameActivity(camera,width,height,[x,heightM*.5,z],[width/pixels,height/pixels],{tilt:person?.46:.34,yaw})
}

export function dance(frame,index,elapsedMs,reducedMotion=false,stride){
  if(!emotes[index]) return false
  if(elapsedMs<=0) return true
  const {instances:m,scene,actors,player:id}=frame
  const start=scene[34]*16+id*96
  const [neck,shoulder,armY,hip,legY,legZ]=rigs[id]
  const size=id<2?1:.65
  const mix=smooth(elapsedMs/240)
  const duration=emotes[index].duration
  const beat=12*(elapsedMs%duration)/duration
  // Blend into the next phrase over the last half beat, including the wrap.
  const cue=end=>smooth((beat-end+.5)*2)
  const a=1-cue(3)+cue(12), b=cue(3)-cue(6), coda=cue(9)-cue(12)
  const middle=cue(6)-cue(9)
  const pulse=Math.sin(tau*beat), sway=Math.sin(Math.PI*beat)
  const flap=Math.cos(2*tau*beat)
  const jump=t=>Math.max(0,1-((t%1-.5)/.39)**2)
  const flight=jump(beat)
  let turn=0, lift=0, lean=0, spread=0, swing=0, kick=0, tilt=0, wave=0, fan=0
  let slide=0, split=0
  if(stride!==undefined){
    swing=-.78*stride
    kick=1.04*stride
    lift=.1*Math.abs(stride)
    lean=.07*stride
    spread=.22
  }else if(reducedMotion){
    wave=1
    tilt=.1
  }else switch(index){
    case 0: // Skate, double-time heel taps, glide with wings out, high kick.
      kick=.93*a*sway+.68*b*pulse+1.32*coda*sway
      turn=(.46*a+.78*middle)*sway+.45*coda*pulse
      slide=.18*middle*sway
      split=.54*coda
      lean=.23*sway*(a+middle)+.14*b*pulse-.18*coda
      swing=.8*kick+.24*middle
      spread=.35*a+.98*b+1.43*middle+.94*coda
      fan=.76*coda+.55*b*pulse
      tilt=-.7*lean
      break
    case 1: // Wind up, whirl, freeze sideways, unwind twice as fast.
      turn=-.84*a*sway+tau*(smooth((beat-3)/2.5)-smooth((beat-9)/1.25))+.88*middle
      spread=.86*a+1.35*b+1.08*middle+1.75*coda
      fan=.8*a*sway-.96*middle
      lean=-.21*a*sway+.23*middle
      kick=.58*middle+.83*coda
      split=.66*b+.44*coda
      tilt=-lean
      break
    case 2: // Snow leaps, skipping doubles, a quiet windup, rocket finish.
      lift=.29*a*flight+.12*b*jump(beat*2)+.47*coda*flight
      slide=.14*a*flight*sway+.08*b*jump(beat*2)*pulse
      turn=tau*smooth((beat-10.11)/.78)
      split=1.16*coda
      spread=.32+1.5*a*flight+.65*b+1.78*coda*flight
      fan=.6*b*sway
      kick=.72*flight*sway*(a+coda)
      lean=.19*middle*sway
      swing=.82*middle
      tilt=.17*b*pulse
      break
    case 3: // Puff up, frantic wings, waddle in place, bounce with one paw up.
      lift=.14*a*flight+.08*b*flight+.2*coda*flight
      slide=.19*coda*flight*sway
      turn=.43*b*pulse+.72*middle*sway
      lean=.21*middle*sway-.16*coda
      spread=a*(1.6-flight)+b*(1.04+.79*flap)+.45*middle+1.04*coda
      fan=.9*coda
      kick=.86*middle*sway
      split=.81*middle
      swing=.45*a*pulse+.6*middle*sway
      tilt=-lean+.16*b*pulse
      break
    case 4: // Starburst, point left then right, hold a tilted victory pose.
      spread=a*(1.86+.2*pulse)+1.02*(b+middle)+1.66*coda
      fan=.94*(middle-b)+.32*coda
      lean=.24*(middle-b)-.21*coda
      tilt=-lean+.14*a*sway
      kick=.82*(b-middle)+1.04*coda
      split=.78
      turn=.54*(b-middle)
      break
    case 5: // Call with one paw, answer with the other, ripple, grand hello.
      spread=1.03+.16*pulse
      fan=(a-b)*spread+.94*middle*sway
      wave=.47*coda
      turn=.30*(a-b)+.65*middle*sway
      swing=.64*middle*pulse
      lean=.18*(b-a)+.16*middle*sway
      tilt=-lean+.09*coda*flap
      break
  }

  const yaw=actors[id*4+2]+turn, c=Math.cos(yaw), s=Math.sin(yaw)
  const x=actors[id*4]+size*slide*mix, z=actors[id*4+1], height=size*lift*mix
  // Rotate about each anchor, carrying shoulders and neck with the torso.
  // Feet stay planted under the hips except on deliberate kicks and jumps.
  const roll=lean*mix*(id===2 ? .55 : 1), u=Math.cos(roll), v=Math.sin(roll)
  function joint(j,px,py,pz,angle,pitch=0){
    const a=Math.cos(angle), b=Math.sin(angle), d=Math.cos(pitch), e=Math.sin(pitch)
    const at=start+j*16
    m.set([c*a,b,-s*a,0, s*e-c*b*d,a*d,c*e+s*b*d,0,
      s*d+c*b*e,-a*e,c*d-s*b*e,0],at)
    const dx=j>=4?px:u*px-v*(py-legY)
    const dy=j>=4?py:legY+v*px+u*(py-legY)
    m[at+12]=x+c*dx+s*pz-m[at]*px-m[at+4]*py-m[at+8]*pz
    m[at+13]=height+dy-m[at+1]*px-m[at+5]*py-m[at+9]*pz
    m[at+14]=z-s*dx+c*pz-m[at+2]*px-m[at+6]*py-m[at+10]*pz
  }
  if(!reducedMotion) joint(0,0,legY,0,roll)
  joint(1,0,neck,0,roll+tilt*mix)
  for(const side of [-1,1]){
    const right=side>0
    const reach=right?[1,.3,.66,.2][id]:[1,1,.66,.8][id]
    const arc=right?wave*2.1:0
    joint(right?3:2,side*shoulder,armY,0,roll+side*(spread+side*fan+arc)*reach*mix,side*swing*mix)
    const step=Math.max(0,side*kick)*mix
    joint(right?5:4,side*hip,legY,legZ,side*split*step,(id===2 ? .45 : -1)*step)
    // Clear the back of the heel as the toe swings forward.
    if(id!==2) m[start+(right?5:4)*16+13]+=Math.min(.018,.18*step)
  }
  return true
}
