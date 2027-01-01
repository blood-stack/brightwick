export const actionOwned=key=>['swim','bedtime','mine','lake','bath','beach','canoe'].includes(key)

export function adventures(first,actor){
  const queue=[]
  let latest=first,received=performance.now(),seq=first.ack?.seq??0,castId=first.castId??0
  const now=()=>(latest.clock??0)+performance.now()-received
  return {
    role:actor,now,
    elapsed:(event=latest.scene)=>event?Math.max(0,now()-event.start):0,
    get scene(){return latest.scene},
    get casts(){return latest.casts},
    get idle(){return latest.idle},
    get tripId(){return latest.tripId},
    get rewards(){return latest.rewards},
    nextCastId:()=>++castId,
    stop(){
      this.stopped=true
      for(const request of queue.splice(0)) request.resolve(false)
    },
    send(kind,payload={}){
      if(this.stopped) return Promise.resolve(false)
      return new Promise(resolve=>queue.push({action:{seq:++seq,kind,payload},resolve}))
    },
    get action(){return queue[0]?.action},
    receive(reply,sent){
      latest=reply
      received=performance.now()
      if(sent && reply.ack?.seq===sent.seq) queue.shift().resolve(reply.ack.accepted)
    }
  }
}
