import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {route} from '../web/adventures.js'
import {activityAt} from '../web/village-state.js'
import {validPlace} from '../scripts/adventure-host.mjs'

const bytes=readFileSync(new URL('../web/brightwick.wasm',import.meta.url))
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
    walk(-4.3*s,1);gate(2)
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
  assert.ok(game.resume({room:0,x:3,z:14,yaw:0}))
  for(const [x,z] of [[3,18],[3,25.5],[6,25.5],[3,25.5],[3,14]]){
    walk(x,z)
    if(x===6){
      const p=game.position()
      assert.equal(activityAt(0,p.x,p.z),'enter-boutique')
      enter(3);enter(0)
    }
  }
}
console.log('Walked the estate and southern path with every leader')

// Village views share the same lens on desktop and touch screens.
const square=await owner(bytes)
for(const [w,h,zoom=1] of [[1200,740],[320,568],[568,320],[740,740,1.2],[900,740,1.2],[240,568,1.2],[426,320,1.2]]){
  const m=square.frame([0,0,0,0,w/h,1.27/zoom,0],0,1).camera
  assert.ok(m[0]*9.54<.97,'both wings at '+w)
  assert.ok(m[5]*8.75-m[9]*9.74+m[13]<.95,'chimney pots at '+w)
  assert.ok(m[9]*3+m[13]>-.71,'walker above the controls at '+w)
}
