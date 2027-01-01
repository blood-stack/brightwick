import {edge,yardKinds} from './landmarks.js'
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
    get changed() { return Math.abs(target-1.27)>.00001 },
    pinch(ratio) {
      if(Number.isFinite(ratio) && ratio>0) current=target=Math.max(.28,Math.min(2.6,current/ratio))
    },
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

const families = ['garden','kitchen','fish','tackle','guide','decor','festival','trinkets','rides','camp','daytime','lake','beach','bath','canoe']
const kinds = ['','path','sprout','bloom','vegetable','chair','table','lamp','vase',...yardKinds]

function installWardrobe(e,base,bytes) {
  if(!e.wardrobe_buffer || bytes.length<964 || bytes.length>2097152 || bytes.length%4)
    throw Error('Invalid wardrobe size')
  const words=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const read=offset=>words.getUint32(offset,true)
  let offset=964, count=0
  for(let row=0;row<240;row++){
    if(read(row*4)!==offset || offset+8>bytes.length) throw Error('Invalid wardrobe offset')
    const nv=read(offset), ni=read(offset+4)
    offset+=8+nv*16
    count=(row%6 ? count : 0)+ni
    if(nv>ni || count>9000 || ni%3 || offset+ni*2>bytes.length) throw Error('Invalid wardrobe mesh')
    for(let i=0;i<ni;i++,offset+=2) if(words.getUint16(offset,true)>=nv) throw Error('Invalid wardrobe index')
    if(ni%2)offset+=2
  }
  if(offset!==bytes.length || read(960)!==offset) throw Error('Incomplete wardrobe')
  new Uint8Array(e.memory.buffer,e.wardrobe_buffer(base),bytes.length).set(bytes)
}

