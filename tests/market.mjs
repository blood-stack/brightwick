import assert from 'node:assert/strict'
import {marketSpot,restore,scenery,nearest,visit,items,canPlace} from '../web/market.js'
import {owner} from '../web/runtime.js'
import {readFileSync} from 'node:fs'
import {progress} from '../web/village-state.js'
import * as market from '../web/market.js'
import {stall} from '../web/landmarks.js'
const game=await owner(readFileSync('web/brightwick.wasm'))
const well={kind:'well',turn:0,x:13,z:13,color:0xb33552}
assert.equal(game.resume({room:0,x:13,z:13,yaw:0}),true)
game.select(1)
const parked=[{x:13,z:13},game.position()]
assert.ok(!canPlace(well,[],parked),'another walker is parked under the well')
const crowd=game.occupants()
assert.equal(crowd.length,5)
assert.ok(!canPlace(well,[],crowd))
assert.ok(canPlace(nearest(well,[],crowd),[],crowd))
assert.ok(crowd[4].radius>0)
assert.ok(!canPlace(well,[],[{x:14.8,z:13,radius:.92}]),'allow for a growing snowball')
game.reset()
assert.equal(items.length,13)
assert.equal(visit([],stall.x,stall.z+1.8).kind,'market')
assert.deepEqual(restore({pieces:[null,{},true,{kind:'unsafe',x:4,z:5}]}).pieces,[])
const draft={kind:'arch',color:0x983743,turn:0,x:-4,z:6}
for(const [x,z] of [[0,3],[-3,3],[3,3],[0,7],[0,9],[-14,10],[3,17],[11,-5],[0,-5],[5,3],[9,0],[-10,4],[-9,1],[-10,14],[-15,18],[0,-9]]){
  for(const item of items)assert.ok(!canPlace({...draft,kind:item.kind,x,z},[]),'protected '+item.kind+' at '+x+' '+z)
}
const all=[]
for(const item of items){
  const piece=nearest({...draft,kind:item.kind},all)
  assert.ok(piece,'available '+item.kind)
  assert.ok(game.allowed(0,piece.x,piece.z))
  assert.ok(canPlace(piece,all))
  assert.equal(canPlace(piece,all,[{x:piece.x,z:piece.z}]),false)
  assert.ok(visit([piece],piece.x,piece.z+1)?.verb)
  assert.ok(marketSpot(piece,piece.x,piece.z))
  assert.equal(canPlace({...piece},[piece]),false)
  all.push(piece)
}
const clean=restore({pieces:all.concat(all)})
assert.deepEqual(clean.pieces,all)
assert.deepEqual(scenery(clean),all)
assert.notEqual(scenery(clean),clean.pieces)
while(all.length<24){
  const piece=nearest({...draft,kind:'mailbox'},all)
  assert.ok(piece,'room for piece '+all.length)
  all.push(piece)
}
assert.equal(restore({pieces:all.concat(all)}).pieces.length,24)
const storage={raw:JSON.stringify({version:1,layout:4,market:{version:1,pieces:[{...all[0],ribbon:'holly'},all[1]]}}),
  getItem(){return this.raw},setItem(_,v){this.raw=v}}
const loaded=progress(storage,{market})
loaded.market.pieces.pop()
loaded.market.pieces[0].turn=2
assert.ok(loaded.save())
assert.deepEqual(JSON.parse(storage.raw).market.pieces,[{...all[0],turn:2,ribbon:'holly'}])
loaded.market.pieces[0].x=13
loaded.market.pieces[0].z=13
assert.ok(loaded.save())
assert.equal(JSON.parse(storage.raw).market.pieces[0].ribbon,'holly')
console.log('Thirteen usable objects, open lanes, 24 plots and forward-compatible market saves passed')

import {placement} from '../web/placement.js'
const ghost=placement(game.model)
for(const item of items){
  const p=nearest({...draft,kind:item.kind},[])
  const art=ghost({...p,family:item.family,id:item.id})
  assert.ok(art && art.mesh.indices.length>30,'real preview of '+item.name)
  assert.equal(art.matrix[12],p.x)
  assert.equal(art.matrix[14],p.z)
}

