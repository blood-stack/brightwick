import {frameActivity} from './scene.js'

const beatMs=60000/124
const breakDuration=48*beatMs, balance=34*beatMs

// Silhouettes share a round head. Their limbs echo each move's peak.
export const emotes=[
  {name:'Shuffle',duration:8640,cue:6820,icon:'M7 13l9-3 8 3M16 10l-3 9-8 6M13 19l7 1 5 6M2 29h9m10 0h8'},
  {name:'Spin',duration:11520,cue:6280,icon:'M4 10l12 2 11-4M16 11v8l-1 10M16 19l7 4-5 1M6 18c-9 8 28 8 20 0m0 0 3 1'},
  {name:'Snow hop',duration:9600,cue:395,icon:'M6 5l10 7 10-7M16 12v6l-7 2-3-4M16 18l7 2 3-4M9 28l2-3m10 3-2-3'},
  {name:'Bounce',duration:9120,cue:7320,icon:'M8 18l8-7 8 7M16 11v8M7 25l9-6 9 6M4 9v4m24-4v4M10 29h12'},
  {name:'Star',duration:10800,cue:3870,icon:'M5 5l11 7 11-7M16 12v6M7 28l9-10 9 10'},
  {name:'Wave',duration:10080,cue:1400,icon:'M8 19l8-8 7 2 2-8M16 11v8M11 28l5-9 5 9M29 4v5'},
  {name:'Break',duration:breakDuration,cue:balance,icon:'M13 29l-1-11 7-6-2-10M19 12l11-3M12 18l-6-7M10 29h6'}
]

