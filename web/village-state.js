import {withExtensions} from './save-compat.js'
import {edge,nearby} from './landmarks.js'

export const saveKey = 'brightwick.village'
const version = 1

function checkpoint(p,trail){
  if(!(trail?[4,5,8,9]:[0,1,2,3,6,7]).includes(p?.room))return null
  const {room,x,z,yaw,variant}=p
  const bound=room===0?edge:room===7?4.6:[4,6,8,9].includes(room)?10:5
  if([x,z,yaw].every(Number.isFinite)&&Math.abs(x)<=bound&&Math.abs(z)<=(room===7?3.6:bound)
    &&Math.abs(yaw)<=Math.PI+.0001&&(room!==9||[0,1,2].includes(variant)))
    return room===9?{room,x,z,yaw,variant}:{room,x,z,yaw}
  if(room===6||room===7)return {room:2,x:room===6?-.65:.65,z:-3,yaw:0}
  if(room===8||room===9)return {room:4,x:room===8?10:2,z:room===8?0:-9,yaw:0}
  return null
}

export function progress(storage, modules) {
  const key=saveKey
  let raw, snapshot, writable = true, newer = false
  try {
    snapshot=storage.getItem(key) ?? null
    raw = JSON.parse(snapshot ?? 'null')
    if (raw?.version !== version || raw.layout>4) {
      newer = raw?.version != null || raw?.layout>4
      writable = !newer
      raw = null
    }
  } catch {
    // Corrupt JSON can be replaced. Denied storage still permits in-memory play.
  }
  // The old tree plot was always reserved, so displaced paving fits there one to one.
  if(raw?.layout==null && Array.isArray(raw?.paving?.tiles)) {
    for(const t of raw.paving.tiles.slice(0,1024)) {
      if(Number.isInteger(t?.x) && Math.abs(t.x)<=1 && Number.isInteger(t.z) && t.z>=9 && t.z<=11) t.z-=12
    }
  }
  if((raw?.layout??1)<4) modules.paving?.movePaths?.(raw?.paving,raw?.layout??1)
  const bag = {flower:0,vegetable:0,fish:0,meal:0}
  for (const item of Object.keys(bag)) {
    const count = raw?.bag?.[item]
    if (Number.isSafeInteger(count) && count > 0) bag[item] = Math.min(9999,count)
  }
  const place=raw?.place
  const trail=raw?.trail
  let stale=false
  let savedLight=Number.isFinite(raw?.daySeconds) && raw.daySeconds>=0 && raw.daySeconds<300 ? raw.daySeconds : 0
  function write(value) {
    if(!writable) return false
    try {
      // A pagehide from an older tab must not resurrect a restarted village.
      stale=(storage.getItem(key)??null)!==snapshot
      if(stale) return false
      const payload=value===data?withExtensions(data,raw):value
      // Only advance the saved sky alongside a genuine gameplay checkpoint.
      if(value===data && data.daySeconds!==savedLight &&
        JSON.stringify({...payload,daySeconds:savedLight})===snapshot) return true
      const next=JSON.stringify(payload)
      if(next!==snapshot) storage.setItem(key,next)
      savedLight=data.daySeconds
      snapshot=next
      return true
    } catch { return false }
  }
  const data = {
    version, layout:4, bag, actor: [0,1,2,3].includes(raw?.actor) ? raw.actor : 0,
    daySeconds:savedLight,
    place:checkpoint(place,false),trail:checkpoint(trail,true),
    save() { return write(data) },
    newer() { return newer },
    stale() { return stale },
    restart() {
      if(!write({version,layout:4})) return false
      writable=false
      return true
    }
  }
  for (const [id,feature] of Object.entries(modules)) {
    const saved=raw?.[id]
    if(saved?.version!=null && saved.version>(feature.restore()?.version??1)) {
      newer=true
      writable=false
      data[id]=feature.restore()
    } else data[id]=feature.restore(saved)
  }
  return data
}

// The orthographic camera maps the floor to a 2 by 2 linear system.
export function groundPoint(m, u, v, y=0) {
  const det = m[0]*m[9] - m[1]*m[8]
  if (Math.abs(det) < 1e-8) return null
  u -= m[12]+m[4]*y
  v -= m[13]+m[5]*y
  return [(u*m[9]-v*m[8])/det, (v*m[0]-u*m[1])/det]
}

export function groundCell(m, u, v) {
  const point=groundPoint(m,u,v)
  return point && point.map(Math.round)
}

export function activityAt(room, x, z, toy=room?null:nearby(x,z)) {
  if (room) {
    if (Math.abs(x) <= 1.4 && z >= 2.2) return 'exit'
    if (room === 1 && Math.abs(x) <= 3.5 && z < 1.7) return 'greenhouse'
    if (room === 3 && z < 1.9) return 'boutique'
    if (room === 2 && Math.hypot(x+3,z+3) <= 2) return 'cooking'
    if (room === 2 && Math.hypot(x,z) <= 1.6) return 'library'
    return null
  }
  if(toy) return toy.kind
  if (Math.hypot(x+7,z+5) <= 1.8) return 'enter-greenhouse'
  if (Math.hypot(x,z+6) <= 1.8) return 'enter-house'
  if (Math.hypot(x-7,z+5) <= 1.8) return 'enter-boutique'
  if (Math.hypot(x-6,z-3) <= 4) return 'fishing'
  return null
}