const {yardView}=await import('../web/yard-view.js')
const input=[0,0,0,0,1.55,1.27,0,8]
for(const item of items) for(let turn=0;turn<4;turn++) for(const actor of [0,1,2,3]){
  const p={kind:item.kind,x:-6,z:5,color:0x23452a,turn}
  game.select(actor)
  game.arrange(0,[p])
  const before=game.position()
  const f=game.frame(input,0,1)
  yardView(f,320,568,p,850,false,game.model)
  assert.ok(f.parts.length>0 && f.parts.every(m=>m.matrix.every(Number.isFinite)))
  assert.deepEqual(game.position(),before)
  if(['mushroom','swing'].includes(item.kind)){
    assert.equal(f.staged,true,'a seated walker keeps their seat opaque')
    const i=actor*4
    assert.ok(Math.hypot(f.actors[i]-p.x,f.actors[i+1]-p.z)<.34)
    assert.equal(f.actors[i+2],Math.fround(turn*Math.PI/2))
  }
}
console.log('All 208 combinations of market interaction, turn and walker passed')

for(const kind of ['lantern','mill']) for(let turn=0;turn<4;turn++) for(let side=0;side<8;side++){
  const p={kind,x:12,z:13,turn,color:0xb33552}
  const dx=Math.sin(side*Math.PI/4)*1.4,dz=Math.cos(side*Math.PI/4)*1.4
  const f=game.frame(input,0,1)
  f.actors=f.actors.slice()
  f.actors.set([p.x+dx,p.z+dz],4*f.player)
  yardView(f,320,568,p,750,false,game.model)
  const m=f.camera
  assert.ok(Math.abs(dx*m[0]+dz*m[8])>Math.hypot(m[0],m[8]),'show walker beside '+kind)
}

// Painting a well from its prompt must not try to relocate it.
const shelf=new Map()
const root={querySelector(id){
  if(!shelf.has(id))shelf.set(id,{style:{setProperty(){}},dataset:{},setAttribute(){}})
  return shelf.get(id)
}}
const state=restore({pieces:[{...well,ribbon:'holly'}]})
const position={x:13,z:14.4}
let preview
const editor=market.open({root,state,position,occupants:[position],landmark:{piece:state.pieces[0]},
  preview:value=>preview=value,save(){}})
root.querySelector('#stock-color').onclick()
assert.equal(root.querySelector('#stock-apply').textContent,'Repaint')
assert.deepEqual(scenery(state,preview.replace),[],'only the painted model is visible')
root.querySelector('#stock-apply').onclick()
assert.deepEqual(state.pieces,[{...well,color:0x217568}])
assert.deepEqual(scenery(state,preview.replace),state.pieces)
root.querySelector('#stock-back').onclick()
assert.deepEqual(state.pieces,[well])
editor.dispose()

// Flood the actual walkable half-metre grid from the plaza after filling the yard.
const {activityAt}=await import('../web/village-state.js')
const {nearby}=await import('../web/landmarks.js')
for(let id=0;id<4;id++){
  game.select(id)
  game.reset()
  game.arrange(0,all)
  const queue=[[0,5]],seen=new Set(),actions=new Set(),visited=new Set()
  for(const [x,z] of queue){
    const key=x+','+z
    if(seen.has(key))continue
    seen.add(key)
    if(!game.resume({room:0,x,z,yaw:0}))continue
    const prop=nearby(x,z)??visit(all,x,z)
    if(prop?.piece)visited.add(prop.piece)
    actions.add(activityAt(0,x,z,prop))
    queue.push([x-.5,z],[x+.5,z],[x,z-.5],[x,z+.5])
  }
  assert.equal(visited.size,24,'every decoration has a reachable action for walker '+id)
  for(const name of ['market','enter-greenhouse','enter-house','enter-boutique','fishing','snowplay','bench','wish','fir'])
    assert.ok(actions.has(name),'reachable '+name+' for walker '+id)
}
console.log('All four walkers can reach the doors, pond, landmarks, stall and 24 placed pieces')
