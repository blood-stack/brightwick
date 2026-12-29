import {modelAt} from './scene.js'
import {groundCell} from './village-state.js'

const kinds={path:1,chair:5,table:6,lamp:7,vase:8}

// One cache per open editor. A hover changes the transform, never the world.
export function placement(model) {
  const meshes=new Map()
  return prop=>{
    if(!prop || prop.invalid || prop.occupied) return null
    const {kind,x,z,turn=0,color}=prop
    const family=prop.family??'decor'
    const id=prop.id??kinds[kind]
    if(id==null) return null
    const key=[family,id,turn,color].join()
    if(!meshes.has(key)) meshes.set(key,model(family,id,turn,color))
    return modelAt(meshes.get(key),x,kind==='path'?.045:.026,z)
  }
}

// Pointer events can skip cells on fast strokes. Omit the cell just painted.
export function stroke([x,z],[u,v]) {
  const count=Math.max(Math.abs(u-x),Math.abs(v-z)), result=[]
  for(let i=1;i<=count;i++) result.push([Math.round(x+(u-x)*i/count),Math.round(z+(v-z)*i/count)])
  return result
}

export function bindPlacement(dialog,session,camera) {
  const group=new AbortController()
  const brush=Boolean(session.beginStroke)
  let pointer=null,last=null
  function at(e) {
    if(!camera()) return null
    const {left,right,top,bottom}=dialog.getBoundingClientRect()
    const {clientX:x,clientY:y}=e
    if(x>=left && x<=right && y>=top && y<=bottom) return null
    if(x<0 || y<0 || x>=innerWidth || y>=innerHeight) return null
    return groundCell(camera(),x*2/innerWidth-1,1-y*2/innerHeight)
  }
  function on(name,handle) {
    dialog.addEventListener(name,handle,{signal:group.signal})
  }
  function sample(e,release=false) {
    const cell=at(e)
    if(cell) {
      if(brush && pointer!=null) {
        for(const p of last?stroke(last,cell):[cell]) session.point(...p,true)
      } else session.point(...cell,release,pointer!=null)
    }
    last=cell
  }
  function end(e) {
    if(pointer==null || (e && e.pointerId!==pointer)) return
    const id=pointer
    pointer=null
    last=null
    session.endStroke?.()
    if(dialog.hasPointerCapture(id)) dialog.releasePointerCapture(id)
  }
  on('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || pointer!=null || !at(e)) return
    e.preventDefault()
    pointer=e.pointerId
    dialog.setPointerCapture(pointer)
    last=null
    session.beginStroke?.()
    sample(e)
  })
  on('pointermove',e=>{
    if(!e.isPrimary || (pointer!=null && e.pointerId!==pointer)) return
    if(pointer==null && e.pointerType!=='mouse') return
    sample(e)
  })
  on('pointerup',e=>{
    if(e.pointerId!==pointer) return
    sample(e,true)
    end(e)
  })
  on('pointercancel',end)
  on('lostpointercapture',end)
  return ()=>{ end(); group.abort() }
}
