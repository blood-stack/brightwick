import {dance} from './emotes.js'

// Wasm reuses the same memory across frames. Lock one reply per performance.
const replies=new WeakMap()

export function respond(frame,index,elapsedMs,reducedMotion=false){
  const {actors,player,instances}=frame
  const memory=instances.buffer
  if(frame.room || reducedMotion || elapsedMs>=1450){
    replies.delete(memory)
    return -1
  }
  let reply=replies.get(memory)
  if(!reply || reply.player!==player || reply.index!==index || elapsedMs<reply.time){
    reply={player,index,previous:actors.slice()}
    replies.set(memory,reply)
  }
  reply.time=elapsedMs
  const {previous}=reply
  let closest=2.7, friend=-1
  for(let id=0;id<4;id++){
    if(id===player || (reply.id!==undefined && id!==reply.id)) continue
    const p=id*4, x=actors[p], z=actors[p+1]
    // Swing crosses zero mid-stride, so check translation too.
    if(x!==previous[p] || z!==previous[p+1] || Math.abs(actors[p+3])>.01) continue
    const distance=Math.hypot(x-actors[player*4],z-actors[player*4+1])
    if(distance<=closest){
      closest=distance
      friend=id
    }
  }
  previous.set(actors)
  if(elapsedMs<=450) return -1
  reply.id=friend
  if(friend<0) return -1

  // Borrow the held greeting's rig-specific reach. Dip the hand between beats.
  const t=elapsedMs-450
  const reach=Math.min(t,1000-t,210-35*Math.cos(t*Math.PI/250))
  dance({...frame,player:friend},5,reach,true)
  return friend
}
