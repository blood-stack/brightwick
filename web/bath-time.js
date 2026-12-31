import {frameActivity,joint,modelAt} from './scene.js'

export const enabled=true
const duration=22000
const beats=[
  [3000,'Kevin runs the tap. Helen adds foam. In climb Filippe and Harry!'],
  [8000,'A sea of bubbles'],
  [10000,'Filippe gives Harry a bubble crown'],
  [13000,'Harry Pawter laughs!'],
  [16000,'Kevin wraps them in warm towels'],
  [21000,'Helen turns on the dryer'],
  [Infinity,'All fluffy!']
]

export function restore(raw){
  return { ...(raw?.version===1?raw:{}),version:1,done:raw?.version===1 && raw.done===true }
}

export function apply(state,{kind,elapsed,leader}){
  if(state.version!==1 || state.done || kind!=='finish' || !Number.isFinite(elapsed)
    || elapsed<duration || ![0,1,2,3].includes(leader))return false
  state.done=true
  return true
}

export function nearby(x,z){
  return Math.abs(x)<=1.95 && z>=0 && z<=1.95?'bath':null
}

export function draw(){}

// Timed poses are absolute so a late join sees the same crown and towel handoff.
function stage(frame,ms,{leader,reducedMotion},props){
  const step=(start,length)=>{
    if(reducedMotion)return Number(ms>=start)
    const t=Math.min(1,Math.max(0,(ms-start)/length))
    return t*t*(3-2*t)
  }
  const wave=reducedMotion?0:Math.sin(ms*.006)
  const laugh=ms>=10000 && ms<13000
  const dry=ms>=16000 && ms<21000
  const fluff=step(20500,500)
  const reach=step(8000,800)-step(9700,600)
  const wrap=step(14100,700)-step(15300,700)
  const approach=step(13000,1500)
  const tap=step(0,450)-step(2100,600)
  const pour=step(750,500)-step(2300,600)
  const blow=step(15500,500)-step(21000,600)
  frame.staged=true
  frame.smiling=laugh || ms>=21000
  frame.actors=frame.actors.slice()
  frame.instances=frame.instances.slice()
  frame.parts=[]
  const add=(kind,...args)=>frame.parts.push(modelAt(props[kind],...args))
  const {actors,instances,scene}=frame
  for(let id=0;id<4;id++){
    const plush=id>=2,side=id%2?1:-1
    const enter=step(1420+(id-2)*260,980),leave=step(13000+(id-2)*320,1150)
    const inside=plush?enter-leave:0
    const hop=reducedMotion?0:Math.sin(Math.PI*inside)*.68
    const bounce=laugh && id===3 && !reducedMotion ? .14*Math.abs(Math.sin(ms*.012)):0
    const ripple=dry && !reducedMotion ? .06*Math.sin(ms*.049+id):0
    const x=plush?side*(.53-.07*inside)+(id===2 ? .23*reach:0):
      side*(2.32-.82*approach-.36*wrap-.26*blow)
    const y=plush ? .04+.52*inside+hop+bounce+.025*inside*wave:0
    const z=plush?1.12-1.75*inside:-.41+1.42*approach
    actors.set([x,z,0,0],id*4)
    const shadow=(scene[26]+scene[27]-4+id)*16
    instances[shadow+12]=x
    instances[shadow+14]=z
    const hello=id===leader?step(0,240)-step(520,300):0
    for(let j=0;j<6;j++){
      const arm=j===2||j===3,sign=j===2?-1:1
      const px=arm?sign*[.19,.17,.18,.18][id]:0
      const py=j===1?[1.11,1.06,.44,.44][id]:arm?[1,.94,.38,.38][id]:0
      let roll=0
      if(arm){
        roll=sign*(fluff*.66+(sign===side?hello*1.65:0))
        if(id===0 && j===3)roll+=1.68*tap+1.03*wrap
        if(id===1 && j===2)roll-=1.14*pour+1.71*blow
        if(id===2 && j===3)roll+=1.63*reach
        if(plush)roll+=sign*(hop+.27*wave*inside+ripple)
      }
      if(j===1 && plush)roll=ripple+side*.12*fluff+(id===2?-.22*reach:bounce)
      const k=scene[34]*16+id*96+j*16
      joint(instances,k,px,py,0,x+px,y+py,z,j===1?-.31-bounce:0,roll,0)
      if(plush && j===1){
        // Expand the cheeks about the neck as the air passes through the fur.
        for(let i=0;i<3;i++)instances[k+i]*=1+.13*fluff+ripple
      }
    }
    if(plush && ms>=14300 && ms<21000){
      const pass=step(id===2?14300:14900,520)
      if(pass)add(2,x-(1-pass)*.8,y+.23,z,pass)
    }
    if(id===3 && ms>=8000 && ms<13000){
      const toss=step(8000,1700)
      add(1,-.16+.62*toss,y+.5+.37*toss+.25*Math.sin(Math.PI*toss),z-.14*toss,.78)
    }
  }
  if(tap){
    const stream=modelAt(props[4],-1.3,.91,-.65,.34,0,Math.PI/2)
    stream.matrix[4]=-.65
    frame.parts.push(stream)
  }
  if(pour)add(1,1.7,.95-.2*pour,-.4,.8)
  for(let i=0;i<7;i++){
    const size=step(900+i*220,580)
    if(size)add(0,1.2-i*.4,.79+.024*wave,-.61+.43*Math.sin(i*.524),size*.93)
  }
  if(dry){
    const target=-.53+1.06*step(18200,600)
    const angle=Math.atan2(.54,.71-target)
    add(3,.71,1.29,1.09,.76,0,angle)
    const length=Math.hypot(.71-target,.54)-.28
    const air=modelAt(props[4],target+length*.5*Math.cos(angle),.75+length*.5*Math.sin(angle),1.09,1,0,angle)
    air.matrix[0]*=length
    air.matrix[1]*=length
    frame.parts.push(air)
  }
}

export function open(ctx){
  const {root,model}=ctx
  root.innerHTML=`
    <strong role="status" style="position:absolute;bottom:24px;left:50%;translate:-50% 0;width:max-content;max-width:88%;text-align:center;background:#fff3d9;color:#593625;padding:8px 14px;border-radius:20px"></strong>
    <button aria-keyshortcuts="R" style="display:none;position:absolute;bottom:20px;right:52%;padding:0 16px">Replay</button>
    <button aria-keyshortcuts="F" style="display:none;position:absolute;bottom:20px;left:52%;padding:0 16px">Done</button>`
  const [caption,replay,done]=root.children
  replay.onclick=ctx.replay
  done.onclick=ctx.close
  let finished=false,alone=false,props
  return {
    tableau:8,
    frame(){
      if(!finished && ctx.elapsed()>=duration){
        finished=true
        ctx.send('finish')
        done.style.display='grid'
        caption.style.bottom='78px'
        caption.textContent='One of you tap Done to allow replay.'
      }
      if(finished){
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
      props??=[0,1,2,3,4].map(kind=>model('bath',kind))
      const close=ms>=8000 && ms<13000
      frameActivity(frame.camera,w,h,[0,.95,ms<13000?-.52:.81],[close?3.6:6,close?2.62:3.75],
        {tilt:.42,top:66,bottom:86})
      stage(frame,ms,ctx,props)
      if(!finished){
        const line=beats.find(([end])=>ms<end)[1]
        if(caption.textContent!==line)caption.textContent=line
      }
    }
  }
}