export function open(ctx){
  const {root}=ctx
  const ring=root.ownerDocument.createElement('div')
  ring.className='emote-wheel'
  ring.setAttribute('role','group')
  ring.setAttribute('aria-label','Choose a dance')
  const count=emotes.length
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
    const head=i===6?'cx="6" cy="21"':'cx="16" cy="5"'
    button.innerHTML=`<svg aria-hidden="true" viewBox="0 0 32 32"><circle ${head} r="4" fill="currentColor" stroke="none"/><path d="${icon}"/></svg>${name}`
    const angle=i*tau/count
    button.style.left=(50+36.5*Math.sin(angle))+'%'
    button.style.top=(50-36.5*Math.cos(angle))+'%'
    button.onfocus=button.onpointermove=()=>highlight(i)
    button.onclick=()=>choose(i)
    ring.append(button)
  })
  highlight(0)
  root.replaceChildren(ring)

  function sector(e){
    // Capture retargets pointerup to the ring. Prefer the actual button
    // under the finger at a rounded corner shared with the next sector.
    const hit=root.ownerDocument.elementFromPoint?.(e.clientX,e.clientY)?.closest('[data-emote]')
    if(hit && ring.contains(hit))return +hit.dataset.emote
    const {left,top,width}=ring.getBoundingClientRect()
    const x=(e.clientX-left)/width-.5, y=(e.clientY-top)/width-.5
    const radius=Math.hypot(x,y)
    if(radius<.2 || radius>.55) return -1
    return (Math.round(Math.atan2(x,-y)*count/tau)+count)%count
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
      frame.soloPreview=current===6
      focus(frame,width,height,-1,ctx.reducedMotion,current)
      dance(frame,current,emotes[current].cue+preview,current===6 && !!ctx.reducedMotion)
    },
    key({code}){
      const digit=/^Digit([1-9])$/.exec(code)
      if(digit && +digit[1]<=count) choose(+digit[1]-1)
      else if(code==='Enter') choose(current)
      else if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(code)){
        ring.children[(current+(['ArrowLeft','ArrowUp'].includes(code)?count-1:1))%count].focus()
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

// Leave a full kick of space inside the three rectangular shops and rooms.
// Move only the pose and camera, never the underlying walker or save.
function danceX(x,room){
  return room>=1 && room<=3 ? Math.max(-3.55,Math.min(3.55,x)) : x
}

// Ease in once and hold the same framing across every repeat.
export function focus({camera,actors,player,room,instances,scene},width,height,elapsed=-1,reduced=false,index){
  const person=player<2, heightM=person?1.75:1.04
  const ring=Math.min(width*.96,height*.94,460)
  const beat=elapsed<0 || reduced ? 0 : smooth(elapsed/300)
  const pixels=(ring*.40+beat*Math.min(ring*.23,height*.15))/heightM
  const x=index===6 && !reduced ? danceX(actors[player*4],room) : actors[player*4],z=actors[player*4+1]
  if(x!==actors[player*4])instances[(scene[26]+scene[27]-1)*16+12]=x
  // Look outward from the plaza. A straight shot puts the tree over the dancer.
  const yaw=room ? 0 : (x<0?-1:1)*(person?.37:.62)
  frameActivity(camera,width,height,[x,heightM*.5,z],[width/pixels,height/pixels],{tilt:person?.46:.34,yaw})
}

export function dance(frame,index,elapsedMs,reducedMotion=false,stride){
  if(!emotes[index]) return false
  if(index===6 && stride===undefined && !reducedMotion && elapsedMs>=0){
    breakdance(frame,elapsedMs)
    return true
  }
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

// Break. Time in seconds, translation in metres and angles in radians.
// [t, x, lift, z, yaw, pitch, roll, headZ, arm2Z, arm2X, arm3Z, arm3X,
//  leg4Z, leg4X, leg5Z, leg5X]. Lift is extra air above the solved floor.
// The yaw track is continuous through complete revolutions. Never wrap its keys.
export const breakKeys=[
  // Bow, gather, open and clap
  [0,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0],
  [.16,.03,0,.035, -.1,.26,-.04,-.12, 1.32,-1,-1.32,-1, .08,-.53,.04,-.24],
  [.37,.06,0,.07, -.24,.16,-.08,.05, -.12,.08,.14,-.12, .12,-.16,.01,.42],
  [.59,-.05,0,.1, -.47,.18,.1,-.1, -.92,.44,.95,.5, -.14,-.16,.2,-.86],
  [.82,-.14,0,.14, -.53,.15,.12,-.04, -.58,-.22,.55,-.26, -.08,.32,-.12,-.15],
  [1.13,-.19,0,.16, -.73,.22,.02,.1, 1.32,-1,-1.32,-1, .06,-.21,-.16,-.68],
  [1.36,-.24,0,.12, -1.05,.14,-.07,.02, .35,-.58,.02,.18, .24,-.77,.07,-.14],
  [1.65,-.29,.04,.07, -1.36,.1,.11,-.14, -1.19,.45,1.28,.72, -.19,-.06,.12,.6],
  [1.88,-.35,0,.01, -1.65,.13,.05,.06, -.85,.4,.84,.11, -.02,-.16,.18,-.8],
  [2.08,-.32,0,-.05, -1.76,.05,-.03,.1, .55,-.76,-.56,-.77, .13,-.55,.03,-.05],
  [2.28,-.27,0,-.09, -2.02,.1,.08,-.08, 1.32,-1,-1.32,-1, -.08,-.1,-.11,.31],
  // Turn away, skip out to the side
  [2.55,-.22,0,-.11, -2.53,.05,.11,-.11, .63,-1.15,-.13,-.71, -.09,-.05,.13,-.63],
  [2.81,-.15,.03,-.15, -2.85,.13,-.08,.04, -.25,-.48,.83,.34, .14,.62,.05,-.32],
  [3.05,-.1,0,-.18, -3.13,.03,-.11,.09, -.7,-1.13,1.05,.44, .18,-.74,.12,-.03],
  [3.3,-.07,0,-.21, -3.18,.09,.04,.06, -.46,-.72,.72,.21, -.04,-.09,-.21,.21],
  [3.54,-.11,0,-.24, -3.35,.1,.11,-.13, -.07,.54,.05,-.76, -.11,-.11,.21,-.81],
  [3.79,-.19,.055,-.22, -3.6,.17,-.12,.07, -.82,-.7,.63,.51, .16,.65,-.14,-.52],
  [4.02,-.23,0,-.19, -3.72,.09,-.13,.05, -.15,-1.04,.22,.5, -.1,-.69,.13,-.08],
  [4.21,-.19,0,-.16, -4.13,.13,.11,-.08, -.02,.46,-.24,-.83, -.1,-.12,.24,-.8],
  [4.43,-.09,0,-.14, -4.53,.29,.18,-.17, .43,-.68,.54,.68, -.17,-.29,.06,.55],
  [4.65,.02,.047,-.1, -4.71,.41,-.09,.17, .43,-1.24,.44,.95, .18,.61,.06,-.51],
  [4.83,.12,0,-.06, -4.84,.33,-.15,.16, -.22,.67,-.36,-1.1, .12,-.86,.16,-.32],
  [5.04,.22,0,-.02, -5.03,.22,.1,-.12, .18,-1.13,.33,.47, -.11,-.22,-.14,-.72],
  // Close crossing steps, heel switch, hinge
  [5.26,.28,0,.025, -5.54,.24,-.1,.07, .83,-.75,-.75,-.63, .27,-.71,.1,-.22],
  [5.5,.31,.062,.07, -5.91,.19,.15,-.16, .99,-.93,-.88,-1.02, .09,.39,-.23,-.86],
  [5.73,.29,0,.11, -6.16,.1,.12,-.08, .84,-.86,-.82,-.85, -.11,-.1,-.25,.44],
  [5.93,.23,0,.13, -6.09,.16,-.15,.07, .67,-1.08,-.71,-.86, .26,-.92,.14,-.17],
  [6.23,.11,.03,.09, -6.39,.26,.23,-.23, .88,-.81,-.86,-.67, -.28,.16,-.14,-.83],
  [6.48,.015,0,.06, -6.91,.1,-.08,.11, .5,-.76,-.52,-.67, .18,-.82,.07,-.1],
  [6.72,-.06,0,.04, -7.7,.22,.13,-.19, -.43,.04,.41,.83, -.12,-.21,.29,.69],
  [6.95,-.13,0,.02, -8.52,.34,-.13,.07, -.47,.56,.57,.33, .18,.61,.13,-.34],
  [7.16,-.2,.038,-.02, -8.06,.32,.12,-.08, .64,-1.45,-.41,-1.15, -.19,-.32,.24,-1.29],
  [7.37,-.26,0,-.07, -7.62,.25,-.18,.13, .44,-1.13,-.04,-.74, .09,-.94,.19,-.24],
  [7.58,-.24,0,-.1, -7.21,.23,.12,-.11, -.06,-.76,.79,.5, -.11,-.23,.25,-1.15],
  [7.82,-.16,.055,-.1, -6.76,.31,-.19,.13, -1.13,.56,.97,.49, .22,.41,.22,-.53],
  [8,-.07,0,-.08, -6.08,.39,-.05,-.09, -1.17,.05,1.18,.13, .22,-.88,.05,-.39],
  [8.27,.025,0,-.04, -5.41,.93,-.18,.11, -.55,.58,.08,-1.12, .33,.62,.18,-.93],
  [8.43,.08,0,.01, -5.6,.78,-.09,.18, -.51,.51,.23,-.37, .26,.37,.1,-.77],
  // Pivot hop, show a heel, run into the plant
  [8.67,.13,0,.035, -6.39,.13,.12,-.18, -.1,.24,.39,.13, -.13,-.13,-.24,-.8],
  [8.92,.08,.045,.07, -7.97,.04,-.1,.12, -.73,.35,1.05,-.61, .16,-1.12,.15,-.25],
  [9.12,.01,0,.12, -9.14,.08,.12,-.1, -1.08,-.59,1.18,.44, -.12,-.08,.23,.77],
  [9.36,-.07,0,.14, -10.56,.19,-.12,.16, -.41,-.6,.52,.34, .22,.61,.12,-.19],
  [9.6,-.15,0,.11, -11.91,-.21,-.19,.14, .28,-1.19,.27,.44, -.33,-.87,.2,.21],
  [9.8,-.18,.035,.07, -12.33,-.26,.17,-.15, .81,-.68,.97,.69, -.13,.26,.33,-1.05],
  [10,-.12,0,.02, -13.27,.22,.12,-.12, .07,-1.02,.49,.54, -.12,-.22,-.24,.51],
  [10.22,-.04,.045,-.04, -13.92,.31,-.09,.11, .24,-.7,.48,.75, .3,.96,.08,-.49],
  [10.42,.02,0,-.09, -13.47,.13,-.12,.12, -.51,.68,.09,-.91, .08,-.85,.13,-.13],
  [10.64,.1,0,-.12, -12.78,.08,.09,-.06, -.44,.68,.45,.69, -.09,-.09,-.18,.38],
  [10.87,.17,.048,-.1, -12.26,.15,.15,-.14, .35,-.44,.27,.65, -.23,-.19,.13,-1.14],
  [11.05,.21,0,-.04, -11.59,.08,-.13,.13, -.32,.63,.26,-.65, .05,-.79,.13,-.08],
  [11.25,.18,0,.01, -11.09,.25,.12,-.08, .16,-.84,.31,.61, -.13,-.24,.17,.71],
  [11.43,.1,.047,.06, -11.43,.43,-.15,.11, .18,-1.25,.74,.91, -.18,.74,.19,-.62],
  [11.63,.025,0,.09, -12.05,.56,.22,-.19, .32,-.84,1.09,.67, -.59,-.62,.64,-.54],
  [11.79,0,0,.08, -12.52,.94,.27,-.12, .06,-.98,.34,-1.18, -.86,-.81,.98,-.61],
  // Right hand down, sweep into a rear-supported V
  [11.92,-.02,0,.05, -12.83,1.379,.603,-.17, -.11,-1.236,.71,-.83, -.398,-.489,.87,-.59],
  [12.05,-.05,0,.02, -13.42,1.19,1.088,-.16, -.659,-1.129,1.13,.63, -.382,-.59,.82,.19],
  [12.18,-.08,0,-.01, -13.72,.29,1.19,-.23, -.89,-.27,1.36,.03, -.43,-.93,.85,-.5],
  [12.29,-.11,0,-.04, -13.25,-.62,.78,-.15, -.55,.55,.48,.44, -.79,-1.11,1.12,-1.22],
  [12.43,-.07,0,-.07, -12.57,-.96,0,.02, -.31,.83,.31,.83, -1.49,-.47,1.54,-.43],
  [12.56,-.01,0,-.1, -11.77,-.76,-.55,.16, -.88,.36,.31,.59, -1.04,-1.12,.67,-1.15],
  [12.7,.06,0,-.09, -10.78,-.17,-1.02,.18, -1.06,.07,.71,.14, -.87,-.86,.29,-.84],
  [12.84,.12,0,-.04, -9.51,1.12,-.425,.1, -.46,-1.04,.169,-1.086, -1.27,.22,.947,.159],
  // Two rising scissors, with brief releases and catches
  [12.98,.08,0,.03, -8.49,1.23,.68,-.16, -.48,-1.13,1.04,-.49, -.87,.31,1.16,.54],
  [13.12,.04,0,.08, -7.47,.49,1.84,-.15, -1.56,-.35,.91,.14, -.53,-.52,1.09,.12],
  [13.26,0,.105,.08, -6.59,.02,1.58,-.05, -1.24,.21,1.32,.26, -.29,-.87,1.07,-.42],
  [13.4,-.07,0,.04, -5.64,-.25,2.06,.06, -1.79,.24,.93,-.16, -.91,-.22,.91,-.08],
  [13.53,-.1,0,-.01, -4.77,.18,1.87,-.14, -1.56,-.12,.36,-.79, -.78,.04,1.21,.59],
  [13.68,-.08,0,-.07, -3.53,.84,1.31,-.12, -.96,-.74,.49,-.85, -.48,-.68,1.17,.14],
  [13.82,-.04,.052,-.1, -2.46,.22,1.35,-.14, -1.04,-.36,1.21,-.05, -.29,-1.1,1.03,-.53],
  [13.94,.03,.105,-.08, -1.72,-.46,1.39,-.09, -1.02,.21,1.55,.23, -.4,-1.19,1.12,-.24],
  [14.07,.09,0,-.03, -1.01,-.2,1.69,-.1, -1.42,.16,.55,-.12, -.68,-.64,1.13,.29],
  [14.21,.1,0,.03, -.39,.14,2.05,-.15, -1.78,-.11,.99,.33, -.79,-.39,1.23,.17],
  [14.35,.08,0,.07, .07,.04,2.19,-.12, -1.91,-.04,1.24,.18, -.94,-.18,1.07,.22],
  [14.46,.05,0,.09, .49,-.05,2.16,-.13, -1.9,.06,1.17,.27, -.84,-.12,.91,.39],
  [14.6,0,0,.08, 1.52,.22,1.93,-.15, -1.64,-.16,.8,.27, -.53,-.74,1.16,-.29],
  [14.74,-.08,0,.04, 2.62,.74,1.41,-.12, -1.06,-.64,.52,-.94, -.61,-.52,1.06,.38],
  [14.87,-.11,0,-.02, 3.81,1.131,1.039,-.23, -.68,-1.013,.15,-1.06, -.378,-.467,1.13,.29],
  // Shoe catch, repeat low, windmill on the back
  [15.02,-.07,0,-.06, 5.08,.29,.91,-.18, -.6,-.34,.94,.05, -.42,-.28,1.33,-.48],
  [15.21,.01,0,-.08, 6.26,-.76,.33,-.12, -.44,.68,.85,.46, -1.13,-.91,.73,-1.24],
  [15.38,.09,0,-.01, 7.62,.18,1.19,-.09, -.91,-.21,.39,-.93, -.33,-.58,1.11,-.29],
  [15.54,.07,0,.04, 8.95,.34,1.65,-.14, -1.39,-.26,.14,-.74, -.55,-.61,1.25,.33],
  [15.69,.02,0,.08, 10.51,-.16,1.86,-.09, -1.56,.1,.92,-.47, -.95,-.12,1.09,.47],
  [15.83,-.06,0,.06, 11.76,-.39,1.29,-.19, -.95,.27,1.06,-.09, -.43,-.98,1.27,-.21],
  [16,-.1,0,-.02, 12.57,-.98,.31,-.15, -.21,.85,.31,.81, -.49,-1.33,1.19,-.47],
  [16.2,-.05,0,-.09, 14.16,-.65,-.78,.21, -.92,-.01,.44,.55, -.98,-.97,.56,-.93],
  [16.38,.04,0,-.09, 15.77,-1.26,-.74,.14, -.81,-.06,.69,.22, -1.17,-.42,.49,-1.21],
  [16.57,.11,0,-.02, 17.31,-1.69,-.22,.09, -.63,-.42,.48,-.71, -.55,-.92,.87,-.64],
  [16.74,.08,0,.06, 18.55,-1.83,.72,-.11, -.38,.3,.71,-.15, -.74,-.77,.46,-1.01],
  [16.87,.02,0,.08, 19.44,-1.59,1.33,-.08, -.47,.93,.93,.13, -.42,-.69,1.21,-.43],
  [17.03,-.05,0,.08, 20.63,-1.83,.81,-.15, -.53,1.18,.81,.04, -.64,-.78,1.16,-.17],
  [17.23,-.1,0,0, 22.25,-1.8,-.21,.16, -.93,.08,.62,1.02, -1.12,-.54,.43,-1.13],
  [17.41,-.06,0,-.07, 23.7,-1.45,-.94,.19, -1.08,.24,.61,.96, -.89,-.69,.61,-.92],
  [17.6,.04,0,-.08, 25.08,-1.03,-.35,.1, -.64,.86,.31,.81, -.79,-1.27,1.04,-.24],
  // Crab kick, threads under the hips, unwind to the loop seam
  [17.8,.11,0,-.02, 26.4,-.706,.468,-.11, -.164,.55,.68,.52, -.448,-.547,.56,-1.4],
  [17.99,.08,0,.04, 27.65,.651,.957,-.08, -.441,-.619,.46,-.92, -.014,-.348,1.05,.44],
  [18.16,-.01,0,.09, 28.87,1.397,.273,-.09, -.163,-1.161,.35,-1.13, -.822,-.345,.31,.32],
  [18.34,-.09,0,.06, 29.98,1.395,-.256,.1, -.26,-1.28,.064,-1.153, -.31,.33,.81,-.344],
  [18.52,-.1,0,-.04, 31.35,1.187,.419,-.12, -.05,-1.077,.32,-.93, -.537,.021,.24,-.97],
  [18.72,-.02,0,-.08, 32.52,.419,1.088,-.24, -.771,-.414,1.08,.47, -.249,-.394,1.24,-.67],
  [18.9,.06,0,-.08, 33.69,.998,.843,-.13, -.452,-.881,.35,-.78, -.307,-1.355,.87,.37],
  [19.07,.1,0,-.01, 34.86,1.286,.347,-.09, -.16,-1.159,.42,-1.16, -.88,-.14,.315,-.875],
  [19.25,.08,0,.07, 36.09,.945,-.791,.17, -.83,-.55,.255,-.811, -.93,.22,-.125,-.514],
  [19.41,.02,0,.08, 36.97,-.48,-.74,.11, -1.27,.43,.46,.54, -1.15,-.96,.46,-.82],
  [19.57,-.04,0,.04, 37.42,-.23,-.24,.14, -.52,-.8,.52,-.83, -.94,-.79,.93,-.66],
  [19.76,-.06,.038,.01, 37.83,.09,.16,-.15, -1.19,.22,1.4,.28, -.37,.18,.23,-.6],
  [19.9,-.02,0,0, 37.74,.08,.05,-.02, -.47,.11,.36,-.13, -.05,-.08,.12,-.14],
  [20,0,0,0, 37.69911184307752,0,0,0, 0,0,0,0, 0,0,0,0],
]

// A shape-preserving cubic keeps the fast passes moving and the holds still.
// Sample by absolute time so seeking and dropped frames do not change the pose.
function makeTrack(keys){
  const slopes=keys.map((k,i)=>k.map((v,j)=>{
    if(!i || i===keys.length-1) return 0
    const a=keys[i-1], b=keys[i+1], h=k[0]-a[0], g=b[0]-k[0]
    const u=(v-a[j])/h, w=(b[j]-v)/g
    return u*w>0 ? 3*(h+g)/((h+2*g)/u+(2*h+g)/w) : 0
  }))
  const sample=new Float64Array(keys[0].length+1)
  return t=>{
    let lo=0,hi=keys.length-1
    while(hi-lo>1){
      const mid=(lo+hi)>>1
      if(keys[mid][0]<=t) lo=mid
      else hi=mid
    }
    const a=keys[lo], b=keys[hi], h=b[0]-a[0]
    const f=Math.min(1,Math.max(0,(t-a[0])/h)), g=1-f, q=f*f*(1+2*g)
    for(let j=0;j<a.length;j++)sample[j]=a[j]+(b[j]-a[j])*q+h*f*g*(g*slopes[lo][j]-f*slopes[hi][j])
    sample[a.length]=0
    return sample
  }
}
const mainTrack=makeTrack(breakKeys)

// Pet accents [s, X pitch, Z roll, first arm Z, second arm Z, alternating feet X].
// Their weight stays low through the aerials. Spin about the belly or the seat.
const bellyTrack=makeTrack([
  [11.6,.09,.03,-.5,.5,0],[11.95,.43,.28,-.1,1,.5],[12.43,.18,0,-1,1,-.2],
  [12.83,.53,-.29,-.9,.12,-.74],[13.23,.34,.3,-.2,1,.71],[13.65,.5,-.18,-.8,.2,-.47],
  [14.03,.29,.19,-.1,1,.5],[14.35,-.19,.08,-1.48,1.48,0],[14.66,.39,-.28,-.92,.14,-.65],
  [15,.55,.22,-.21,.93,.69],[15.42,.34,-.17,-.88,.21,-.42],[15.8,.5,.24,-.13,1,.54],
  [16.15,.62,-.08,-.96,.94,-.5],[16.56,.56,-.35,-.76,.03,-.78],[16.91,.45,.33,-.04,.89,.81],
  [17.25,.59,-.29,-1,.05,-.64],[17.6,.34,.2,-.24,.94,.53],[17.95,.57,-.21,-.84,.15,-.65],
  [18.33,.51,.26,-.11,1,.68],[18.69,.34,-.28,-1,.12,-.56],[19.05,.56,.23,-.08,1,.65],
  [19.4,.05,-.15,-1.41,1.42,-.25],[19.75,-.12,0,-.56,.43,0]
])
const plushTrack=makeTrack([
  [11.6,.16,0,-.42,.05,0],[11.95,.29,.37,-.18,.41,-.3],[12.43,-.51,0,-1.07,.22,0],
  [12.8,-.7,-.39,-1.55,-.62,.57],[13.16,-.66,.46,-.2,.43,-.61],
  [13.52,-.52,-.24,-1.4,-.29,.44],[13.9,-.61,.41,-.22,.26,-.52],
  [14.25,-.26,.69,.03,.54,-.55],[14.48,-.23,.69,.03,.54,-.55],[14.88,-.68,-.31,-1.18,-.66,.53],
  [15.26,-.57,.12,-1.38,.27,-.23],[15.68,-.68,.56,-.22,.01,-.56],[16.08,-.4,-.34,-1.38,-.86,.61],
  [16.43,-.87,.29,-.86,.1,-.47],[16.82,-1.21,.11,-.63,-.11,-.13],[17.24,-.9,-.41,-1.23,-.61,.49],
  [17.64,-.46,.31,-.62,.31,-.48],[18,-.49,-.28,-1.34,-.79,.57],[18.34,-.41,.37,-.31,.4,-.57],
  [18.75,-.63,-.4,-1.46,-.71,.61],[19.13,-.49,.39,-.24,.12,-.6],[19.4,-.34,-.26,-1.44,-.4,.41],
  [19.73,-.08,0,-.46,.21,0]
])


// For the longer catches, turn around the supporting hand. Track a point on
// the long sleeve's fingertips, in actor space, before applying scene yaw.
// Feather the lock during transfers. Foot shuffles remain free to travel.
const catches=[
  // in, hold from, hold to, out, target X, target Z
  [12.88,13.04,13.16,13.27,-.32,.01],
  [13.91,14.13,14.62,14.83,-.11,.09],
  [15.34,15.56,15.74,15.91,.16,-.12],
  [16.69,16.84,17.04,17.16,0,-.05]
]
const pawCatches=[[13.90,14.13,14.62,14.82,-.06,.04],[15.47,15.6,15.72,15.88,.07,-.08]]
function plantHand(id,t,p){
  const paw=id===3
  for(const [a,b,c,d,x,z] of paw?pawCatches:catches){
    if(t<=a || t>=d) continue
    const w=smooth((t-a)/(b-a))*smooth((d-t)/(d-c))
    const L=rotation(0,p[8],p[9]), R=rotation(p[4],p[6],p[5],bodyRotation)
    const [,width,h,,v]=rigs[id]
    const tip=i=>paw ? -.121*L[i]-.129*L[i+3] : -.14*L[i]-.524*L[i+3]+.054*L[i+6]
    const u=tip(0)-width, y=tip(1)+h-v, q=tip(2)
    p[1]+=w*(x-p[1]-R[0]*u-R[3]*y-R[6]*q)
    p[3]+=w*(z-p[3]-R[2]*u-R[5]*y-R[8]*q)
  }
  return p
}

function castPose(id,t,skirt=0){
  const p=mainTrack(t)
  if(id===0) return plantHand(id,t,p)
  const floor=smooth((t-11.47)/.55)*smooth((19.86-t)/.55)
  const show=smooth(t/.19)*smooth((20-t)/.2)
  const sway=Math.sin((t-.1)*tau*122.5/60)
  if(id===1){
    // Helen's +X forearm is sculpted pointing up. Frame the face on the
    // cross-steps, then point out over the free hip on the one-hand split.
    const cross=smooth((t-4.91)/.39)*smooth((6.87-t)/.42)
    p[10]=.31*p[10]+show*(.17+.24*sway)+cross*.47
    p[11]=.32*p[11]-.29*cross
    p[7]+=.17*cross*sway
    p[1]-=.08*cross*sway
    p[8]-=.49*cross
    p[13]-=.24*cross*Math.max(0,sway)
    p[15]+=.21*cross*Math.min(0,sway)
    // Keep the long arm downhill on the first return sweep.
    const shift=smooth((t-12.43)/.25)*smooth((12.96-t)/.25)
    p[6]+=1.72*shift
    p[8]+=(-.46-p[8])*shift
    p[12]+=.86*shift
    p[13]-=.31*shift
    p[14]+=.37*shift
    p[10]+=.46*floor
    // Helen takes the travelling break with a complete extra pivot.
    p[4]+=tau*smooth((t-5.14)/1.37)
    p[2]+=.042*cross*Math.max(0,-sway)**2
    // A rigid long skirt cannot follow a straddle. Sweep both feet with
    // the hem, using the whole body for the supported side balance.
    if(skirt){
      for(let j=12;j<=15;j++)p[j]*=1-skirt
      const flare=smooth((t-12.16)/.23)*smooth((12.77-t)/.24)
      p[6]+=(1.47-p[6])*flare*skirt
      p[8]+=(-1.18-p[8])*flare*skirt
      p[9]+=(-.52-p[9])*flare*skirt
    }
    return plantHand(id,t,p)
  }
  const seal=id===2
  p[1]*=seal?.76:.59
  p[3]*=.6
  p[2]=p[2]*(seal?.6:.88)*(1-floor)
  p[5]*=seal?.44:.65
  p[6]*=.93
  p[7]+=(seal?.13:-.16)*show*sway
  p[8]*=.79
  p[10]*=seal?.84:.31
  if(seal){
    // Flukes trail behind the -Z hip. Pitch lifts them and yaw fans them.
    p[12]=p[14]=0
    p[13]=.38*show*(1+sway)
    p[15]=.38*show*(1-sway)
    p[6]+=.17*sway*show
  }else{
    p[10]+=.32*show*sway
    p[2]+=.073*show*(1-floor)*Math.max(0,sway)**2
  }
  if(floor){
    const [,pitch,roll,a,b,k]=(seal?bellyTrack:plushTrack)(t)
    const to=(j,v)=>{p[j]+=(v-p[j])*floor}
    to(5,pitch);to(6,roll);to(7,-.43*roll)
    to(8,a);to(10,b);to(9,seal?-.26:-.47);to(11,seal?.23:-.12)
    to(12,seal?0:-.81-.34*k);to(14,seal?0:.81-.34*k)
    to(13,seal?.67+k:-1.16+k);to(15,seal?.67-k:-1.16-k)
    // Widen the seal's tail with local Y, impossible using Z alone.
    if(seal) p[16]=floor*(.35+.27*Math.cos(2*tau*(t-14.35)))
  }
  return seal?p:plantHand(id,t,p)
}

// Column-major 3 by 3, with the same signs and order as joint().
const bodyRotation=new Float64Array(9), limbRotation=new Float64Array(9)
function rotation(y,z,x,out=limbRotation){
  const c=Math.cos(y),s=Math.sin(y),a=Math.cos(z),b=Math.sin(z),d=Math.cos(x),e=Math.sin(x)
  out[0]=c*a; out[1]=b; out[2]=-s*a
  out[3]=s*e-c*b*d; out[4]=a*d; out[5]=c*e+s*b*d
  out[6]=s*d+c*b*e; out[7]=-a*e; out[8]=c*d-s*b*e
  return out
}
const anchors=rigs.map(([n,w,h,u,v,z])=>[
  [0,v,0],[0,n,0],[-w,h,0],[w,h,0],[-u,v,z],[u,v,z]
])

// Wasm rewrites the same memory on outfit changes. Read before posing, since
// the renderer refreshes the GPU buffers only after the first dressed frame.
const meshes=new WeakMap()
function dressedParts({vertices,indices,scene,wardrobe,revision},id){
  const buffer=vertices.buffer
  let cached=meshes.get(buffer)
  if(!cached || cached.wardrobe!==wardrobe || cached.revision!==revision){
    const xyz=new Float32Array(buffer,vertices.byteOffset,vertices.byteLength/4)
    cached={wardrobe,revision,xyz,parts:[],skirt:0,floor:floorMap(xyz,indices,scene)}
    meshes.set(buffer,cached)
  }
  if(!cached.parts[id]){
    const {xyz}=cached
    cached.parts[id]=anchors[id].map((_,j)=>{
      const row=32+24*id+4*j, first=scene[row]
      const points=new Set(indices.subarray(first,first+scene[row+1]))
      const part=new Float32Array(points.size*3)
      let i=0
      for(const v of points){
        part[i++]=xyz[9*v]
        part[i++]=xyz[9*v+1]
        part[i++]=xyz[9*v+2]
      }
      if(id===1 && j===0){
        let hem=Infinity
        for(let k=1;k<part.length;k+=3)hem=Math.min(hem,part[k])
        cached.skirt=.94*smooth((.50-hem)/.12)
      }
      return part
    })
  }
  return cached
}

// Group zero is world-space scenery. Bound each low, upward-facing floor
// triangle by its crown, including laid paths, rugs and doorway trim.
// Use all four corners of each covered cell so bilinear samples never dip
// through a surface and contact eases across edges instead of snapping.
function floorMap(v,indices,scene){
  const grid=new Float32Array(512*512)
  for(let i=scene[0],end=i+scene[1];i<end;i+=3){
    const a=9*indices[i],b=9*indices[i+1],c=9*indices[i+2]
    const top=Math.max(v[a+1],v[b+1],v[c+1])
    if(top<=0 || top>.055 || top-Math.min(v[a+1],v[b+1],v[c+1])>.015)continue
    if((v[b+2]-v[a+2])*(v[c]-v[a])<=(v[b]-v[a])*(v[c+2]-v[a+2]))continue
    const x0=256+Math.floor(8*Math.min(v[a],v[b],v[c]))
    const x1=256+Math.ceil(8*Math.max(v[a],v[b],v[c]))
    const z0=256+Math.floor(8*Math.min(v[a+2],v[b+2],v[c+2]))
    const z1=256+Math.ceil(8*Math.max(v[a+2],v[b+2],v[c+2]))
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const k=z*512+x
      grid[k]=Math.max(grid[k],top)
    }
  }
  return grid
}

function elevation(grid,x,z){
  x=x*8+256
  z=z*8+256
  const i=Math.floor(x),j=Math.floor(z),k=j*512+i
  const u=x-i,w=z-j
  return (1-w)*((1-u)*grid[k]+u*grid[k+1])+w*((1-u)*grid[k+512]+u*grid[k+513])
}

// Standalone clips without a Wasm frame may register six packed XYZ arrays.
const geometry=new Array(4)
export function setBreakdanceGeometry(id,parts){
  if(!Number.isInteger(id) || !rigs[id]) throw new RangeError('Invalid character')
  if(parts===null){geometry[id]=null;return}
  if(!Array.isArray(parts) || parts.length!==6) throw new TypeError('Expected six parts')
  geometry[id]=Array.from(parts,v=>{
    if(!v || !v.length || v.length%3) throw new TypeError('Expected packed xyz')
    const xyz=new Float32Array(v)
    if(!xyz.every(Number.isFinite)) throw new RangeError('Non-finite position')
    return xyz
  })
}

// Fallback support shapes for the supplied walking outfits. Centre and radii,
// then optional kind (1 = elliptical cylinder, 2 = box), pitch and yaw.
// Estimated portraits, hair and hat must be checked against the built meshes.
function supportShapes(id){
  const [n,w,h,u,v]=rigs[id], parts=anchors[id].map(()=>[])
  if(id<2){
    parts[0].push([0,v+.24,0,.236,.283,.187],[0,v+.048,0,.216,.028,.171,1])
    parts[1].push([0,n+.294,0,.344,.353,.342],[0,n+.4,-.037,.354,.285,.349])
    if(id===1) parts[1].push([0,n+.12,-.191,.34,.39,.206])
  }else if(id===2){
    parts[0].push([0,.193,0,.215,.193,.189],[0,.085,-.173,.123,.08,.132],
      [0,.273,0,.26,.122,.227],[0,.176,0,.26,.0095,.222,1])
    parts[1].push([0,.61,.031,.254,.248,.261],[0,.53,.299,.02,.015,.014],
      [0,.754,0,.331,.064,.324],[0,.82,0,.227,.105,.227,1])
  }else{
    parts[0].push([0,.336,0,.21,.16,.195],[0,.235,0,.197,.015,.174,1],
      [0,.214,-.155,.054,.051,.051])
    parts[1].push([0,.639,0,.25,.223,.208],[0,.58,.192,.135,.092,.088],
      [0,.616,.262,.051,.04,.024])
  }
  for(const s of [-1,1]){
    const arm=parts[s<0?2:3],leg=parts[s<0?4:5], x=w*s, l=u*s
    if(id<2){
      const wave=id===1 && s>0
      arm.push([x,h,0,.074,.072,.079],[x+s*.076,h-.182,0,.073,.073,.077],
        [x+(wave?.196:s*.14),h+(wave?.086:-.469),wave?.13:.052,.065,.069,.055],
        [x+(wave?.221:s*.149),h+(wave?.142:-.524),wave?.132:.054,.056,.04,.025])
      leg.push([l,v-.024,0,.104,.097,.125],[l,(v+.18)/2,0,.104,(v-.15)/2,.122,1])
    }else if(id===2){
      arm.push([s*.235,.3,0,.092,.122,.074],[s*.307,.193,0,.073,.073,.059])
      leg.push([s*.097,.108,-.353,.0675,.0575,.149,0,.36,-s*.59])
    }else{
      parts[1].push([s*.178,.782,-.027,.092,.093,.064])
      arm.push([s*.162,.402,0,.072,.07,.074],[s*.301,.402+s*.151,0,.066,.072,.069])
      leg.push([l,.21,0,.081,.056,.079,1])
    }
    if(id!==2){
      const sy=id===3?.76:1,sz=id===3?.81:1
      leg.push([l,.009*sy,.054*sz,.0885,.009*sy,.156*sz,1],
        [l,.033*sy,.054*sz,.089,.016*sy,.156*sz,1],
        [l,.072*sy,.085*sz,.087,.06*sy,.125*sz],
        [l,.122*sy,0,.084,.108*sy,.096*sz,1],[l,.13*sy,.154*sz,.072,.055*sy,.051*sz])
    }
  }
  return parts
}
const envelopes=rigs.map((_,id)=>supportShapes(id))
function lowest(m,k,id,j,mesh){
  const a=m[k+1], b=m[k+5], c=m[k+9], d=m[k+13]
  const xyz=(mesh ? mesh.parts[id] : geometry[id])?.[j]
  let y=Infinity
  if(xyz){
    for(let i=0;i<xyz.length;i+=3){
      const x=xyz[i],h=xyz[i+1],z=xyz[i+2]
      let low=a*x+b*h+c*z
      if(low>y+.055)continue
      if(mesh)low-=elevation(mesh.floor,m[k]*x+m[k+4]*h+m[k+8]*z+m[k+12],
        m[k+2]*x+m[k+6]*h+m[k+10]*z+m[k+14])
      y=Math.min(y,low)
    }
  }else for(const [x,h,z,w,r,l,kind,rx,ry] of envelopes[id][j]){
    let u=a,v=b,q=c
    if(rx){
      const R=rotation(ry,0,rx)
      u=a*R[0]+b*R[1]+c*R[2]
      v=a*R[3]+b*R[4]+c*R[5]
      q=a*R[6]+b*R[7]+c*R[8]
    }
    u*=w;v*=r;q*=l
    const radius=kind===1?Math.hypot(u,q)+Math.abs(v):kind===2?Math.abs(u)+Math.abs(v)+Math.abs(q):Math.hypot(u,v,q)
    y=Math.min(y,a*x+b*h+c*z-radius)
  }
  return d+y
}

// Translation follows the actor's
// original heading, so spinning in place never rotates the whole travel path.
export function breakdance(frame,elapsedMs,loop=true){
  const {instances:m,scene,actors,player:id}=frame
  const mesh=frame.vertices && dressedParts(frame,id)
  // Land the original hand balance on the snare, then finish on the downbeat.
  const ms=Math.max(0,loop?elapsedMs%breakDuration:Math.min(elapsedMs,breakDuration))
  const t=ms<=balance?14.35*ms/balance:14.35+5.65*(ms-balance)/(breakDuration-balance)
  const p=castPose(id,t,mesh?.skirt), [,x,lift,z,yaw,pitch,roll,head]=p
  const start=scene[34]*16+id*96, base=4*id, facing=actors[base+2]
  const c=Math.cos(facing),s=Math.sin(facing), v=rigs[id][4]
  const X=danceX(actors[base],frame.room)+c*x+s*z, Z=actors[base+1]-s*x+c*z
  const R=rotation(yaw+facing,roll,pitch,bodyRotation)
  let low=Infinity, contact=-1
  for(let j=0;j<6;j++){
    const k=start+16*j, [a,b,d]=anchors[id][j], i=4+2*j
    const L=j<2?rotation(0,j?head:0,0):rotation(j>=4?(j===4?1:-1)*(p[16]||0):0,p[i],p[i+1])
    for(let col=0;col<3;col++){
      const o=k+4*col,r=3*col
      for(let row=0;row<3;row++) m[o+row]=R[row]*L[r]+R[row+3]*L[r+1]+R[row+6]*L[r+2]
      m[o+3]=0
    }
    m[k+12]=X+R[0]*a+R[3]*(b-v)+R[6]*d-m[k]*a-m[k+4]*b-m[k+8]*d
    m[k+13]=v+R[1]*a+R[4]*(b-v)+R[7]*d-m[k+1]*a-m[k+5]*b-m[k+9]*d
    m[k+14]=Z+R[2]*a+R[5]*(b-v)+R[8]*d-m[k+2]*a-m[k+6]*b-m[k+10]*d
    m[k+15]=1
    const y=lowest(m,k,id,j,mesh)
    if(y<low){low=y;contact=j}
  }
  // Common correction preserves every pivot, including the flukes' rear offset.
  const dy=.002+lift-low
  for(let k=start+13;k<start+96;k+=16) m[k]+=dy
  return {rootY:v+dy,rawMin:low,contact,measured:!!mesh || !!geometry[id]}
}

// Optional ensemble call for a scene that already stages all four dancers.
// Keep frame.player as the camera lead. The regular dance() call stays isolated.
export function breakdanceFamily(frame,elapsedMs,reducedMotion=false,loop=true){
  const ms=Math.max(0,loop?elapsedMs:Math.min(breakDuration,elapsedMs))
  for(let player=0;player<rigs.length;player++){
    const member={...frame,player}
    if(reducedMotion) dance(member,6,ms,true)
    else breakdance(member,ms,loop)
  }
}
