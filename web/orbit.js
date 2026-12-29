import {twist} from './twist.js'

// Each pointer owns only its part of the screen. The stick can keep walking
// while a second finger drags across the world.
export function orbitInput(canvas,begin,move) {
  const held=new Map()
  canvas.oncontextmenu=e=>e.preventDefault()
  canvas.onpointerdown=e=>{
    if((e.button!==0 && e.button!==2) || held.size===2) return
    begin()
    held.set(e.pointerId,e)
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove=e=>{
    const old=held.get(e.pointerId)
    if(!old) return
    if(held.size===2) {
      const [a,b]=held.values()
      const {yaw,pitch,scale}=twist(a,b,a===old?e:a,b===old?e:b)
      move(yaw,pitch,scale)
    } else {
      const dx=old.clientX-e.clientX,dy=e.clientY-old.clientY
      move(dx*.009,e.pointerType==='touch'?0:dy*.006,1)
    }
    held.set(e.pointerId,e)
  }
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>held.delete(e.pointerId)
  return ()=>held.clear()
}
