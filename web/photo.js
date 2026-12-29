import {gather} from './emote-friends.js'
import {orbit,twist} from './twist.js'

const icons={
  rotate:'M4 8C7 3 17 3 20 8l-5-1m5 1-1-5M20 16c-3 5-13 5-16 0l5 1m-5-1 1 5M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  copy:'M8 8h12v13H8ZM16 8V3H3v13h5',
  hide:'M2 12Q12 -3 22 12Q12 27 2 12ZM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 3l18 18',
  grid:'M3 3h18v18H3ZM9 3v18m6 0V3M3 9h18m0 6H3',
  home:'M12 2v5m0 10v5M2 12h5m10 0h5M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
  out:'M5 12h14',in:'M5 12h14M12 5v14',
  shot:'M3 7h5l2-3h4l2 3h5v13H3ZM8 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  sun:'M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
}
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[id]}"/></svg>`
const button=(id,name)=>`<button type="button" id="photo-${id}" title="${name}" aria-label="${name}">${icon(id)}</button>`
const select=(id,name,options)=>`<select id="photo-${id}" title="${name}" aria-label="${name}">${options.map((option,i)=>`<option value="${i}">${option}</option>`).join('')}</select>`

export function open({root,capture,canCopy=false,reducedMotion=false}) {
  const dialog=root.closest('dialog')
  root.innerHTML=`
    <div class="photo-scene"></div>
    <div class="photo-tools">
      ${button('hide','Hide controls (H) · Tap to restore')}
      ${button('grid','Thirds grid (G)')}
      ${button('home','Reset framing (Home)')}
      ${button('rotate','Rotate by dragging (Q/E · W/S)')}
      ${canCopy?`<button id="photo-copy" aria-label="Copy image" type="button" title="Copy image (Ctrl+C)">${icon('copy')}Copy</button>`:''}
      <button type="button" id="photo-group" aria-pressed="false">Group Photo</button>
    </div>
    <div class="photo-tray">
      <div class="photo-status" role="status"></div>
      <div class="photo-settings">
        ${select('light','Lighting',['Village','Sunset','Moonlight','Daylight'])}
        ${select('filter','Filter',['Natural','Warm film','Monochrome','Frost'])}
        <label title="Exposure">${icon('sun')}<input id="photo-exposure" aria-label="Exposure" type="range" min=".65" max="1.45" step=".05" value="1"></label>
      </div>
      <div class="photo-actions">
        ${button('out','Zoom out (−)')}
        <button id="photo-shot" type="button" aria-label="Save photo" title="Save PNG (Space)">${icon('shot')}Save</button>
        ${button('in','Zoom in (+)')}
      </div>
    </div>`
  const get=id=>root.querySelector('#photo-'+id)
  const scene=root.querySelector('.photo-scene'), status=root.querySelector('.photo-status')
  const light=get('light'), filter=get('filter'), exposure=get('exposure'), shot=get('shot')
  let x=0,y=0,zoom=1,width=1,height=1,hidden=false,grid=false,busy=false,disposed=false
  const clamp=n=>Math.max(-1.5,Math.min(1.5,n))
  function pan(dx,dy) {
    x=clamp(x+dx)
    y=clamp(y+dy)
  }
  function scale(factor) {
    const next=Math.max(.65,Math.min(4,zoom*factor))
    pan(x*(next/zoom-1),y*(next/zoom-1))
    zoom=next
  }
  let yaw=0,pitch=0,rotating=false,dragOrbit=false
  function reset() { x=y=yaw=pitch=0; zoom=1 }
  const group=get('group')
  let prior,started,now=0
  group.onclick=()=>{
    if(prior){
      [x,y,zoom,yaw,pitch]=prior
      prior=undefined
    }else{
      prior=[x,y,zoom,yaw,pitch]
      started=now
      x=y=pitch=0
      zoom=1
    }
    group.setAttribute('aria-pressed',String(!!prior))
  }
  const rotate=get('rotate')
  rotate.setAttribute('aria-pressed','false')
  rotate.onclick=()=>{
    rotating=!rotating
    rotate.setAttribute('aria-pressed',String(rotating))
  }
  scene.oncontextmenu=e=>e.preventDefault()
  function toggle() {
    hidden=!hidden
    dialog.classList.toggle('photo-hidden',hidden)
    root.focus({preventScroll:true})
  }
  function thirds() {
    grid=!grid
    get('grid').setAttribute('aria-pressed',String(grid))
    scene.classList.toggle('thirds',grid)
  }
  const copy=canCopy && get('copy')
  let feedback
  async function save(action='save') {
    if(busy) return
    busy=true
    if(copy)copy.disabled=true
    shot.disabled=true
    clearTimeout(feedback)
    status.textContent=''
    try {
      await capture(action)
      if(disposed) return
      status.textContent=action==='copy'?'Photo copied':'Download started'
      feedback=setTimeout(()=>{ status.textContent='' },1600)
    } catch {
      if(!disposed && hidden) toggle()
      status.textContent=action==='copy'?'Copy blocked. Try Save.':'Could not save. Try again.'
    } finally {
      busy=false
      shot.disabled=false
      if(copy)copy.disabled=false
    }
  }
  get('home').onclick=reset
  get('hide').onclick=toggle
  get('grid').setAttribute('aria-pressed','false')
  get('grid').onclick=thirds
  get('in').onclick=()=>scale(1.2)
  get('out').onclick=()=>scale(1/1.2)
  if(copy)copy.onclick=()=>save('copy')
  shot.onclick=()=>save()
  scene.onwheel=e=>{
    e.preventDefault()
    scale(Math.exp(-Math.sign(e.deltaY)*.12))
  }

  const pointers=new Map()
  const distance=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  let tap,lastTap
  // The scene owns panning. A native fling can swallow the next button tap.
  scene.ontouchstart=e=>e.preventDefault()
  scene.onpointerdown=e=>{
    if((e.button!==0 && e.button!==2) || pointers.size>=2) return
    if(!pointers.size) dragOrbit=rotating || e.button===2 || e.shiftKey
    scene.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    tap=pointers.size===1 ? e : undefined
    root.focus({preventScroll:true})
  }
  scene.onpointermove=e=>{
    const previous=pointers.get(e.pointerId)
    if(!previous) return
    if(tap && distance(tap,e)<5) return
    tap=lastTap=undefined
    if(pointers.size===2) {
      const [a,b]=pointers.values()
      const delta=twist(a,b,a===previous?e:a,b===previous?e:b)
      scale(delta.scale)
      yaw+=delta.yaw
      pitch+=delta.pitch
    } else if(dragOrbit) {
      yaw+=(e.clientX-previous.clientX)*.009
      pitch+=(e.clientY-previous.clientY)*.006
    } else {
      pan(2*(e.clientX-previous.clientX)/width,2*(previous.clientY-e.clientY)/height)
    }
    pointers.set(e.pointerId,e)
  }
  scene.onpointerup=e=>{
    if(!pointers.delete(e.pointerId)) return
    if(!tap) return
    if(hidden) toggle()
    else if(lastTap && e.timeStamp-lastTap.timeStamp<350 && distance(lastTap,e)<30) reset()
    lastTap=e
    tap=undefined
  }
  scene.onpointercancel=scene.onlostpointercapture=e=>{
    if(pointers.delete(e.pointerId)) tap=lastTap=undefined
  }

  return {
    get grouping(){return !!prior},
    frame(time){now=time},
    view(frame,w,h) {
      width=w
      height=h
      const {camera:m,actors,player}=frame
      if(prior){
        gather(frame,reducedMotion?3000:now-started,w,h,undefined,yaw)
        pitch=orbit(m,...frame.photoCenter,0,pitch)
      } else if(yaw || pitch) {
        if(frame.photoCenter) {
          pitch=orbit(m,...frame.photoCenter,yaw,pitch)
          frame.staged=false
        } else if(frame.ensemble) {
          pitch=orbit(m,0,.96,frame.room?2.28:7.22,yaw,pitch)
          frame.staged=false
        } else pitch=orbit(m,actors[player*4],player<2?.875:.52,actors[player*4+1],yaw,pitch)
      }
      // Keep the walker above the two-row tray on narrow phones.
      if(w<=400 && w<h && !frame.room)m[13]+=.28
      for(let i=0;i<16;i+=4) { m[i]*=zoom; m[i+1]*=zoom }
      m[12]+=x
      m[13]+=y
      frame.photo={light:+light.value,filter:+filter.value,exposure:+exposure.value}
    },
    key(e) {
      if(e.ctrlKey || e.metaKey){
        if(e.code==='KeyC' && copy){if(!e.repeat)save('copy')}
        else if(e.code==='KeyS'){if(!e.repeat)save()}
        else return false
        return true
      }
      if(e.target?.matches('input,select') && (e.code.startsWith('Arrow') || e.code==='Home' || e.code==='End')) return false
      switch(e.code) {
        case 'KeyQ': yaw-=.12; break
        case 'KeyE': yaw+=.12; break
        case 'KeyW': pitch+=.08; break
        case 'KeyS': pitch-=.08; break
        case 'ArrowLeft': pan(.08,0); break
        case 'ArrowRight': pan(-.08,0); break
        case 'ArrowUp': pan(0,-.08); break
        case 'ArrowDown': pan(0,.08); break
        case 'Equal': case 'NumpadAdd': scale(1.2); break
        case 'Minus': case 'NumpadSubtract': scale(1/1.2); break
        case 'Home': reset(); break
        case 'KeyG': if(!e.repeat) thirds(); break
        case 'KeyH': if(!e.repeat) toggle(); break
        case 'Space': if(!e.repeat) save(); break
        default: return false
      }
      return true
    },
    dispose() {
      disposed=true
      clearTimeout(feedback)
      dialog.classList.remove('photo-hidden')
      pointers.clear()
    }
  }
}
