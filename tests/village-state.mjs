import assert from 'node:assert/strict'
import * as paving from '../web/paving.js'
import {frameActivity, anchor, modelAt} from '../web/scene.js'
import {progress, groundCell, groundPoint, activityAt} from '../web/village-state.js'

const modules = {fishing:{restore: raw => ({caught: Number.isSafeInteger(raw?.caught) ? raw.caught : 0})}}
const storage = { getItem(key){ return this[key] }, setItem(key, value){ this[key] = value } }
const first = progress(storage,modules)
assert.equal(first.actor,0)
assert.deepEqual(first.bag,{flower:0,vegetable:0,fish:0,meal:0})
first.actor = 3
first.fishing.caught = 2
first.bag.fish = 2
assert.ok(first.save())
const again = progress(storage,modules)
assert.equal(again.actor,3)
assert.equal(again.fishing.caught,2)
assert.equal(again.bag.fish,2)
const key = 'brightwick.village'
const tiles=[{x:0,z:10,color:0xd9a45f,turn:3},{x:-1,z:9,color:0x3f6b57},{x:3,z:10,color:0xd9a45f}]
storage[key]=JSON.stringify({version:1,actor:2,paving:{tiles}})
const moved=progress(storage,{paving})
assert.deepEqual(moved.paving.tiles,[{...tiles[0],z:-2},{...tiles[1],z:-3},tiles[2]])
assert.ok(moved.save())
assert.equal(moved.actor,2)
assert.deepEqual(progress(storage,{paving}).paving.tiles,moved.paving.tiles)
storage[key]=JSON.stringify({version:1,layout:2,paving:{tiles}})
assert.deepEqual(progress(storage,{paving}).paving.tiles,[tiles[2]],'do not move invalid tiles in new saves')
for(const bad of ['{', 'false', 'null', '[]','{"version":1,"actor":-1,"bag":{"fish":3.5,"meal":-2},"fishing":"e"}']) {
  storage[key]=bad
  const clean=progress(storage,modules)
  assert.equal(clean.actor,0)
  assert.equal(clean.bag.meal,0)
  assert.equal(clean.bag.fish,0)
  assert.equal(clean.fishing.caught,0)
}
storage[key]='{"version":2,"actor":2}'
assert.equal(progress(storage,modules).save(),false)
assert.equal(storage[key],'{"version":2,"actor":2}')
const blocked=progress({getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}},modules)
blocked.bag.flower++
assert.equal(blocked.save(),false)
assert.equal(blocked.bag.flower,1)
const camera=[.2,.02,0,0,0,1,0,0,.1,-.3,1,0,.1,.1,0,1]
assert.deepEqual(groundCell(camera,.7,-.46),[2,2])
assert.equal(groundCell(Array(16).fill(0),0,0),null)
assert.equal(activityAt(0,-7,-4),'enter-greenhouse')
assert.equal(activityAt(0,0,-5),'enter-house')
assert.equal(activityAt(0,3.1,3),'fishing')
assert.equal(activityAt(0,0,3),null)
assert.equal(activityAt(1,-2,1),'greenhouse')
assert.equal(activityAt(2,-3,-2),'cooking')
assert.equal(activityAt(0,7,-4.4),'enter-boutique')
assert.equal(activityAt(3,0,.3),'boutique')
assert.equal(activityAt(3,3.05,-1),'boutique')
for(const room of [1,2,3]) assert.equal(activityAt(room,0,3),'exit')
console.log('Village saves, projection and activities passed')

for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[1366,768]]) {
  const m=new Float32Array(16)
  const px=frameActivity(m,width,height,[0,.63,-1],[6.4,4.1],{top:40,bottom:106})
  const spots=[]
  for(const z of [-2,0]) for(const x of [-2,0,2]) {
    const node={style:{}}
    anchor(node,m,x,.61,z)
    const u=parseFloat(node.style.left)*width/100, v=parseFloat(node.style.top)*height/100
    assert.ok(u>=25 && u<=width-25 && v>=45 && v<=height-115)
    for(const [a,b] of spots) assert.ok(Math.hypot(u-a,v-b)>45)
    spots.push([u,v])
  }
  assert.ok(px>35)
  assert.ok(m.every(Number.isFinite))
}
console.log('3D activity framing and direct touch targets passed')

const point=modelAt('can',2,1,-1,.8,Math.PI,Math.PI/2)
const t=point.matrix
assert.equal(point.mesh,'can')
assert.deepEqual([...t.slice(12)],[2,1,-1,1])
assert.ok(Math.abs(t[0])<1e-5 && Math.abs(t[1]-.8)<1e-5)
assert.ok(Math.abs(t[4]-.8)<1e-5 && Math.abs(t[10]+.8)<1e-5)

