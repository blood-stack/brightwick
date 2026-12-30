import './camp-detail.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const loose=game.model('camp',26)
assert.ok(loose.indices.length>0 && loose.indices.length<game.model('camp',7).indices.length)
const frame=()=>game.frame([0,0,0,0,1.6,1.27,0],0,1)
for(let id=0;id<4;id++){
  game.select(id)
  const village=frame().actors.slice()
  game.arrange(4,[])
  const hike=frame()
  assert.equal(hike.scene[27],4)
  assert.equal(hike.room,4)
  assert.equal(hike.actors[id*4+1],8)
  assert.ok(!game.resume({room:4,x:3,z:0,yaw:0}))
  assert.ok(game.resume({room:4,x:id%2?-7:7,z:-5,yaw:Math.PI}))
  for(let j=0;j<4;j++){
    game.select(j)
    assert.equal(frame().actors[j*4+1],-5)
  }
  for(let i=0;i<22;i++) assert.ok(game.model('camp',i).indices.length)
  game.arrange(0,[])
  assert.deepEqual(frame().actors,village)
}

for(const side of [-1,1]){
  game.arrange(4,[],undefined,0,side)
  const x=side*7
  for(const [a,z] of [[x,-6],[x,-7.24],[x+2.5,-8.4]]){
    assert.equal(game.resume({room:4,x:a,z,yaw:0}),false,'solid fire ring, bench and tent')
  }
  assert.ok(game.resume({room:4,x,z:-4.8,yaw:Math.PI}))
  game.arrange(0,[])
}

console.log('🏕️ All four hikers, pond boundaries, camp props and village return passed')

const {nearbyCamp,campQuests}=await import('../web/camp-trail.js')
const {start,act,restore}=await import('../web/camping.js')
const state=restore()
start(state,'tofu')
const trip=state.trip
assert.equal(nearbyCamp(trip,0,8),undefined)
for(const [x,z,id] of [[-6,5,'berry'],[-8,1,'mushroom'],[6,5,'nut'],[8,1,'greens']]){
  const stop=nearbyCamp(trip,x,z)
  assert.equal(stop.id,id)
  assert.equal(act(state,stop.action,id),true)
  assert.equal(nearbyCamp(trip,x,z),undefined)
}
assert.ok(act(state,'pitch','ridge'))
assert.equal(nearbyCamp(trip,7,-5).action,'hint')
const {route,area}=await import('../web/adventures.js')
assert.deepEqual(campQuests(trip).map(q=>q.feature),['wood-west','wood-east','lake','mine'])
for(const q of campQuests(trip).slice(2))assert.equal(area(route(4,q.x,q.z).room),q.feature)
assert.ok(act(state,'gather','wood-east'))
assert.equal(nearbyCamp(trip,-7,-5),undefined)
assert.equal(nearbyCamp(trip,7,-5).action,'split')
assert.equal(campQuests(trip)[0].feature,'ridge')

const {expedition}=await import('../web/camp-trail.js')
const note={}
globalThis.document={querySelector:()=>note}
globalThis.matchMedia=()=>({matches:true})
const data={camping:state,campJournal:{seen:[]}}
const trail=expedition({data,save(){}})
trail.use(nearbyCamp(trip,0,0))
assert.match(note.textContent,/^Kevin · I drew the path/)
assert.deepEqual(data.campJournal.seen,['ice'])
trail.leave()
start(state,'tofu')
trail.enter(game.model)
assert.match(note.textContent,/blue arrows.*right.*Star Lake/i)
trail.leave()

for(let id=0;id<4;id++){
  game.select(id)
  const village=frame().actors.slice()
  const side=id%2?1:-1
  game.arrange(4,[],undefined,0,side)
  const door=nearbyCamp({site:side>0?'ridge':'hollow',gathered:[]},side*7+2.5,-6.4)
  assert.equal(door?.action,'enter')
  game.arrange(5,[])
  const inside=frame()
  assert.equal(inside.scene[27],4)
  assert.equal(inside.room,5)
  assert.ok(game.model('camp',22+id).indices.length)
  assert.equal(game.resume({room:5,x:0,z:0,yaw:0}),false)
  game.arrange(4,[],undefined,0,side)
  assert.equal(frame().actors[4*id],side*7)
  game.arrange(0,[])
  assert.deepEqual(frame().actors,village)
}
console.log('⛺ All four sleeping bags, both tent doors and home checkpoints passed')

const woodTrip={gathered:[]}
assert.deepEqual(campQuests(woodTrip).slice(0,2).map(q=>q.label),['West firewood','East firewood'])
for(const x of [-7,7])assert.equal(nearbyCamp(woodTrip,x,-2).verb,'Gather wood')
