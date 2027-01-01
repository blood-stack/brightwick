import {actionOwned,adventures} from './adventure-network.js'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const noShadow=new Float32Array(16)

function blendPose(a,b,t){
  const out=a.map((v,i)=>v+(b[i]-v)*t)
  const delta=b[2]-a[2]
  const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
  out[2]=a[2]+turn*t
  // Align both joint bases to the displayed heading so U-turns don't flatten the walker.
  const left=turn*t,right=left-turn
  const c=Math.cos(left)*(1-t),s=Math.sin(left)*(1-t)
  const d=Math.cos(right)*t,r=Math.sin(right)*t
  for(let j=4;j<100;j+=16){
    for(let i=j;i<j+12;i+=4){
      out[i]=c*a[i]+s*a[i+2]+d*b[i]+r*b[i+2]
      out[i+2]=c*a[i+2]-s*a[i]+d*b[i+2]-r*b[i]
    }
  }
  return out
}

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
async function signIn(actor,exchange){
  const dialog=document.createElement('dialog')
  dialog.id='village-login'
  dialog.setAttribute('aria-labelledby','walker-name')
  dialog.innerHTML=`<form>
    <img src="brightwick.svg" alt="Brightwick">
    <h2 id="walker-name">Play as ${actor?'Helen':'Kevin'}</h2>
    <label>Private access code<input type="password" autocomplete="current-password" required maxlength="64" autofocus></label>
    <p role="alert"></p><button>Join village</button>
  </form>`
  document.body.append(dialog)
  dialog.oncancel=e=>e.preventDefault()
  dialog.showModal()
  const form=dialog.querySelector('form'),input=form.querySelector('input')
  const button=form.querySelector('button'),error=form.querySelector('p')
  return new Promise(resolve=>{
    form.onsubmit=async e=>{
      e.preventDefault()
      if(button.disabled) return
      button.disabled=true
      error.textContent=''
      try {
        const first=await exchange({adventures:1},input.value.trim())
        dialog.close()
        dialog.remove()
        resolve(first)
      } catch(err){
        error.textContent=err.message==='401'?'Incorrect code. Try again.':
          err.message==='429'?'Too many attempts. Try again in five minutes.':'Village unavailable. Try again shortly.'
        button.disabled=false
        input.select()
      }
    }
  })
}

export async function connect(){
  const role=location.pathname.toLowerCase().replace(/^\/brightwick\//,'/').slice(1)
  const actor=['kevin','helen'].indexOf(role)
  if(actor<0) return
  const hosted=location.protocol==='https:'
  const url=hosted?'api/village?role='+role:location.pathname
  async function exchange(body,code){
    const headers={'Content-Type':'application/json'}
    if(code) headers.Authorization='Bearer '+code
    const response=await fetch(url,{method:'POST',headers,redirect:'error',
      body:JSON.stringify(body),signal:AbortSignal.timeout(8000)})
    if(!response.ok) throw Error(response.status)
    return response.json()
  }
  function failed(error){
    pause(error.message==='403'?'Another device took control.':error.message==='409'?
      'Both players edited the same activity. The first save was kept.':'Connection lost. Recent changes may be missing.')
  }
  let first
  try { first=await exchange({adventures:1}) } catch(error){
    if(error.message!=='401'){ failed(error); throw error }
    first=await signIn(actor,exchange)
  }
  const network=adventures(first,actor)
  let base=first.save,peer=first.peer,pose
  let from,received=performance.now(),duration=0
  function displayed(now){
    const elapsed=now-received
    return elapsed<duration ? blendPose(from,peer.pose,elapsed/duration) : peer.pose
  }
  const snapshot=JSON.stringify({...base,actor,place:first.home===undefined?first.place:first.home})
  let pending=JSON.parse(snapshot)
  const fields=Object.keys(base).filter(k=>!['actor','place','trail','daySeconds','layout','version'].includes(k))
  return Object.assign(network,{
    actor,place:first.place,
    stopped:false,
    getItem:()=>snapshot,
    checkpoint(data,modules){
      if(network.stopped) return false
      pending=JSON.parse(JSON.stringify(data))
      for(const [key,feature] of Object.entries(modules)) pending[key]=feature.restore(pending[key])
      return true
    },
    start(data,position,busy,refresh){
      async function sync(){
        try {
          const changes={}
          const sent=pending
          for(const key of fields) if(!actionOwned(key) && !same(sent[key],base[key])) changes[key]=[base[key],sent[key]]
          const action=network.action
          const body={token:first.token,place:position(),pose,changes,action,rewards:network.rewards}
          let reply
          try { reply=await exchange(body) } catch(error){
            // Resend the identical sequence if the response was lost after commit.
            if(!action || /^4/.test(error.message)) throw error
            reply=await exchange(body)
          }
          const rewards=network.rewards
          network.receive(reply,action)
          const now=performance.now(),next=reply.peer
          from=displayed(now)
          const continuous=from && next.pose && peer.place?.room===next.place?.room && peer.place?.variant===next.place?.variant &&
            Math.hypot(next.pose[0]-from[0],next.pose[1]-from[1])<2
          duration=continuous ? Math.min(now-received,200) : 0
          received=now
          peer=next
          let updated=false
          for(const key of fields){
            if(!same(reply.save[key],sent[key])){
              // Keep open editors on their original revision until they close.
              if(key==='bag' && reply.rewards>rewards && same(reply.save.bag,
                {...sent.bag,fish:sent.bag.fish+(reply.rewards-rewards)})){
                const delta=reply.rewards-rewards
                data.bag.fish=Math.min(Number.MAX_SAFE_INTEGER,data.bag.fish+delta)
                pending.bag.fish=Math.min(Number.MAX_SAFE_INTEGER,pending.bag.fish+delta)
              } else {
                if(!actionOwned(key) && (busy() || !same(data[key],sent[key]))) continue
                Object.assign(data[key],structuredClone(reply.save[key]))
                pending[key]=reply.save[key]
              }
              updated=true
            }
            base[key]=reply.save[key]
          }
          if(updated) refresh()
          setTimeout(sync,90)
        } catch(error){network.stop(); failed(error)}
      }
      sync()
    },
    draw(frame){
      if(frame.staged || frame.photo) return
      const {instances,actors,scene,room}=frame
      const joints=id=>scene[34]*16+id*96
      const shadow=id=>(scene[26]+scene[27]-scene[23]-4+id)*16
      const hasShadow=room>=10||[0,4,6,7,8,9].includes(room)
      const other=1-actor
      pose=[...actors.subarray(actor*4,actor*4+4),...instances.subarray(joints(actor),joints(actor)+96),
        ...(hasShadow?instances.subarray(shadow(actor),shadow(actor)+16):noShadow)]
      if(!peer.place) return
      if(peer.place.room!==room || (room===9 && peer.place.variant!==frame.variant) || !peer.pose){
        instances.fill(0,joints(other),joints(other)+96)
        if(hasShadow) instances.fill(0,shadow(other),shadow(other)+16)
        actors[other*4]=10000
        return
      }
      const remote=displayed(performance.now())
      actors.set(remote.slice(0,4),other*4)
      instances.set(remote.slice(4,100),joints(other))
      if(hasShadow) instances.set(remote.slice(100),shadow(other))
      frame.peer=other
    }
  })
}
