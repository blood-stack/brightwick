const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

function pause(reason){
  const dialog=document.createElement('dialog')
  const button=document.createElement('button')
  button.textContent='Reload to take control'
  button.onclick=()=>location.reload()
  dialog.append(reason,document.createElement('br'),button)
  dialog.oncancel=e=>e.preventDefault()
  document.body.append(dialog)
  dialog.showModal()
  addEventListener('keydown',e=>{
    if(!['Enter','Tab','Space'].includes(e.code)) e.stopImmediatePropagation()
  },true)
}
export async function connect(){
  const actor=['/kevin','/helen'].indexOf(location.pathname.toLowerCase())
  if(actor<0) return
  async function exchange(body){
    const response=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),signal:AbortSignal.timeout(8000)})
    if(!response.ok) throw Error(response.status)
    return response.json()
  }
  function failed(error){
    pause(error.message==='403'?'Another device took control.':error.message==='409'?
      'Both players edited the same activity. The first save was kept.':'Connection lost. Recent changes may be missing.')
  }
  let first
  try { first=await exchange({}) } catch(error){ failed(error); throw error }
  let base=first.save,peer=first.peer,pose,stopped=false
  const snapshot=JSON.stringify({...base,actor,place:first.place})
  let pending=JSON.parse(snapshot)
  const fields=Object.keys(base).filter(k=>!['actor','place','daySeconds','layout','version'].includes(k))
  return {
    actor,place:first.place,
    get stopped(){return stopped},
    getItem:()=>snapshot,
    checkpoint(data,modules){
      if(stopped) return false
      pending=JSON.parse(JSON.stringify(data))
      for(const [key,feature] of Object.entries(modules)) pending[key]=feature.restore(pending[key])
      return true
    },
    start(data,position,busy,refresh){
      async function sync(){
        try {
          const changes={}
          const sent=pending
          for(const key of fields) if(!same(sent[key],base[key])) changes[key]=[base[key],sent[key]]
          const reply=await exchange({token:first.token,place:position(),pose,changes})
          peer=reply.peer
          let updated=false
          for(const key of fields){
            if(!same(reply.save[key],sent[key])){
              // Keep open editors on their original revision until they close.
              if(busy() || !same(data[key],sent[key])) continue
              Object.assign(data[key],structuredClone(reply.save[key]))
              pending[key]=reply.save[key]
              updated=true
            }
            base[key]=reply.save[key]
          }
          if(updated) refresh()
          setTimeout(sync,90)
        } catch(error){stopped=true; failed(error)}
      }
      sync()
    },
    draw(frame){
      if(frame.staged || frame.photo) return
      const {instances,actors,scene,room}=frame
      const joints=id=>scene[34]*16+id*96
      const shadow=id=>(scene[26]+scene[27]-scene[23]-4+id)*16
      const other=1-actor
      pose=[...actors.subarray(actor*4,actor*4+4),...instances.subarray(joints(actor),joints(actor)+96),
        ...instances.subarray(shadow(actor),shadow(actor)+16)]
      if(!peer.place) return
      if(peer.place.room!==room || !peer.pose){
        instances.fill(0,joints(other),joints(other)+96)
        if(!room || room===4) instances.fill(0,shadow(other),shadow(other)+16)
        actors[other*4]=10000
        return
      }
      actors.set(peer.pose.slice(0,4),other*4)
      instances.set(peer.pose.slice(4,100),joints(other))
      if(!room || room===4) instances.set(peer.pose.slice(100),shadow(other))
      frame.peer=other
    }
  }
}
