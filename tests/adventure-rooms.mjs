import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {route,parent,onTrail} from '../web/adventures.js'
import {validPlace} from '../scripts/adventure-host.mjs'
import {progress} from '../web/village-state.js'
import {owner} from '../web/runtime.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const frame=(ticks=0,x=0,z=0)=>game.frame([x,z,0,0,1.6,1.27,0],ticks,1)
const arrange=(room,variant=0)=>game.arrange(room,room===2?[{kind:'chair',x:1,z:-2}]:[],undefined,0,variant)
function walk(x,z){
  for(let i=0;i<80;i++){
    const p=game.position(), dx=x-p.x, dz=z-p.z
    if(Math.hypot(dx,dz)<.2) return
    frame(6,dx,dz)
  }
  assert.fail('Blocked route to '+[x,z])
}
for(let id=0;id<4;id++){
  game.select(id)
  const visit=(room,x,z)=>{
    arrange(room)
    const d=frame(),p=game.position()
    assert.equal(d.room,room)
    assert.ok(Math.hypot(p.x-x,p.z-z)<.001,JSON.stringify(p))
    assert.equal(validPlace(p),true)
    assert.equal(onTrail(room),false)
    if(room>=15){
      assert.ok(d.scene[0] && d.scene[1])
      assert.equal(d.scene[27],4)
      for(let j=0;j<24;j++)assert.equal(d.scene[35+j*4],1)
      assert.ok(game.resume(p))
      assert.ok(!game.resume({...p,x:room===17?4.7:10.1}))
      assert.equal(validPlace({...p,z:room===17?3.7:10.1}),false)
      const load=progress({getItem:()=>JSON.stringify({version:1,layout:5,place:p,trail:p})},{})
      assert.deepEqual(load.place,p)
      assert.equal(load.trail,null)
    }
  }
  visit(15,-8.5,0)
  assert.equal(route(0,17,1)?.room,15)
  assert.equal(route(15,0,-4)?.room,3)
  visit(3,0,2.85)
  assert.equal(parent(3),15)
  visit(15,0,-2.4)
  assert.equal(route(15,0,9.2)?.room,16)
  visit(16,0,-8.5)
  assert.equal(route(16,0,-9.2)?.room,15)
  assert.equal(parent(16),15)
  visit(15,0,8)
  assert.equal(route(15,-9.2,0)?.room,0)
  visit(0,16,1)
  assert.throws(()=>arrange(16))
  assert.throws(()=>arrange(17))
  arrange(2)
  arrange(12)
  visit(7,-3,1)
  assert.equal(route(7,4.3,1)?.room,17)
  visit(17,-3,1)
  assert.equal(parent(17),7)
  assert.equal(route(17,-4.3,1)?.room,7)
  visit(7,3,1)
  arrange(12)
  arrange(2)
  arrange(0)
  game.reset()
}
for(const room of [6,7,8,9]) assert.throws(()=>arrange(room))
for(let id=0;id<4;id++){
  game.select(id)
  for(const [room,parent,x,z] of [[6,2,-.75,-3],[7,12,4.4,1],[8,4,10,0],[9,4,2,-9]]){
    const home=frame().actors.slice()
    if(parent===12)arrange(2)
    arrange(parent,1)
    if(parent===2) walk(0,-3)
    else if(room===8){
      walk(7,1)
      walk(8,1)
    } else if(parent===4)walk(2,-5)
    walk(x,z)
    arrange(room)
    const d=frame()
    assert.equal(d.room,room)
    assert.equal(d.scene.length,128)
    assert.ok(d.scene[0] && d.scene[1])
    assert.equal(d.scene[27],4)
    for(let i=0;i<4;i++){
      const shadow=(d.scene[26]+i)*16
      assert.equal(d.instances[shadow+12],d.actors[i*4])
      assert.equal(d.instances[shadow+14],d.actors[i*4+1])
      for(let j=0;j<6;j++) assert.equal(d.scene[35+i*24+j*4],1)
    }
    const entry=game.position()
    assert.equal(entry.x,room===7?-3:0)
    assert.ok(Math.abs(entry.z-(room===7?1:2.85))<.001)
    assert.equal(game.resume({...entry,x:17}),false)
    assert.deepEqual(game.position(),entry)
    frame(6,0,-1)
    assert.ok(game.position().z<entry.z)
    assert.ok(game.resume(entry))
    if(room===9){
      for(const floor of [1,2,0]){
        arrange(9,floor)
        assert.equal(frame().variant,floor)
        assert.equal(game.position().variant,floor)
        assert.equal(game.resume({...entry,variant:(floor+1)%3}),false)
      }
      assert.throws(()=>arrange(9,3))
    }
    arrange(parent,1)
    const [rx,rz]=room===6?[-.54,-1.96]:room===7?[3,1]:[x,z]
    assert.ok(Math.abs(game.position().x-rx)<.001)
    assert.ok(Math.abs(game.position().z-rz)<.001)
    if(parent===4) assert.ok(game.resume({room:4,x:0,z:11,yaw:0}),'edge checkpoint fits companions facing inward')
    if(parent===2) assert.equal(game.resume({room:2,x:1,z:-2,yaw:0}),false)
    arrange(0)
    assert.deepEqual(frame().actors,home)
  }
}
for(const [family,count] of [['daytime',2],['lake',6],['beach',11],['bath',5],['canoe',5]]){
  for(let id=0;id<count;id++) assert.ok(game.model(family,id).indices.length)
  assert.throws(()=>game.model(family,count))
}
game.select(0)
game.pauseIdle(15)
const idle=frame().actors.slice()
for(let i=0;i<30;i++) frame(6,-1,0)
assert.notEqual(frame().actors[0],idle[0])
assert.deepEqual(frame().actors.slice(4),idle.slice(4))
game.pauseIdle(0)
for(let i=0;i<30;i++) frame(6)
assert.notDeepEqual(frame().actors.slice(4),idle.slice(4))
console.log('🏡 Seven adventure rooms, family returns, mine floors and idle controls passed')
