import {frameActivity} from './scene.js'

// Silhouettes share a round head. Their limbs echo each move's peak.
export const emotes=[
  {name:'Shuffle',icon:'M7 13l9-3 8 3M16 10l-3 9-8 6M13 19l7 1 5 6M2 29h9m10 0h8'},
  {name:'Spin',icon:'M4 10l12 2 11-4M16 11v8l-1 10M16 19l7 4-5 1M6 18c-9 8 28 8 20 0m0 0 3 1'},
  {name:'Snow hop',icon:'M6 5l10 7 10-7M16 12v6l-7 2-3-4M16 18l7 2 3-4M9 28l2-3m10 3-2-3'},
  {name:'Bounce',icon:'M8 18l8-7 8 7M16 11v8M7 25l9-6 9 6M4 9v4m24-4v4M10 29h12'},
  {name:'Star',icon:'M5 5l11 7 11-7M16 12v6M7 28l9-10 9 10'},
  {name:'Wave',icon:'M8 19l8-8 7 2 2-8M16 11v8M11 28l5-9 5 9M29 4v5'}
]

export function open(ctx){
  const {root}=ctx
  const ring=root.ownerDocument.createElement('div')
  ring.className='emote-wheel'
  ring.setAttribute('role','group')
  ring.setAttribute('aria-label','Choose a dance')
  let current=0, pointer=null, done=false
  function highlight(index){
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
    view:focus,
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

// Zoom into the same walker inside the ring, then pull back at the last beat.
export function focus({camera,actors,player,room},width,height,elapsed=-1,reduced=false){
  const person=player<2, heightM=person?1.75:1.04
  const ring=Math.min(width*.96,height*.94,460)
  const beat=elapsed<0 || reduced ? 0 : smooth(elapsed/300)
  const pixels=(ring*.40+beat*Math.min(ring*.23,height*.15))/heightM
  const near=elapsed<0 || reduced ? 1 : smooth((3200-elapsed)/320)
  const m=near===1 ? camera : new Float32Array(16)
  const x=actors[player*4],z=actors[player*4+1]
  // A three-quarter view keeps the two shorter walkers beside the humans.
  const yaw=room || person ? 0 : player===2 ? -.62 : .62
  frameActivity(m,width,height,[x,heightM*.5,z],[width/pixels,height/pixels],{tilt:person?.46:.34,yaw})
  if(near<1) for(let i=0;i<16;i++) camera[i]+=(m[i]-camera[i])*near
}

export function dance(frame,index,elapsedMs,reducedMotion=false){
  const duration=reducedMotion?1100:3200
  if(!emotes[index] || elapsedMs>=duration) return false
  if(elapsedMs<=0) return true
  const {instances:m,scene,actors,player:id}=frame
  const start=scene[34]*16+id*96
  const [neck,shoulder,armY,hip,legY,legZ]=rigs[id]
  const size=id<2?1:.65
  const mix=smooth(Math.min(elapsedMs,duration-elapsedMs)/240)
  const beat=elapsedMs/800, pulse=Math.sin(tau*beat)
  const beatTime=beat%1
  const flight=Math.max(0,1-((beatTime-.5)/.38)**2)
  let turn=0, lift=0, lean=0, spread=0, swing=0, kick=0, tilt=0, wave=0
  if(reducedMotion){
    wave=1
    tilt=.1
  }else switch(index){
    case 0: // Alternating heel lifts and opposite arm swings.
      lean=.12*pulse
      kick=.6*pulse
      swing=-.62*pulse
      spread=.26
      break
    case 1:
      turn=tau*smooth((elapsedMs-240)/2720)
      spread=1.28+.22*pulse
      tilt=.12*pulse
      break
    case 2:
      lift=.29*flight
      spread=.22+1.5*flight
      kick=.52*flight*Math.cos(Math.PI*beat)
      break
    case 3:
      lift=.1*flight
      lean=.15*Math.sin(Math.PI*beat)
      spread=.82-.58*flight
      swing=.28*pulse
      tilt=-lean
      break
    case 4:
      spread=1.82+.12*pulse
      tilt=.14*Math.sin(Math.PI*beat)
      break
    case 5:
      wave=1+.16*Math.sin(tau*beat*1.5)
      tilt=.13+.05*pulse
      lean=-.07
      break
  }

  const yaw=actors[id*4+2]+turn, c=Math.cos(yaw), s=Math.sin(yaw)
  const x=actors[id*4], z=actors[id*4+1], height=size*lift*mix
  // Rotate about each anchor, carrying shoulders and neck with the torso.
  // Feet stay planted under the hips except on deliberate kicks and jumps.
  const roll=lean*mix, u=Math.cos(roll), v=Math.sin(roll)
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
    joint(right?3:2,side*shoulder,armY,0,roll+side*(spread+arc)*reach*mix,side*swing*mix)
    const step=Math.max(0,side*kick)*mix
    joint(right?5:4,side*hip,legY,legZ,0,(id===2 ? .45 : -1)*step)
    // Clear the back of the heel as the toe swings forward.
    if(id!==2) m[start+(right?5:4)*16+13]+=Math.min(.018,.18*step)
  }
  return true
}
