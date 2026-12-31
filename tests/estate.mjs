import assert from 'node:assert/strict'
import {route,parent} from '../web/adventures.js'
import {activityAt,progress} from '../web/village-state.js'
import {validPlace} from '../scripts/adventure-host.mjs'
import * as market from '../web/market.js'
import * as paving from '../web/paving.js'
import * as decorating from '../web/decorating.js'

for(const [x,z,action] of [[-13.7,9.95,'enter-greenhouse'],[0,-5,'enter-house'],[6,25.4,'enter-boutique']]){
  assert.equal(activityAt(0,x,z),action)
  assert.ok(validPlace({room:0,x,z,yaw:0}))
}
for(const x of [-7,7])assert.equal(activityAt(0,x,-4),null)
assert.equal(route(0,11,-5).action,'camp')
assert.equal(route(0,3,-4),null)
for(const [from,to,x,z,rx,rz] of [
  [2,10,-4.4,2.8,4.3,1],[2,11,4.4,2.8,-4.3,1],[2,12,1,-3,0,3.35],
  [12,13,-4.4,1,4.3,1],[12,7,4.4,1,-4.3,1],[12,14,0,-3,0,3.35]
]){
  assert.equal(parent(to),from)
  assert.equal(route(from,x,z)?.room,to)
  assert.equal(route(to,rx,rz)?.room,from)
  for(const actor of [0,1,2,3]){
    const place={room:to,x:0,z:2,yaw:0}
    assert.ok(validPlace(place))
    assert.ok(!validPlace({...place,x:5}))
    assert.ok(!validPlace({...place,variant:3}))
    const data=progress({getItem:()=>JSON.stringify({version:1,layout:5,actor,place})},{})
    assert.equal(data.actor,actor)
    assert.deepEqual(data.place,place)
  }
}
for(const [x,z] of [[-8,25],[8,18.8],[3,29],[6,22.4],[0,-9],[7,-8]])assert.ok(!validPlace({room:0,x,z,yaw:0}))
assert.equal(activityAt(13,0,0),'library')
assert.equal(activityAt(1,0,1),'greenhouse')
assert.equal(activityAt(3,0,1),'boutique')
assert.equal(market.visit([],-10,13).kind,'market')
let save=JSON.stringify({version:1,layout:4,bag:{meal:9},place:{room:0,x:4,z:-8,yaw:0},
  trail:{room:9,variant:2,x:0,z:2,yaw:0},
  market:{pieces:[{kind:'lantern',x:11,z:-7,turn:0,color:123,custom:1}]},
  decorating:{pieces:[{kind:'vase',x:-1,z:1,bouquet:true}]},
  paving:{tiles:[{x:4,z:-8,color:345,turn:2,custom:1},{x:6,z:7,color:123}]}})
const storage={getItem:()=>save,setItem:(_,s)=>{save=s}}
for(let i=0;i<2;i++){
  const data=progress(storage,{market,paving,decorating})
  assert.ok(data.place&&validPlace(data.place))
  assert.equal(data.trail.variant,2)
  assert.equal(data.bag.meal,9)
  assert.equal(data.decorating.pieces[0].bouquet,true)
  assert.equal(data.market.pieces.length,1)
  assert.notDeepEqual([data.market.pieces[0].x,data.market.pieces[0].z],[11,-7])
  assert.ok(market.canPlace(data.market.pieces[0],[]))
  assert.equal(data.paving.tiles.length,2)
  assert.ok(data.paving.tiles.every(t=>paving.freePlot(t.x,t.z)))
  assert.ok(data.save())
  assert.equal(JSON.parse(save).market.pieces[0].custom,1)
  assert.equal(JSON.parse(save).paving.tiles[0].custom,1)
}

// Even a crowded legacy save must retain all colours and turns. When
// nothing is left at the requested size, use the stall's Unpack action.
const crowded={pieces:Array.from({length:24},(_,i)=>({
  kind:'pavilion',x:i%6*5-13,z:Math.floor(i/6)*5-13,turn:i%4,color:100+i
}))}
market.moveYard(crowded)
const yard=market.restore(crowded)
assert.deepEqual([...yard.pieces,...(yard.boxed??[])].map(p=>p.color).sort((a,b)=>a-b),
  Array.from({length:24},(_,i)=>i+100))
assert.deepEqual(market.restore(JSON.parse(JSON.stringify(yard))),yard)

const shelf=new Map()
const root={querySelector(id){
  if(!shelf.has(id))shelf.set(id,{style:{setProperty(){}},dataset:{},setAttribute(){}})
  return shelf.get(id)
}}
const stock=market.restore({pieces:[],boxed:[{kind:'pavilion',x:4,z:-7,turn:3,color:123}]})
const editor=market.open({root,state:stock,position:{x:0,z:3},occupants:[],preview(){},save(){}})
assert.equal(root.querySelector('#stock-apply').textContent,'Unpack')
root.querySelector('#stock-apply').onclick()
assert.equal(stock.boxed.length,0)
assert.equal(stock.pieces[0].color,123)
assert.equal(stock.pieces[0].turn,3)
assert.ok(market.canPlace(stock.pieces[0],[]))
root.querySelector('#stock-back').onclick()
assert.equal(stock.pieces.length,0)
assert.equal(stock.boxed[0].color,123)
assert.equal(root.querySelector('#stock-apply').textContent,'Unpack')
editor.dispose()
console.log('Estate gates, room graph, checkpoint validation, layout 4 migration and unpacking passed')
