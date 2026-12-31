import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as beach from '../web/beach.js'
import {catalog as lake} from '../web/star-lake.js'
import {FISH} from '../web/fishing.js'
import {route} from '../web/adventures.js'
import {owner} from '../web/runtime.js'
import {progress} from '../web/village-state.js'
import {modules} from '../web/village.js'
import {open as inventory} from '../web/inventory.js'

let saved=JSON.stringify({version:1,layout:5,fishing:{total:9},lake:{total:4}})
const load=()=>progress({getItem:()=>saved,setItem:(_,v)=>saved=v},modules)
const data=load(),state=data.beach
assert.deepEqual(state.shells,[0,0,0,0,0])
assert.equal(beach.catalog.length,6)
assert.equal(new Set([...FISH,...lake,...beach.catalog].map(f=>f.name)).size,18)
const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
game.arrange(15,[])
game.arrange(16,[])
const stand=(x,z)=>game.resume({room:16,x,z,yaw:0})
assert.ok(stand(0,-8.5)&&stand(9,2.6)&&stand(-5,6.6))
assert.ok(!stand(-5,7.2)&&!stand(-3,4)&&!stand(0,6))
assert.ok(stand(-5,5))
const walk=game.frame([0,0,0,0,1.6,1.27,0],0,1)
const approach={...walk,actors:walk.actors.slice(),instances:walk.instances.slice()}
beach.draw(approach,{state,model:game.model})
assert.equal(approach.actors[0],-5)
assert.ok(approach.actors[4]<-5.6&&approach.actors[8]>-4.4)
assert.equal(walk.actors[4],-5)
for(let i=0;i<11;i++)assert.ok(game.model('beach',i).indices.length)
assert.deepEqual([5,6.4].map(z=>beach.target(-5,z)),[0,1])
assert.equal(route(16,-5,6).action,'fish')
const draw=revision=>{
  const frame={revision,parts:[]}
  beach.draw(frame,{state,model:game.model})
  return frame.parts.length
}
assert.equal(draw(1),8)
for(const [spot,{x,z}] of beach.spots.entries()){
  assert.ok(stand(x,z))
  assert.equal(route(16,x,z).action,'shell')
  assert.equal(beach.target(x,z),spot)
  beach.open({action:'shell',state,target:spot,save:()=>data.save(),close(){}})
  assert.equal(route(16,x,z),null)
  assert.equal(draw(1),7-spot)
}
assert.ok(state.shells.every(n=>n>0))
assert.equal(draw(3),8)
assert.deepEqual(load().beach,state)
const action={kind:'catch',species:5,bank:1,grams:720,castId:1}
for(const bad of [null,{}, {kind:'shell',spot:8},{kind:'shell',spot:.5},{...action,bank:0},
  {...action,species:6},{...action,castId:0},{...action,grams:10000}]){
  const before=structuredClone(state)
  assert.equal(beach.apply(state,bad),false)
  assert.deepEqual(state,before)
}
assert.ok(beach.apply(state,action))
state.shells[0]=1000000
assert.ok(beach.apply(state,{kind:'shell',spot:0}))
data.save()
const again=load()
assert.deepEqual(again.beach,state)
assert.equal(again.beach.total,1)
assert.deepEqual(again.beach.catches,[{kind:5,grams:720}])
assert.equal(again.lake.total,4)
assert.equal(again.fishing.total,9)
const root={}
inventory({root,village:again})
assert.match(root.innerHTML,/1000001/)

// Exercise the same cast, tension and model path as the in-game panel.
function panel(){
  const nodes=new Map()
  return {
    style:{},dataset:{},options:[{},{}],selectedIndex:0,
    getAttribute(key){return this[key]},
    setAttribute(key,value){this[key]=String(value);if(key==='data-phase')this.dataset.phase=value},
    addEventListener(type,fn){this[type]=fn},
    querySelector(selector){
      if(!nodes.has(selector))nodes.set(selector,panel())
      return nodes.get(selector)
    }
  }
}
for(const actor of [0,1,2,3,'shared']){
  const shared=actor==='shared',leader=shared?3:actor
  game.select(leader)
  const root=panel(),bank=leader%2,bag={fish:0},state=beach.restore()
  let saves=0
  let proposal
  const rod=beach.open({root,shared,castPhase(){},async catchSink(result){
    proposal=result
    return false
  },action:'fish',leader,bank,bag,state,model:game.model,
    elapsed:()=>0,save(){saves++}})
  function drawCast(){
    const [x,z,yaw]=rod.pose()
    const f=game.frame([x,z,0,yaw,1.6,1.27,0,6],0,1)
    const frame={...f,instances:f.instances.slice(),actors:f.actors.slice()}
    rod.view(frame,390,844)
    assert.ok(frame.instances.every(Number.isFinite))
    for(let i=0;i<4;i++){
      assert.ok(Math.abs(frame.actors[i*4]+5)<1.3)
      assert.ok(frame.actors[i*4+1]>3&&frame.actors[i*4+1]<7)
    }
    return frame.parts
  }
  drawCast()
  const press=()=>rod.key({type:'keydown',code:'Space'})
  press()
  for(let t=0;t<20000&&!bag.fish&&!proposal;t+=100){
    rod.frame(t)
    const tension=Number(root.querySelector('.fw-tension-track')['aria-valuenow'])
    if(root.dataset.phase==='bite'||tension<40&&root.dataset.phase==='reel')press()
    if(tension>76)rod.key({type:'keyup',code:'Space'})
  }
  if(shared){
    await Promise.resolve()
    await Promise.resolve()
    assert.equal(proposal.kind,bank)
    assert.equal(saves,0)
    assert.equal(bag.fish,0)
    assert.deepEqual(state,beach.restore())
    rod.dispose()
    continue
  }
  assert.equal(saves,1)
  assert.equal(bag.fish,1)
  assert.equal(state.catches[0].kind,bank)
  assert.deepEqual(drawCast()[0].mesh,game.model('beach',bank+5))
  rod.dispose()
}

// The host owns shared rewards. Rejected requests never fall back to a local grant.
const sharedState=beach.restore()
let requests=0
beach.open({action:'shell',shared:true,target:1,state:sharedState,close(){},
  send:async(kind,payload)=>{
    assert.equal(kind,'shell')
    assert.deepEqual(payload,{spot:1})
    requests++
    return false
  },save:()=>assert.fail('shared pickup wrote a local reward')})
await Promise.resolve()
assert.equal(requests,1)
assert.deepEqual(sharedState,beach.restore())

console.log('Beach visits, inventory, saves, walking bounds and four leaders landing ocean fish passed')
