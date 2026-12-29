const key = 'brightwick.village'
const version = 1

export function progress(storage, modules) {
  let raw, writable = true
  try {
    raw = JSON.parse(storage.getItem(key) ?? 'null')
    if (raw?.version !== version) {
      writable = raw?.version == null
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
  const bag = {flower:0,vegetable:0,fish:0,meal:0}
  for (const item of Object.keys(bag)) {
    const count = raw?.bag?.[item]
    if (Number.isSafeInteger(count) && count > 0) bag[item] = Math.min(9999,count)
  }
  const data = {
    version, layout:2, bag, actor: [0,1,2,3].includes(raw?.actor) ? raw.actor : 0,
    save() {
      if (!writable) return false
      try {
        storage.setItem(key,JSON.stringify(data))
        return true
      } catch { return false }
    }
  }
  for (const [id,feature] of Object.entries(modules)) data[id] = feature.restore(raw?.[id])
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

export function activityAt(room, x, z) {
  if (room) {
    if (Math.abs(x) <= 1.4 && z >= 2.2) return 'exit'
    if (room === 1 && Math.abs(x) <= 3.5 && z < 1.7) return 'greenhouse'
    if (room === 3 && z < 1.9) return 'boutique'
    if (room === 2 && Math.hypot(x+3,z+3) <= 2) return 'cooking'
    return null
  }
  if (Math.hypot(x+7,z+5) <= 1.8) return 'enter-greenhouse'
  if (Math.hypot(x,z+6) <= 1.8) return 'enter-house'
  if (Math.hypot(x-7,z+5) <= 1.8) return 'enter-boutique'
  if (Math.hypot(x-6,z-3) <= 4) return 'fishing'
  return null
}
