import {frameActivity,joint,modelAt} from './scene.js'

export const enabled=true
const duration=22000
// Neck height and limb pivots in the bath wardrobe, in walker order.
const rigs=[
  {neck:1.11,shoulder:[.19,1],hip:[0,0]},
  {neck:1.06,shoulder:[.17,.94],hip:[0,0]},
  {neck:.44,shoulder:[.18,.38],hip:[.055,.055]},
  {neck:.44,shoulder:[.18,.38],hip:[.097,.245]}
]
const beats=[
  [3000,'Kevin runs the tap. Helen adds foam. Filippe and Harry climb in!'],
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

function ease(t){
  t=Math.min(1,Math.max(0,t))
  return t*t*(3-2*t)
}

// Timed poses are absolute so a late join sees the same crown and towel handoff.
function stage(frame,ms,{leader,reducedMotion},props){
  const step=(start,length)=>reducedMotion?Number(ms>=start):ease((ms-start)/length)
  const wave=reducedMotion?0:Math.sin(ms*.0036)
  const laugh=ms>=10000 && ms<13000
  const dry=ms>=16000 && ms<21000
  const joy=reducedMotion?0:step(10000,350)-step(12650,350)
  const breeze=reducedMotion?0:step(16000,350)-step(20650,350)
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
    const plush=id>=2,harry=id===3,side=id%2?1:-1
    const {neck,shoulder,hip}=rigs[id]
    const enter=step(harry?1330:1000,1550),leave=step(harry?13200:13000,1400)
    const inside=plush?enter-leave:0
    // Keep enough lift for the rolled rim. Phase the stride by distance,
    // as in town, with a shorter leg arc than the swing of the paws.
    const lift=reducedMotion?0:Math.sin(Math.PI*inside)
    const swing=harry ? .48*lift*Math.sin(8*1.75*(enter+leave)):0
    const chuckle=harry?joy*(.5-.5*Math.cos((ms-10000)*.013)):0
    const ripple=breeze?breeze*Math.sin(ms*.017+id):0
    const x=plush?side*(.53-.07*inside)+(id===2 ? .23*reach:0):
      side*(2.32-.82*approach-.36*wrap-.26*blow)
    const y=plush ? .04+.52*inside+.60*lift+.09*swing*swing+.034*chuckle+.014*inside*wave:0
    const z=plush?1.12-1.75*inside:-.41+1.42*approach
    actors.set([x,z,0,0],id*4)
    const shadow=(scene[26]+scene[27]-4+id)*16
    instances[shadow+12]=x
    instances[shadow+14]=z
    const hello=id===leader?step(0,240)-step(520,300):0
    for(let j=0;j<6;j++){
      const arm=j===2||j===3,leg=j>=4,sign=j%2?1:-1
      const limb=arm?shoulder:leg?hip:null
      const px=limb?sign*limb[0]:0
      const py=limb?limb[1]:j===1?neck:0
      let pitch=0,roll=0,yaw=0
      if(arm){
        roll=sign*(fluff*.66+(sign===side?hello*1.65:0))
        if(id===0 && j===3)roll+=1.68*tap+1.03*wrap
        if(id===1 && j===2)roll-=1.14*pour+1.71*blow
        if(id===2 && j===3)roll+=1.63*reach
        if(plush){
          roll+=sign*(.44*lift+(.24+.12*wave)*inside+.09*ripple)
          pitch=-sign*swing-.36*lift
          if(harry){
            roll+=sign*(.58*joy+.15*chuckle)
            pitch-=.52*joy
          }
        }
      }else if(j===1){
        pitch=-.43
        if(id===2){
          // Preserve the seal's town silhouette without stretching the mesh.
          pitch=-.43-.08*reach+.012*ripple
          yaw=.34*reach
          roll=-.12*reach-.055*fluff+.025*ripple
        }else if(harry){
          pitch+=.08*swing-.09*chuckle+.03*ripple
          yaw=-.28*reach
          roll=.07*fluff+.045*ripple+.045*chuckle
        }
      }else if(leg&&plush){
        // The pool rig has hanging flukes. Fold them behind Filippe on land
        // and over the rim, then let them trail in the water.
        pitch=harry ? sign*.5*swing : Math.PI/2-.48*inside
      }
      const k=scene[34]*16+id*96+j*16
      joint(instances,k,px,py,0,x+px,y+py,z,pitch,roll,yaw)
    }
    if(plush && ms>=14300 && ms<21000){
      const pass=step(id===2?14300:14900,520)
      if(pass)add(2,x-(1-pass)*.8,y+.23,z,pass)
    }
    if(harry && ms>=8000 && ms<13000){
      const toss=step(8000,1700)
      // End the arc on Harry's head, including his turn and laughing nod.
      const head=(scene[34]+id*6+1)*16
      const crown=i=>instances[head+12+i]+.91*instances[head+4+i]
      add(1,-.16+(crown(0)+.16)*toss,y+.5+(crown(1)-y-.5)*toss+.25*Math.sin(Math.PI*toss),
        z+(crown(2)-z)*toss,.78)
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
      const pan=ctx.reducedMotion?Number(ms>=13000):ease((ms-13000)/450)
      const close=ctx.reducedMotion?0:ease((ms-8000)/450)-pan
      frameActivity(frame.camera,w,h,[0,.95,-.52+1.33*pan],[6-2.4*close,3.75-1.13*close],
        {tilt:.63,top:66,bottom:86})
      stage(frame,ms,ctx,props)
      if(!finished){
        const beat=beats.findIndex(([end])=>ms<end)
        const line=beats[beat][1]
        if(caption.textContent!==line){
          caption.textContent=line
          ctx.cue?.(['water_pour','bubbles','single_drip','pop_in','fabric_rustle','swish','glass_tap'][beat],.55)
        }
      }
    }
  }
}
