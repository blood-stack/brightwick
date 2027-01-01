import {duration} from '../web/adventures.js'
import {estateSpace} from '../web/estate.js'
import {randomUUID} from 'node:crypto'

const family=n=>[0,1,2,3].includes(n)
const away=p=>[4,5,8,9].includes(p?.room)
const inside=(scene,p)=>scene && scene.area===p?.room && scene.floor===(p.variant??0)
const phases=['cast','wait','bite','reel','landed']
const rooms={swim:6,bedtime:7,sit:8,bath:17,canoe:8}

export function validPlace(p){
  if(!p || ![0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].includes(p.room) || ![p.x,p.z,p.yaw].every(Number.isFinite)
    || Math.abs(p.yaw)>3.142 || Math.max(Math.abs(p.x),Math.abs(p.z))>32) return false
  if(p.room===9 ? ![0,1,2].includes(p.variant) : (p.variant??0)!==0) return false
  if(!estateSpace(p.room,p.x,p.z))return false
  return ![6,8,9].includes(p.room) || Math.max(Math.abs(p.x),Math.abs(p.z))<=10
}

export function initAdventures(state){
  state.homes??=state.places.map(p=>away(p)?null:p)
  state.acks??=[{seq:0},{seq:0}]
  state.castIds??=[0,0]
  state.rewards??=0
  state.tripId??=null
  if(![state.homes,state.acks,state.castIds].every(a=>Array.isArray(a)&&a.length===2)
    || !state.homes.every(p=>p===null || (validPlace(p)&&!away(p)))
    || ![state.rewards,...state.castIds,...state.acks.map(a=>a?.seq)].every(n=>Number.isSafeInteger(n)&&n>=0)
    || (state.tripId!==null && typeof state.tripId!=='string')) throw Error('Invalid adventure progress')
  return {scene:null,idle:null,casts:[null,null],shells:[new Set(),new Set()]}
}

function apply(state,modules,key,action){
  const feature=modules[key]
  const copy=structuredClone(state.save[key])
  if(!feature?.apply?.(copy,action)) return false
  state.save[key]=copy
  return true
}

function leave(live,id){
  const s=live.scene
  if(!s) return
  s.participants=s.participants.filter(n=>n!==id)
  if(!s.participants.length) live.scene=null
}

function trackPass(idle,id,p){
  idle.positions[id*4]=p.x
  idle.positions[id*4+1]=p.z
}

export function travel(state,live,id,modules,now,login){
  const p=state.places[id]
  if(p && !away(p)) state.homes[id]=p
  if(login || !inside(live.scene,p)) leave(live,id)
  if(login || p?.room!==live.casts[id]?.area) live.casts[id]=null
  if(login || p?.room!==16) live.shells[id].clear()
  const {idle}=live
  if(idle){
    if(now-idle.start>=idle.duration || ((idle.owner===id || idle.pass===id) && p?.room!==0)) live.idle=null
    else if(idle.pass===id) trackPass(idle,id,p)
  }
  if(!state.tripId && state.places.some(away)){
    state.tripId=randomUUID()
    apply(state,modules,'mine',{kind:'trip',tripId:state.tripId})
  } else if(state.tripId && !state.places.some(away)){
    state.tripId=null
    state.save.camping={...state.save.camping,trip:null}
  }
}

