import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {progress} from '../web/village-state.js'
import {owner} from '../web/runtime.js'
import {route} from '../web/adventures.js'
import {estateSpace,migratePlace} from '../web/estate.js'
import {validPlace} from '../scripts/adventure-host.mjs'

const obstacles=[[0,-6],[-7,-6],[7,-6],[7,5],[-3,3],[3,-3]]
const bytes=readFileSync(new URL('../web/brightwick.wasm',import.meta.url))
for(let id=0;id<4;id++){
  const game=await owner(bytes)
  game.select(id)
  function walk(x,z){
    for(let i=0;i<140;i++){
      const p=game.position()
      assert.ok(validPlace(p),JSON.stringify(p))
      const d=Math.hypot(x-p.x,z-p.z)
      if(d<.18)return
      game.frame([(x-p.x)/d,(z-p.z)/d,0,0,1.6,1.27,0],d<.5?1:5,1)
    }
    assert.fail(JSON.stringify({id,at:game.position(),x,z}))
  }
  function enter(room){
    const p=game.position()
    assert.equal(route(p.room,p.x,p.z)?.room,room)
    game.arrange(room,[])
    assert.equal(game.position().room,room)
  }
  assert.ok(game.resume({room:0,x:14,z:1,yaw:0}))
  walk(17,1)
  enter(15)
  for(const [x,z] of obstacles)assert.ok(!game.resume({room:15,x,z,yaw:0}))
  walk(0,0)
  walk(0,9.2)
  assert.equal(route(15,game.position().x,game.position().z)?.room,16)
  walk(0,-3.25)
  enter(3)
  walk(0,3.35)
  enter(15)
  assert.ok(Math.abs(game.position().z+2.4)<.001)
  walk(0,0)
  walk(-9.2,0)
  enter(0)
  assert.equal(game.position().x,16)
  assert.ok(!game.resume({room:0,x:3,z:21,yaw:0}),'old lane still walkable')
  assert.ok(game.resume({room:0,x:-10,z:12,yaw:0}))
}
for(let x=-18;x<=18;x+=.25)
  for(let z=17.741;z<29;z+=.25)assert.ok(!estateSpace(0,x,z),JSON.stringify({x,z}))
for(const [x,z] of [[3,18.1],[3,25],[8,27]]){
  const p={room:0,x,z,yaw:1}
  const saved=JSON.stringify({version:1,layout:4,place:p,actor:3,bag:{fish:4}})
  const data=progress({getItem:()=>saved},{})
  assert.deepEqual(migratePlace(p),{room:0,x:0,z:-4,yaw:0})
  assert.deepEqual(data.place,migratePlace(p))
  assert.equal(data.actor,3)
  assert.equal(data.bag.fish,4)
  // 3.6.0 saves already use layout 5 and could stand in the removed lane.
  const current=progress({getItem:()=>saved.replace('"layout":4','"layout":5')},{})
  assert.deepEqual(current.place,migratePlace(p))
  assert.equal(current.bag.fish,4)
}
for(const [x,z] of obstacles)
  assert.ok(!estateSpace(15,x,z),JSON.stringify({x,z}))
console.log('Town round trips, boundaries and legacy saves passed')
