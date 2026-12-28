import {footprints} from './footprints.js'

// Round absolute timestamps once. A tick costs exactly one million scaled units.
export function clock() {
  let last, rest = 0
  return now => {
    const us = Math.round(now * 1000)
    rest += Math.max(0, Math.min(100000, us - (last ?? us))) * 60
    last = us
    const ticks = Math.floor(rest / 1000000)
    rest %= 1000000
    return {ticks, alpha: rest / 1000000}
  }
}

export function cameraZoom() {
  let current = 1.27, target = current
  return {
    wheel(deltaY) { this.magnify(Math.exp(-deltaY*.001)) },
    magnify(factor) {
      target = Math.max(.28, Math.min(2.6, target * factor ** (factor < 1 ? .5 : .1)))
    },
    frame(ms, reducedMotion) {
      if (reducedMotion || Math.abs(target-current) < .00001) current = target
      else current += (target-current) * (1-Math.exp(-Math.min(ms,100)/120))
      return current
    }
  }
}

export function qualityControl() {
  let level = 0, good = 0, bad = 0, mean = 16.67
  return ms => {
    mean += (ms - mean) * .1
    good = ms < 17.2 || (mean < 17.2 && ms < 19) ? good + ms : 0
    bad = mean > 18.5 ? bad + ms : 0
    if (bad >= 2000) { level = Math.min(5, level+1); bad = 0 }
    if (good >= 10000) { level = Math.max(0, level-1); good = 0 }
    return level
  }
}

export async function owner(bytes) {
  const {instance:{exports:e}} = await WebAssembly.instantiate(bytes)
  e.__wasm_call_ctors?.()
  if (e.version() !== 1 || e.stride() !== 36) throw Error('Unsupported Brightwick ABI')
  const base = e.blood_alloc(e.capacity(),16) >>> 0
  if (!base || e.init(base) !== base) throw Error('Courtyard allocation failed')
  const header = new Uint32Array(e.memory.buffer,base,16).slice()
  const [version,input,actor,camera,vertex,nv,index,ni,scene,groups,instances,capacity] = header
  if (version !== 1 || groups !== 32 || !nv || !ni || ni%3) throw Error('Invalid courtyard layout')
  let tracks
  function views() {
    const b = e.memory.buffer
    const used = new Uint32Array(b,base+56,1)[0]
    if (used > capacity) throw Error('Instance count exceeds allocation')
    const [path,count] = new Uint32Array(b,base+224,2)
    return {snowTrail:new Float32Array(b,path,count*3), actors:new Float32Array(b,actor,16), camera:new Float32Array(b,camera,16),
      vertices:new Uint8Array(b,vertex,nv*36), indices:new Uint32Array(b,index,ni),
      scene:new Uint32Array(b,scene,groups*4), instances:new Float32Array(b,instances,used*16)}
  }
  return {
    reset() { e.reset(base); tracks = undefined },
    frame(values,ticks,alpha) {
      new Float32Array(e.memory.buffer,input,6).set(values.slice(0,6))
      new Int32Array(e.memory.buffer,input+24,1)[0] = values[6]
      new Int32Array(e.memory.buffer,input+28,1)[0] = values[7] ?? 0
      new Int32Array(e.memory.buffer,base+60,1)[0] = values[8] ?? 0
      e.frame(base,ticks,alpha)
      const data = views()
      if (values[7] > 0) tracks = undefined
      else if (values[7] < 0) return data
      else data.footprints = (tracks ??= footprints())(data.actors,ticks)
      return data
    }
  }
}

export function stickVector(x,z,radius) {
  const distance=Math.hypot(x,z)
  if(distance<=radius*.1) return [0,0]
  const gain=Math.min(1,(distance/radius-.1)/.9)/distance
  return [x*gain,z*gain]
}

export function renderRatio(width,height,dpr,touch,level) {
  // Keep the HUD native. Cap fill cost on dense phone and tablet displays.
  const scale=touch ? Math.min(dpr,2,Math.sqrt(1400000/(width*height))) : dpr
  return scale*(level>=5 ? .8 : 1)
}

// Let everyone in reach speak before repeating.
export function nearbySpeaker(actors, greeted, current = 0) {
  let nearest = 0, limit = 2.5
  for (let id = 1; id <= 3; id++) {
    if (greeted & (1 << id)) continue
    const x = actors[id*4] - actors[0], z = actors[id*4+1] - actors[1]
    const gap = Math.hypot(x,z)
    if (gap >= 2.5) continue
    // Keep a close tie from changing the name as Kevin stops to tap.
    const distance = id === current ? gap - 0.15 : gap
    if (distance < limit) {
      nearest = id
      limit = distance
    }
  }
  return nearest
}