export function act(state,live,id,modules,daytime,now,{kind,payload:a}){
  const p=state.places[id]
  if(!p || (a.leader!==undefined && !family(a.leader))) return false
  const {room,x,z,variant=0}=p
  const {scene,idle,casts}=live
  const near=key=>modules[key]?.nearby?.(x,z,variant)
  const target=key=>modules[key]?.target?.(x,z,variant)
  if(kind==='interrupt'){live.idle=null;return true}
  if(kind==='idle'){
    const {eligible,positions,daySeconds}=a
    if(room!==0 || idle || !Number.isFinite(daySeconds) || daySeconds<0 || daySeconds>=300
      || (daySeconds>=112.5 && daySeconds<262.5)
      || !Array.isArray(eligible) || !eligible.length || eligible.length>2
      || !eligible.every(n=>n===2||n===3) || new Set(eligible).size!==eligible.length
      || !Array.isArray(positions) || positions.length!==16 || !positions.every((n,i)=>Number.isFinite(n)&&(Math.abs(n)<=32 || (i<8 && n===10000)))) return false
    const choice=daytime?.chooseIdle(eligible,Math.random)
    if(!choice) return false
    live.idle={kind:choice,eligible,positions,start:now,duration:8000,owner:id}
    return true
  }
  if(kind==='pass'){
    if(!idle || room!==0 || a.actor!==id ||
      !idle.eligible.some(n=>Math.hypot(x-idle.positions[n*4],z-idle.positions[n*4+1])<=2.5)) return false
    trackPass(idle,id,p)
    idle.pass=id
    idle.passed=now
    return true
  }
  if(kind==='start'){
    if((a.area!==undefined && a.area!==room) || (a.floor!==undefined && a.floor!==variant)
      || !Object.hasOwn(rooms,a.kind) || rooms[a.kind]!==room || !family(a.leader)
      || near(a.kind==='sit'?'lake':a.kind)!==a.kind
      || (a.kind==='sit' && (!family(a.seat??0) || target('lake')!==(a.seat??0)))) return false
    if(scene && (scene.kind!==a.kind || !inside(scene,p))) return false
    live.scene??={id:randomUUID(),kind:a.kind,area:room,floor:variant,leader:a.leader,
      seat:a.kind==='sit'?a.seat??0:0,start:now,participants:[]}
    if(!live.scene.participants.includes(id)) live.scene.participants.push(id)
    casts[id]=null
    return true
  }
  if(['join','finish','leave','replay'].includes(kind)){
    if(!inside(scene,p)||scene.id!==a.sceneId) return false
    if(kind==='join'){
      if(!scene.participants.includes(id)) scene.participants.push(id)
      casts[id]=null
      return true
    }
    if(!scene.participants.includes(id)) return false
    if(kind==='leave'){leave(live,id);return true}
    const elapsed=now-scene.start
    if(elapsed<duration[scene.kind]) return false
    if(kind==='replay'){
      if(scene.participants.length!==1)return false
      // An invited walker can be anywhere in the room. Keep their walking spot.
      live.scene={...scene,id:randomUUID(),start:now}
      return true
    }
    return apply(state,modules,scene.kind,{kind,elapsed,leader:scene.leader})
  }
  if(kind==='joinTrip'){
    if(![0,2].includes(room) || !state.tripId || a.tripId!==state.tripId || !state.save.camping.trip) return false
    // Reserve this walker before the other can finish the outing.
    state.places[id]={room:4,x:0,z:8,yaw:Math.PI}
    return true
  }
  if(kind==='strike'||kind==='lift'){
    if(room!==9 || !state.tripId || a.tripId!==state.tripId || a.floor!==variant || near('mine')!==kind) return false
    if(kind==='lift' && ![0,1,2].includes(a.to)) return false
    if(kind==='strike' && (!family(a.seam) || target('mine')!==a.seam || ![0,1].includes(a.stage))) return false
    return apply(state,modules,'mine',{...a,kind})
  }
  if(kind==='shell'){
    // Shells wash back in on the next visit.
    if(room!==16 || near('beach')!=='shell' || target('beach')!==a.spot || live.shells[id].has(a.spot)
      || !apply(state,modules,'beach',{kind,spot:a.spot})) return false
    live.shells[id].add(a.spot)
    return true
  }
  const water={8:'lake',16:'beach'}[room]
  if(!water || scene?.participants.includes(id) || !['cast','catch'].includes(kind)) return false
  const {bank,castId,phase,species,grams}=a
  const old=casts[id]
  if(!Number.isSafeInteger(castId) || ![0,1].includes(bank)) return false
  if(kind==='cast' && phase==='cast'){
    if(castId<=state.castIds[id] || near(water)!=='fish' || target(water)!==bank) return false
    state.castIds[id]=castId
    casts[id]={area:room,bank,castId,phase,leader:a.leader??id,start:now,at:now}
    return true
  }
  if(old?.castId!==castId || old.bank!==bank) return false
  if(kind==='cast' && phase==='end'){casts[id]=null;return true}
  if(near(water)!=='fish' || target(water)!==bank) return false
  if(kind==='cast'){
    if(!phases.includes(phase) || phase==='landed' || phases.indexOf(phase)!==phases.indexOf(old.phase)+1) return false
    casts[id]={...old,phase,at:now}
    return true
  }
  // The shortest game takes 620 ms to cast, 2400 to bite and 5556 to reel. Allow polling jitter.
  if(old.phase!=='reel' || now-old.start<8000 || !Number.isInteger(species) || species<0 || species>5
    || !Number.isInteger(grams) || grams<1 || grams>9999 || state.save.bag.fish>=Number.MAX_SAFE_INTEGER
    || !apply(state,modules,water,{kind,bank,castId,species,grams})) return false
  state.save.bag={...state.save.bag,fish:state.save.bag.fish+1}
  state.rewards++
  casts[id]={...old,phase:'landed',at:now,species,grams}
  return true
}