for(const yaw of [0,.4,-.7]){
  const m=new Float32Array(16)
  frameActivity(m,568,320,[5.61,.52,3],[6.16,4.68],{right:160,tilt:.92,yaw})
  const x=6.63,z=2.82,y=.024
  const hit=groundPoint(m,m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],y)
  assert.ok(Math.hypot(hit[0]-x,hit[1]-z)<.00001,'aim at a point on the water without rounding')
}

// Only confirmed restarts retire this tab. A late pagehide must never undo
// a reset or overwrite a different tab's village.
const local={...storage,[key]:undefined,other:'unrelated','brightwick.quality':'Epic'}
const run=progress(local,modules)
run.actor=1
run.fishing.caught=8
run.place={room:2,x:1.5,z:-1.1,yaw:2.8}
assert.equal(run.save(),true)
const stale=progress(local,modules)
assert.deepEqual(stale.place,run.place,'retain a safe walk checkpoint')
run.fishing.caught++
assert.equal(run.save(),true)
assert.equal(stale.save(),false,'do not replace a later autosave')
assert.equal(stale.restart(),false,'stale confirmation cannot erase later progress')
let writes=0
local.setItem=(k,v)=>{ writes++; local[k]=v }
assert.ok(run.save())
assert.ok(run.save())
assert.equal(writes,0,'unchanged snapshots need no storage writes')
const beforeRestart=local[key]
assert.equal(JSON.parse(beforeRestart).fishing.caught,9)
local.setItem=()=>{throw Error('quota exceeded')}
assert.equal(run.restart(),false)
assert.equal(local[key],beforeRestart)
local.setItem=storage.setItem
assert.equal(run.save(),true)
assert.equal(run.restart(),true)
assert.equal(run.save(),false,'old page cannot resurrect the village')
assert.equal(local.other,'unrelated')
assert.equal(local['brightwick.quality'],'Epic')
const fresh=progress(local,modules)
assert.equal(fresh.actor,0)
assert.equal(fresh.fishing.caught,0)
assert.equal(fresh.place,null)
for(const place of [{room:1,x:3,z:null,yaw:1},{room:9,x:0,z:0,yaw:0},{room:1,x:13,z:0,yaw:0},
  {room:0,x:1,z:1,yaw:'bad'},false,'bad',[]]) {
  local[key]=JSON.stringify({version:1,place})
  assert.equal(progress(local,modules).place,null)
}
local[key]='{"version":3,"actor":1}'
assert.equal(progress(local,modules).restart(),false)
assert.equal(local[key],'{"version":3,"actor":1}')
local[key]='{"version":1,"layout":4,"actor":1}'
assert.equal(progress(local,modules).save(),false,'preserve a later layout')
assert.equal(progress(local,modules).restart(),false)
assert.equal(local[key],'{"version":1,"layout":4,"actor":1}')
assert.equal(blocked.restart(),false)
console.log('Autosave checkpoint, stale tab protection, restart isolation and blocked storage passed')

const displaced=[
  {x:-10,z:4,color:0xd9a45f,turn:3},
  {x:-10,z:5,color:0x3f6b57},
  {x:9,z:-1,color:0x7c8792},
  {x:-2,z:4,color:0x8a5570}
]
storage[key]=JSON.stringify({version:1,layout:2,paving:{tiles:displaced}})
const village=progress(storage,{paving})
assert.equal(village.layout,3)
assert.equal(village.paving.tiles.length,displaced.length)
assert.ok(village.paving.tiles.some(t=>t.color===0xd9a45f && t.turn===3 && (t.x!==-10 || t.z!==4)))
assert.deepEqual(village.paving.tiles.find(t=>t.color===0x8a5570),displaced.at(-1))
assert.equal(new Set(village.paving.tiles.map(t=>t.x+','+t.z)).size,displaced.length)
village.place={room:0,x:16,z:-16,yaw:.3}
assert.ok(village.save())
const larger=progress(storage,{paving})
assert.deepEqual(larger.place,village.place)
assert.deepEqual(larger.paving.tiles,village.paving.tiles)
console.log('Expanded village saves, displaced tiles and garden checkpoints passed')

// Even if every nearby legal tile was painted, keep the displaced stone.
const dense=[]
for (let z=0;z<=8;z++) for(let x=-11;x<=-6;x++) {
  if (x===-9 && z===4) continue
  dense.push({x,z,color:0x3f6b57})
}
dense.push({x:-9,z:4,color:0xd9a45f,turn:2})
storage[key]=JSON.stringify({version:1,layout:2,paving:{tiles:dense}})
const kept=progress(storage,{paving}).paving.tiles
assert.equal(kept.length,dense.length)
assert.equal(kept.find(t=>t.color===0xd9a45f)?.turn,2)
