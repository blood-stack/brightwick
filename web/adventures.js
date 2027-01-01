import {parents,passage} from './estate.js'
import * as swim from './swim-lesson.js'
import * as bedtime from './family-bedtime.js'
import * as lake from './star-lake.js'
import * as mine from './lantern-mine.js'
import * as town from './town.js'
import * as beach from './beach.js'
import * as bath from './bath-time.js'
import * as canoe from './canoe.js'
import * as daytime from './daytime-play.js'
export {daytime}
export const features={swim,bedtime,lake,mine,town,beach,bath,canoe}
const gates=[
  [6,'swim',-.75,-3,'Backyard'],
  [8,'lake',10,0,'Star Lake'],
  [9,'mine',2,-9,'Lantern Mine'],
  [15,'town',17,1,'Town'],[16,'beach',0,9.2,'Beach']
]
export const area=room=>room===7?'bedtime':room===17?'bath':gates.find(g=>g[0]===room)?.[1]
const back={...parents,5:4,6:2,8:4,9:4}
export const parent=room=>back[room]??0
export const onTrail=room=>[4,5,8,9].includes(room)
const labels={bath:'Bath time',shell:'Pick up shell',swim:'Swim together',bedtime:'Tuck in',strike:'Mine ore',lift:'Use lift',fish:'Fish here',sit:'Sit together',canoe:'Paddle the canoe'}

export function route(room,x,z,floor,registry=features){
  const door=passage(room,x,z,registry.bedtime?.enabled,!!registry.bath?.enabled)
  if(door)return door
  if(room===0 && x>=9.9 && x<=12.1 && z<=-3.7 && z>=-8)return {action:'camp',verb:'Forest'}
  if(room===4 && Math.abs(x)<=1.8 && z>=9)return {room:0,verb:'Return home'}
  let best=null,distance=room===2 ? .82 : 1.25
  for(const [child,id,gx,gz,verb] of gates){
    if(room!==parent(child)||!registry[id]?.enabled)continue
    const d=Math.hypot(x-gx,z-gz)
    if(d<=distance){distance=d;best={room:child,verb}}
  }
  if(best)return best
  if([6,8,9].includes(room) && Math.hypot(x,z-2.85)<=1.25)
    return {room:parent(room),verb:room===6?'Entrance hall':'Back to forest'}
  const key=area(room)
  const action=registry[key]?.nearby(x,z,floor)
  return action?{action,key,verb:labels[action]}:null
}

export const duration={swim:15000,bedtime:10000,bath:22000,sit:Infinity,canoe:20000}
export function invitation(scene,actor,room,floor,declined,elapsed=0){
  return scene && scene.id!==declined && scene.area===room && scene.floor===floor &&
    !scene.participants.includes(actor) && elapsed<duration[scene.kind]
}

export function localActions(data,save,registry=features,now=()=>performance.now()){
  let counter=0,scene=null,castId=0
  const casts=[]
  const elapsed=(event=scene)=>event?Math.max(0,now()-event.start):0
  function send(kind,payload={}){
    const action={...payload,kind}
    if(kind==='start'){
      if(scene||!Object.hasOwn(duration,payload.kind))return false
      scene={...payload,id:++counter,start:now(),participants:[data.actor]}
      return true
    }
    if(kind==='leave'||kind==='finish'){
      if(!scene||scene.id!==payload.sceneId)return false
      if(kind==='leave'){scene=null;return true}
      if(scene.finished||elapsed()<duration[scene.kind])return false
      scene.finished=true
      if(registry[scene.kind].apply(data[scene.kind],{...action,leader:scene.leader,elapsed:elapsed()}))save()
      return true
    }
    if(kind==='cast'||kind==='catch'){
      const current=casts[data.actor]
      if(payload.phase!=='cast' && (!current||current.castId!==payload.castId||current.bank!==payload.bank))return false
      if(kind==='cast'){
        casts[data.actor]=payload.phase==='end'?null:{...payload,start:now()}
        return true
      }
      if(current?.phase!=='reel'||!registry.lake.apply(data.lake,action))return false
      casts[data.actor]=null
      data.bag.fish=Math.min(Number.MAX_SAFE_INTEGER,data.bag.fish+1)
    }else if(!['strike','lift','trip'].includes(kind)||!registry.mine.apply(data.mine,action))return false
    save()
    return true
  }
  return {send,elapsed,get scene(){return scene},casts,nextCastId:()=>++castId,
    get tripId(){return data.camping?.trip?.id}}
}

// Only a patrol pause can trigger an event. A paired game may call the other free companion over.
export function playtime(game,network,card=daytime){
  let event,mask=0,next=0,ignored
  const props={}
  function stop(){
    if(event&&network){ignored=event.start;network.send('interrupt',{})}
    if(mask)game.pauseIdle(0)
    mask=0
    event=null
  }
  function update(frame,now,daySeconds,reduced=false){
    if(card.enabled===false)return
    const hour=(9+daySeconds*.08)%24
    const eligible=[2,3].filter(id=>id!==frame.player&&!frame.riders.includes(id))
    if(hour<6||hour>=18||!eligible.length||frame.riders.some(Boolean))return stop()
    if(network)event=network.idle?.start===ignored?null:network.idle
    if(!event&&now>=next&&eligible.some(id=>frame.thoughts[id])){
      const positions=Array.from(frame.actors)
      next=now+10000
      if(network)network.send('idle',{eligible,positions,daySeconds})
      else{
        const kind=card.chooseIdle(eligible,Math.random)
        if(kind)event={kind,eligible,positions,start:now,duration:8000}
      }
    }
    if(!event){
      if(mask)stop()
      return
    }
    const elapsed=network?network.elapsed(event):now-event.start
    if(elapsed>=event.duration||event.eligible.some(id=>!eligible.includes(id)))return stop()
    if(!mask){
      mask=event.eligible.reduce((bits,id)=>bits|1<<id,0)
      game.pauseIdle(mask)
      props.can??=game.model('garden',0)
      props.stream??=game.model('garden',1)
      props.ball??=game.model('daytime',0)
      props.hoop??=game.model('daytime',1)
    }
    frame.actors=frame.actors.slice()
    if(frame.instances)frame.instances=frame.instances.slice()
    card.drawIdle(frame,{...event,props},elapsed,reduced)
  }
  return {update,stop,get event(){return event},pass(actor,now){
    if(!event)return
    if(network)network.send('pass',{actor})
    else {event.pass=actor;event.passed=now}
  }}
}
