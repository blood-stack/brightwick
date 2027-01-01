import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {route} from '../web/adventures.js'
import {progress} from '../web/village-state.js'
import {estateSpace,migratePlace} from '../web/estate.js'
import {validPlace} from '../scripts/adventure-host.mjs'

const bytes=readFileSync(new URL('../web/brightwick.wasm',import.meta.url))
const drawing=(x,z)=>({room:11,x,z,yaw:0})
const displaced=[drawing(-3.43,-1.12),drawing(-2.6,-2.27),drawing(3.55,.55),
  drawing(2.88,-2.13),drawing(2.32,-2.11),drawing(2.38,-.65)]
const mat={...drawing(-3,1),yaw:Math.PI/2}
function restored(layout,place){
  let saved=JSON.stringify({version:1,layout,actor:3,place,bag:{meal:4}})
  const storage={getItem:()=>saved,setItem:(_,value)=>{saved=value}}
  const data=progress(storage,{})
  assert.equal(data.actor,3)
  assert.equal(data.bag.meal,4)
  assert.ok(data.save())
  return progress(storage,{}).place
}
for(const place of displaced){
  assert.equal(validPlace(place),false,'never migrate a network position')
  assert.deepEqual(migratePlace(place),mat)
  for(const layout of [4,5])assert.deepEqual(restored(layout,place),mat)
}
for(const p of [drawing(-2.38,-.65),drawing(0,.15),drawing(-4.3,1),drawing(0,-2.3)]){
  assert.equal(migratePlace(p),p)
  assert.deepEqual(restored(5,p),p)
}
for(const p of [drawing(0,-3.1),drawing(4,3),{...displaced[0],yaw:4},{...displaced[0],variant:2}]){
  assert.equal(migratePlace(p),p,'never rescue an invalid legacy position')
  assert.equal(restored(5,p),null)
}
assert.ok(estateSpace(11,0,-2.4105),'float allowance at the hearth')
assert.ok(!estateSpace(11,0,-2.412))
// The host's 1 mm allowance must not strand a formerly valid local save.
const tolerance=drawing(2.88,-1.4205)
assert.ok(validPlace(tolerance))
assert.deepEqual(restored(5,tolerance),mat)
// Old saves can land exactly on a new edge. Keep every position Wasm can resume.
const edges=await owner(bytes)
edges.arrange(2,[])
edges.arrange(11,[])
for(const p of [drawing(-4.47,-.5),drawing(-4.23,-.32),drawing(2.32,-1.51),
  drawing(2.32,-1.509999),drawing(2.37,-1.21),drawing(3.59,-2.13)]){
  const expected=edges.resume(p)?p:mat
  assert.deepEqual(restored(5,p),expected)
  assert.ok(edges.resume(migratePlace(p)))
}
for(let id=0;id<4;id++){
  const game=await owner(bytes)
  game.select(id)
  const enter=r=>game.arrange(r,[])
  function walk(x,z){
    for(let i=0;i<140;i++){
      const p=game.position()
      assert.ok(validPlace(p),JSON.stringify(p))
      const d=Math.hypot(x-p.x,z-p.z)
      if(d<.19)return
      game.frame([(x-p.x)/d,(z-p.z)/d,0,0,1.6,1.27,0],d<.5?1:5,1)
    }
    assert.fail(JSON.stringify([game.position(),x,z]))
  }
  const gate=r=>{
    const p=game.position()
    assert.equal(route(p.room,p.x,p.z)?.room,r,JSON.stringify(p))
    enter(r)
    const q=game.position()
    assert.ok(validPlace(q)&&game.resume(q))
    assert.equal(route(r,q.x,q.z)?.room,undefined)
    game.select((id+1)%4)
    assert.deepEqual(game.position(),q)
    game.select(id)
  }
  enter(2)
  for(const [s,r] of [[-1,10],[1,11]]){
    walk(4.4*s,2.8);gate(r)
    if(r===11){
      assert.ok(Math.abs(game.position().x+3)<.001 && game.position().z===1)
      for(const p of [...displaced,tolerance,drawing(0,-3.1),drawing(4,3)])assert.equal(game.resume(p),false)
      assert.ok(game.resume(mat))
      walk(0,.15);walk(0,-2.26);walk(1.55,.15);walk(-1.55,.15);walk(-3,1)
      const f=game.frame([0,0,0,0,390/844,1.27,0],0,1)
      assert.equal(f.objects[1],f.scene[1])
      assert.ok(!f.objects[2] && f.visibilityEnds.length>=9)
      assert.ok(f.vertices.length/36<=250000 && f.indices.length<=600000)
    }
    walk(-4.3*s,1);gate(2)
    if(r===11)assert.ok(Math.abs(game.position().x-3)<.001 && Math.abs(game.position().z-2.8)<.001)
  }
  walk(0,2.8);walk(0,-2.8);walk(.85,-3);gate(12)
  for(const [s,r] of [[-1,13],[1,7]]){
    walk(s*4.4,1);gate(r)
    if(r===13){
      const before=game.position()
      game.arrange(13,[],undefined,0,3)
      const reading=game.frame([0,0,0,0,1.6,1.27,0,10],0,1)
      assert.ok(reading.ensemble && reading.objects[3]>reading.objects[2] && !reading.objects[4])
      enter(13)
      assert.deepEqual(game.position(),before)
    }
    walk(-s*4.3,1);gate(12)
  }
  walk(0,1);walk(0,-2.52);gate(14)
  walk(0,3.35);gate(12)
  walk(0,3.35);gate(2)
  walk(0,3.4)
  enter(0)
  assert.ok(game.resume({room:0,x:14,z:1,yaw:0}))
  walk(17,1)
  assert.equal(route(0,game.position().x,game.position().z)?.room,15)
  enter(15)
  walk(0,0)
  walk(0,-3.15)
  assert.equal(route(15,game.position().x,game.position().z)?.room,3)
  enter(3)
  walk(0,3.35)
  gate(15)
  walk(0,0)
  walk(-9.2,0)
  assert.equal(route(15,game.position().x,game.position().z)?.room,0)
  enter(0)
  assert.equal(game.position().x,16)
  assert.equal(game.position().z,1)
}
console.log('Walked the estate and eastern town with every leader')

// Village views share the same lens on desktop and touch screens.
const square=await owner(bytes)
for(const [w,h,zoom=1] of [[1200,740],[320,568],[568,320],[740,740,1.2],[900,740,1.2],[240,568,1.2],[426,320,1.2]]){
  const m=square.frame([0,0,0,0,w/h,1.27/zoom,0],0,1).camera
  assert.ok(m[0]*9.54<.97,'both wings at '+w)
  assert.ok(m[5]*8.75-m[9]*9.74+m[13]<.95,'chimney pots at '+w)
  assert.ok(m[9]*3+m[13]>-.71,'walker above the controls at '+w)
}
