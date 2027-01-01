import {area,duration,features,invitation,localActions} from './adventures.js'

export function activities({network,data,names,save,moveTo,open,close,position}){
  const channel=network??localActions(data,save)
  const invite=document.querySelector('#adventure-invite')
  const choose=document.querySelector('#adventure-leader')
  let declined,active,pending,request=0
  const here=scene=>{
    if(!scene)return false
    const {room,variant=0}=position()
    return scene?.area===room&&scene.floor===variant
  }
  function enter(action,leader,scene){
    const {room,variant=0,x,z}=position()
    const key=area(room),feature=features[key]
    const started=performance.now()
    const target=scene?.seat??feature.target?.(x,z,variant)
    let castId
    const details={action,leader,variant,target,sceneId:scene?.id,tripId:channel.tripId,shared:!!network,
      elapsed:()=>scene?channel.elapsed(scene):performance.now()-started,
      casts:()=>channel.casts,participants:()=>channel.scene?.participants??[data.actor],
      async send(kind,payload={}){
        if(kind==='finish')return channel.send(kind,{sceneId:scene?.id})
        if(kind==='shell')return channel.send(kind,payload)
        if(kind==='lift'||kind==='strike'){
          const ok=await channel.send(kind,{...payload,floor:variant,tripId:details.tripId,leader})
          if(ok&&kind==='lift'&&active===details)moveTo(9,payload.to)
          return ok
        }
        return false
      },
      replay(){
        if(pending||active!==details)return
        if(network)return start(action,leader,null,scene.id)
        close()
        start(action,leader)
      },
      bank:target,fishModel:'lake',
      castPhase(phase,bank){
        if(phase==='cast')castId=channel.nextCastId()
        return channel.send('cast',{phase,castId,bank,leader})
      },
      catchSink({kind,grams}){
        return channel.send('catch',{castId,bank:target,species:kind,grams})
      }
    }
    active=details
    open(key,details)
  }
  async function start(action,leader,join,replayId){
    if(!Object.hasOwn(duration,action))return enter(action,leader)
    const token=++request
    const {room,variant=0,x,z}=position()
    const payload={kind:action,leader,area:room,floor:variant}
    if(action==='sit'&&!join)payload.seat=features.lake.target(x,z,variant)
    pending=true
    const accepted=await (replayId?channel.send('replay',{sceneId:replayId}):
      join?channel.send('join',{sceneId:join.id}):channel.send('start',payload))
    const scene=channel.scene
    if(token===request)pending=false
    if(!accepted||!scene)return
    if(token!==request||!here(scene)||scene.kind!==action)return channel.send('leave',{sceneId:scene.id})
    if(replayId){
      active=null
      close()
    }
    enter(scene.kind,scene.leader,scene)
  }
  function canJoin(scene){
    const {room,variant=0}=position()
    return scene&&!pending&&!choose.open&&invitation(scene,data.actor,room,variant,declined,channel.elapsed(scene))
  }
  invite.querySelector('button').onclick=()=>{
    if(invite.hidden)return
    const scene=channel.scene
    invite.hidden=true
    if(canJoin(scene))start(scene.kind,scene.leader,scene)
  }
  invite.querySelector('.decline').onclick=()=>{
    declined=channel.scene?.id
    invite.hidden=true
  }
  for(const [id,name] of names.entries()){
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>{
      choose.close()
      start(choose.dataset.action,id)
    }
    choose.append(button)
  }
  return {
    get holdsClock(){return active?.action==='bedtime'||active?.action==='bath'},
    get waiting(){return pending||choose.open},
    begin(action){
      if(pending||choose.open)return
      if(!network||action==='lift'||action==='shell')return start(action,data.actor)
      choose.dataset.action=action
      choose.showModal()
    },
    update(busy){
      const scene=channel.scene
      if(active?.sceneId!=null&&scene?.id!==active.sceneId)close()
      invite.hidden=busy||!canJoin(scene)
      if(invite.hidden)return
      const button=invite.querySelector('button')
      const label='Join '+({swim:'swim',bedtime:'bedtime',bath:'bath time',sit:'lake seats',canoe:'the paddle'}[scene.kind])
      if(button.textContent!==label)button.textContent=label
    },
    dispose(){
      ++request
      pending=false
      if(active?.sceneId!=null)channel.send('leave',{sceneId:active.sceneId})
      active=null
      invite.hidden=true
    }
  }
}