export async function owner(bytes,pack,garments) {
  const {instance:{exports:e}} = await WebAssembly.instantiate(bytes)
  e.__wasm_call_ctors?.()
  if (e.version() !== 1 || e.stride() !== 36) throw Error('Unsupported Brightwick ABI')
  const base = e.blood_alloc(e.capacity(),16) >>> 0
  if (!base || e.init(base) !== base) throw Error('Courtyard allocation failed')
  if(garments) installWardrobe(e,base,garments)
  if (pack && e.asset_buffer) {
    const offsets = [0,2478,4854,5814,6066,7308,7644]
    const view = new DataView(pack.buffer,pack.byteOffset,pack.byteLength)
    if (pack.length===28+offsets.at(-1)*36 && offsets.every((n,i)=>view.getUint32(i*4,true)===n)) {
      new Uint8Array(e.memory.buffer,e.asset_buffer(base),pack.length).set(pack)
    } else console.warn('Invalid OpenVFX pack, using original props')
  }
  const header = new Uint32Array(e.memory.buffer,base,16).slice()
  const [version,input,actor,camera,vertex,nv,index,ni,scene,groups,instances,capacity] = header
  if (version !== 1 || groups !== 32 || !nv || !ni || ni%3) throw Error('Invalid courtyard layout')
  const bags=[]
  let tracks, floor=0, room=0, player=0, revision=0, wardrobe=0
  // The original courtyard stays resident when an interior replaces group zero.
  const objects = scene+groups*16
  const original = new Uint32Array(e.memory.buffer,objects,40).slice()
  // The renderer may split merged scenery more finely than the public
  // object table used to extract models and the library's roof and glass.
  function readVisibility() {
    if(!e.visibility_ranges)return null
    const at=e.visibility_ranges(base)
    const count=new Uint32Array(e.memory.buffer,at,1)[0]
    if(count>=512)throw Error('Invalid visibility range count')
    return new Uint32Array(e.memory.buffer,at+4,count).slice()
  }
  const courtyardEnds=readVisibility()
  let visibilityEnds=courtyardEnds
  const props = base + e.capacity() - 184*20
  function allowed(place,x,z) {
    return Number.isInteger(x) && Number.isInteger(z) && Math.abs(x)<edge && Math.abs(z)<edge &&
      Boolean(e.placeable(place,x,z))
  }
  function arrange(place, items, wear, stars=0, variant=0) {
    if (![0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17].includes(place)) throw Error('Unknown village room')
    if (place===15 && ![0,3,15,16].includes(room)) throw Error('Enter town from the courtyard')
    if ([3,16].includes(place) && room!==15 && room!==place) throw Error('Enter from town')
    if (place===17 && room!==7 && room!==17) throw Error('Enter from the bedroom')
    if (place===5 && room!==4 && room!==5) throw Error('Enter the tent from camp')
    if ([6,10,11].includes(place) && room!==2 && room!==place) throw Error('Enter from the hall')
    if ([7,13,14].includes(place) && room!==12 && room!==place && !(place===7 && room===17)) throw Error('Enter from the landing')
    if (place===12 && ![2,7,12,13,14].includes(room)) throw Error('Take the stairs')
    if ([8,9].includes(place) && room!==4 && room!==place) throw Error('Enter from the forest')
    if (place===9 && ![0,1,2].includes(variant)) throw Error('Unknown mine floor')
    const rows = new Int32Array(e.memory.buffer,props,184*5)
    let n=0
    for (const {kind,x,z,turn=0,color=0xffffff} of items) {
      if (!Number.isInteger(x) || !Number.isInteger(z) || Math.abs(x)>=edge || Math.abs(z)>=edge) continue
      rows.set([kinds.indexOf(kind),x,z,turn,color],n*5)
      if (++n===184) break
    }
    if (wear) {
      if (wear.length!==4 || !Array.from(wear).every(id=>Number.isInteger(id) && id>=0 && id<=(garments?18:5))) throw Error('Unknown outfit')
      wardrobe=wear.reduce((code,id,i)=>code | (id<6 ? id << (i*3) : (id-5) << (14+i*4)),0)
    }
    // The renderer caches joint ranges by wardrobe. Bits 12–13 override plush clothing. Imports start at bit 14.
    const plush=place===6 ? 4096 : place===17 ? 8192 : 0
    wardrobe=(wardrobe & ~12288) | (variant===1 ? plush : 0)
    e.arrange(base,place,n,wardrobe,stars & 0x1fffff,variant)
    visibilityEnds=new Uint32Array(e.memory.buffer,scene,1)[0]?readVisibility():courtyardEnds
    if (room!==place) tracks=undefined
    floor=place===9 ? variant : 0
    room=place
    revision++
  }
  function views() {
    const b = e.memory.buffer
    const used = new Uint32Array(b,base+56,1)[0]
    if (used > capacity) throw Error('Instance count exceeds allocation')
    const [path,count] = new Uint32Array(b,base+224,2)
    const counts = new Uint32Array(b,base+20,3)
    const ranges = new Uint32Array(b,scene,groups*4)
    return {room,variant:floor,player,revision,wardrobe,riders:new Int32Array(b,path-8,2),thoughts:new Uint8Array(b,base+252,4),snowTrail:new Float32Array(b,path,count*3), actors:new Float32Array(b,actor,16), camera:new Float32Array(b,camera,16),
      vertices:new Uint8Array(b,vertex,counts[0]*36), indices:new Uint32Array(b,index,counts[2]),
      scene:ranges, visibilityEnds, objects:ranges[0]?new Uint32Array(b,objects,40):original, instances:new Float32Array(b,instances,used*16)}
  }
  return {
    arrange, allowed,
    pauseIdle(mask) { e.pause_idle(base,mask) },
    carry(child) {
      if(![2,3].includes(child) || !e.carry(base,child)) return false
      bags[child]??=this.model('rides',child)
      return true
    },
    position() {
      const start=e.position(base)
      const [x,z,yaw]=new Float32Array(e.memory.buffer,start,3)
      return room===9 ? {room,x,z,yaw,variant:floor} : {room,x,z,yaw}
    },
    occupants() {
      const start=e.position(base)
      const values=new Float32Array(e.memory.buffer,start+12,15)
      return Array.from({length:5},(_,i)=>({x:values[i*3],z:values[i*3+1],radius:values[i*3+2]}))
    },
    resume(place) {
      return place?.room===room && (room!==9 || place.variant===floor) && [place.x,place.z,place.yaw].every(Number.isFinite)
        && Boolean(e.resume_walk(base,place.x,place.z,place.yaw))
    },
    model(family,id,turn=0,color=0xffffff) {
      if (!Number.isInteger(id) || id<0 || id>255) throw Error('Invalid model index')
      const start=e.model(base,families.indexOf(family),id,turn,color)
      if (!start) throw Error('Unknown model '+family+' '+id)
      const b=e.memory.buffer
      const [nv,ni]=new Uint32Array(b,start,2)
      return {
        vertices:new Uint8Array(b,start+8,nv*36).slice(),
        indices:new Uint32Array(b,start+8+nv*36,ni).slice()
      }
    },
    turn(yaw,tilt=0) {
      if(!Number.isFinite(yaw) || !Number.isFinite(tilt)) throw Error('Invalid camera angle')
      e.aim(base,yaw%(Math.PI*2),tilt,0)
    },
    home() { e.aim(base,0,0,1) },
    reset() {
      e.reset(base)
      tracks=undefined
      if(room) arrange(0,[])
    },
    select(id) {
      if (![0,1,2,3].includes(id)) throw Error('Unknown walker')
      if (id !== player) e.select_player(base,id)
      player = id
    },
    frame(values,ticks,alpha) {
      new Float32Array(e.memory.buffer,input,6).set(values.slice(0,6))
      // The ABI frames the whole scene at this aspect, then crops to `input[4]`.
      new Float32Array(e.memory.buffer,base+256,1)[0] = values[10] ?? 0
      new Int32Array(e.memory.buffer,input+24,1)[0] = values[6]
      new Int32Array(e.memory.buffer,input+28,1)[0] = values[7] ?? 0
      new Int32Array(e.memory.buffer,base+60,1)[0] = values[8] ?? 0
      e.frame(base,ticks,alpha)
      const data = views()
      const stage=values[7]??0
      data.focusMask=stage<0 ? (1<<player)|(1<<(-stage%4)) : stage===10 ? 15 : 1<<player
      data.ensemble=stage===10
      data.staged=data.ensemble || (values[7]>0 && values[7]<=6)
      if(!room && !data.staged && ![7,9].includes(values[7]) && !values[9]) {
        const {instances,scene,riders}=data
        for(let parent=0;parent<2;parent++){
          const child=riders[parent]
          if(!child) continue
          const torso=scene[34]*16+parent*96
          const matrix=instances.slice(torso,torso+16)
          matrix[13]-=parent*.05
          data.parts??=[]
          data.parts.push({mesh:bags[child],matrix,child})
          // Collapse the walker and contact shadow without changing batch offsets.
          const first=scene[34]*16+child*96
          instances.fill(0,first,first+96)
          const shadow=(scene[26]+scene[27]-scene[23]-4+child)*16
          instances.fill(0,shadow,shadow+16)
        }
      }
      if (data.ensemble || values[7]===5 || values[7]===6) return data // Staging leaves tracks intact.
      if (![0,4,6,8,15].includes(room) || (values[7] > 0 && values[7] <= 4)) tracks = undefined
      else if (values[7] < 0) return data
      else data.footprints = (tracks ??= footprints())(data.actors,ticks,data.riders)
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

// Let everyone in reach speak before repeating.
export function nearbySpeaker(actors, greeted, current = 0, player = 0) {
  let nearest = player, limit = 2.5
  for (let id = 0; id <= 3; id++) {
    if (id === player || greeted & (1 << id)) continue
    const x = actors[id*4] - actors[player*4], z = actors[id*4+1] - actors[player*4+1]
    const gap = Math.hypot(x,z)
    if (gap >= 2.5) continue
    // Keep a close tie from changing the name as the player stops to tap.
    const distance = id === current ? gap - 0.15 : gap
    if (distance < limit) {
      nearest = id
      limit = distance
    }
  }
  return nearest
}
