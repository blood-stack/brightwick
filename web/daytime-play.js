import {basketball} from './basketball.js'
import {dance} from './emotes.js'
import {modelAt} from './scene.js'

export const enabled=true
const games=['water','dance','catch','basketball']

export function chooseIdle(eligible,random){
  if(!eligible.length)return null
  return games[Math.floor(random()*(eligible.length===2?4:2))]
}

function hand(positions,id){
  return [positions[id*4],id<2?1.06:.51,positions[id*4+1]+.32]
}

function distance([x,,z],[u,,v]){
  return Math.hypot(x-u,z-v)
}

export function canPass(frame,event,actor){
  if(actor!==frame.player || event.eligible.includes(actor))return false
  if(actor<2 && event.pass==null && !['catch','basketball'].includes(event.kind))return false
  const here=hand(frame.actors,actor)
  return event.eligible.some(id=>distance(here,hand(event.positions,id))<=2.5)
}

function water(parts,{can,stream,ball},[x,,z],time,reduced){
  const tilt=reduced ? .69 : .49+.2*Math.cos(time/500)
  const cx=x-.31, cy=.57
  parts.push(modelAt(can,cx,cy,z,.52,0,tilt))
  const dx=.52*(-.86*Math.cos(tilt)-.18*Math.sin(tilt))
  const dy=.52*(-.86*Math.sin(tilt)+.18*Math.cos(tilt))
  for(const offset of [-.23,0,.23]){
    parts.push(modelAt(ball,cx-.43+offset,-.15,z+(offset ? .13 : 0),1.15))
  }
  for(let i=0;i<3;i++){
    const t=reduced?i/3:(time/390+i/3)%1
    parts.push(modelAt(stream,cx+dx,cy+dy-.34*t*t,z,.55))
  }
}

// Rim centre. Keep the base beyond the three curved avenues and plaza.
function basket([x,,z]){
  const side=x<0?-1:1
  const outside=Math.abs(x)>6
  const edge=outside?9:3.6
  return [side*Math.min(16,Math.max(edge,Math.abs(x)+1.3)),1.6,Math.max(outside?-4:2.3,Math.min(16,z-.8))]
}

// Raise only the arms of stationary spectators. Keep walking joints intact.
function cheer(frame,id){
  if(frame.actors[id*4+3]!==0)return
  const start=frame.scene[34]*16+id*96
  const joints=frame.instances.subarray(start,start+96)
  const walking=joints.slice()
  dance({...frame,player:id},4,400)
  joints.set(walking.subarray(0,32))
  joints.set(walking.subarray(64),64)
}

function flight(a,b,t,height,reduced){
  if(reduced)return t<.5?a:b
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+4*height*t*(1-t),a[2]+(b[2]-a[2])*t]
}

export function drawIdle(frame,event,elapsed,reduced){
  const {eligible,positions,props,pass,kind}=event
  const parts=frame.parts??=[]
  const first=eligible[Math.floor(event.start/100)%eligible.length]
  const other=eligible.find(id=>id!==first)
  // The peer pose arrives after this draw. Both clients need the same pass anchor.
  const source=event.owner==null?frame.actors:positions
  const rally=pass!=null && source[pass*4]!==10000 && elapsed>=event.passed-event.start
  const time=rally?elapsed-(event.passed-event.start):elapsed
  const solo=!rally && (kind==='water'||kind==='dance')
  const hoops=!rally && kind==='basketball'
  const rim=hoops?basket(hand(positions,first)):null
  const period=hoops?2000:900
  const turn=Math.floor(time/period), phase=time%period/period

  const celebrating=hoops && phase>.48 && phase<.78
  const shooter=turn%2?other:first
  const receiving=rally?(turn%4<2?first:other??first):shooter

  // Only the paused companions use the host's staged anchors.
  for(const id of eligible){
    if(id===frame.player)continue
    const k=id*4, {actors,scene,instances}=frame
    actors.set(positions.slice(k,k+4),k)
    const shadow=(scene[26]+scene[27]-scene[23]-4+id)*16
    instances[shadow+12]=actors[k]
    instances[shadow+14]=actors[k+1]
    if(solo)actors[k+2]=0
    else{
      const target=rim??(rally?hand(source,pass):hand(positions,id===first?other:first))
      actors[k+2]=Math.atan2(target[0]-actors[k],target[2]-actors[k+1])
    }
    const pose={...frame,player:id}
    dance(pose,5,300,false,0)
    if(solo && id===first && kind==='dance')dance(pose,3,reduced?400:time+1,reduced)
    else if(celebrating)dance(pose,4,reduced?400:300+phase*300,reduced)
    else if(!solo && id===receiving){
      const lift=rally && turn%2===0?phase:1-phase
      dance(pose,4,reduced?400:1+lift*360,reduced)
    }
  }
  if(solo){
    if(kind==='water')water(parts,props,hand(positions,first),time,reduced)
    return
  }

  const a=hand(positions,first), b=hand(positions,other??first)
  if(celebrating || (rally && turn%2===0 && phase>.24)){
    for(const id of [0,1]){
      const here=hand(frame.actors,id)
      if(Math.min(distance(here,a),distance(here,b))<=2.5)cheer(frame,id)
    }
  }
  let ball
  if(hoops){
    parts.push(modelAt(props.hoop,rim[0],0,rim[2]))
    const floor=[rim[0],.16,rim[2]+.42]
    if(phase<.5)ball=flight(turn%2?b:a,rim,phase*2,1.12,reduced)
    else if(phase<.72)ball=flight(rim,floor,(phase-.5)/.22,.1,reduced)
    else ball=flight(floor,turn%2?a:b,(phase-.72)/.28,.56,reduced)
  }else if(rally){
    const player=hand(source,pass)
    const partner=turn%4<2?a:b
    ball=turn%2?flight(partner,player,phase,.72,reduced):flight(player,partner,phase,.72,reduced)
  }else ball=turn%2?flight(b,a,phase,.72,reduced):flight(a,b,phase,.72,reduced)
  parts.push(basketball(props,ball,frame.camera))
}
