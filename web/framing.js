import {gather} from './emote-friends.js'
import {orbit,twist} from './twist.js'

export function framing({root,scene,group,rotate,reducedMotion,reveal,limit=1.5}) {
  let x=0,y=0,zoom=1,width=1,height=1
  const clamp=n=>Math.max(-limit,Math.min(limit,n))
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
  let prior,started,now=0
  if(group) group.onclick=()=>{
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
  rotate?.setAttribute('aria-pressed','false')
  if(rotate) rotate.onclick=()=>{
    rotating=!rotating
    rotate.setAttribute('aria-pressed',String(rotating))
  }
  scene.oncontextmenu=e=>e.preventDefault()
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
    if(!reveal?.() && lastTap && e.timeStamp-lastTap.timeStamp<350 && distance(lastTap,e)<30) reset()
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
      if(group && w<=400 && w<h && !frame.room)m[13]+=.28
      for(let i=0;i<16;i+=4) { m[i]*=zoom; m[i+1]*=zoom }
      m[12]+=x
      m[13]+=y
    },
    reset,scale,
    clear(){pointers.clear();tap=lastTap=undefined},
    key(e){
      if(!group && (e.code==='KeyW' || e.code==='KeyS')) return false
      switch(e.code) {
        case 'KeyQ': yaw-=.12; break
        case 'KeyE': yaw+=.12; break
        case 'PageUp': case 'KeyW': pitch+=.08; break
        case 'PageDown': case 'KeyS': pitch-=.08; break
        case 'ArrowLeft': pan(.08,0); break
        case 'ArrowRight': pan(-.08,0); break
        case 'ArrowUp': pan(0,-.08); break
        case 'ArrowDown': pan(0,.08); break
        case 'Equal': case 'NumpadAdd': scale(1.2); break
        case 'Minus': case 'NumpadSubtract': scale(1/1.2); break
        case 'Home': reset(); break
        default: return false
      }
      return true
    }
  }
}
