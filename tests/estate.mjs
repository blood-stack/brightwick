import assert from 'node:assert/strict'
import {route,parent} from '../web/adventures.js'
import {activityAt,progress} from '../web/village-state.js'
import {validPlace} from '../scripts/adventure-host.mjs'
import * as market from '../web/market.js'
import * as paving from '../web/paving.js'
import * as decorating from '../web/decorating.js'

for(const [x,z,action] of [[-13.7,9.95,'enter-greenhouse'],[0,-5,'enter-house']]){
  assert.equal(activityAt(0,x,z),action)
  assert.ok(validPlace({room:0,x,z,yaw:0}))
}
for(const x of [-7,7])assert.equal(activityAt(0,x,-4),null)
assert.equal(route(0,11,-5).action,'camp')
assert.equal(route(0,17,1)?.room,15)
assert.equal(route(15,0,-4)?.room,3)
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
assert.equal(market.visit([],-10,13),undefined)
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

// The feast uses the existing four plates, even when a different walker leads.
assert.equal(activityAt(10,0,1.3),'feast')
assert.equal(activityAt(10,-2.2,-.85),'feast')
assert.equal(activityAt(10,4.3,1),null)
assert.equal(activityAt(11,0,1.3),null)
const {owner}=await import('../web/runtime.js')
const {readFileSync}=await import('node:fs')
const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
// Petals replace snow in the same batch, only on the estate approach.
const {winterParticles}=await import('../web/winter-light.js')
const estate=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
const draws=[]
let petals
const gl=new Proxy({
  getUniformLocation:(_,name)=>name,
  uniform1i(name,value){if(name==='petals') petals=value},
  drawArraysInstanced(_,start,count,n){draws.push([petals,count,n])}
},{get:(target,key)=>target[key]??(()=>{})})
const settings={flakes:450,smoke:9}
const weather=winterParticles(gl,()=>({}),{},settings)
for(const mode of [{},{reducedMotion:true},{room:4},{library:{}}]){
  weather.draw({...estate,...mode},1,settings,0)
}
assert.deepEqual(draws.map(d=>d[0]),[1,0,0,0])
assert.ok(draws.every(([,count,n])=>count*n===450+9*n))

// Both wings have projecting leaf tips and pendant blooms clear of the fanlight.
const mesh=new DataView(estate.vertices.buffer,estate.vertices.byteOffset,estate.vertices.length)
const wings=new Set()
for(let i=0;i<mesh.byteLength;i+=36){
  const rgb=mesh.getUint32(i+32,false)>>>8
  if(rgb!==0xa9ce68 && rgb!==0xf3c8ff) continue
  const x=mesh.getFloat32(i,true), y=mesh.getFloat32(i+4,true), z=mesh.getFloat32(i+8,true)
  if(z < -5.6 || z > -5.1) continue
  assert.ok(Math.abs(x)>.75)
  if(rgb===0xa9ce68 ? y>2.67 : y<1.6) wings.add(Math.sign(x)*rgb)
}
assert.equal(wings.size,4)
const {open}=await import('../web/feast.js')
// The same garnished mash and stemmed broccoli reach the spoon and the table.
function foodColors({vertices},inside=()=>true){
  const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.byteLength)
  const colors=new Set()
  for(let i=0;i<data.byteLength;i+=36){
    if(inside(data.getFloat32(i,true),data.getFloat32(i+4,true),data.getFloat32(i+8,true)))
      colors.add(data.getUint32(i+32,false)>>>8)
  }
  return colors
}
const mash=foodColors(game.model('kitchen',16))
const veg=foodColors(game.model('kitchen',17))
assert.ok(mash.has(0xffc447) && mash.has(0xfff2ce),'Butter on creamy mash')
assert.ok(veg.has(0xa6cf55) && veg.has(0x287632) && veg.has(0xff791d),'Broccoli stem, crown and carrot')
for(const actor of [0,1,2,3]){
  game.select(actor)
  game.arrange(2,[])
  game.arrange(10,[])
  const base=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
  const before=base.instances.slice()
  const table=foodColors(base,(x,y,z)=>Math.abs(x)<1.1 && y>1.18 && y<1.4 && z> -1.1 && z<.23)
  for(const rgb of [0xffc447,0xa6cf55,0x287632,0xff791d,0xfffaf0])assert.ok(table.has(rgb),rgb.toString(16))
  for(const reducedMotion of [false,true]){
    const root={firstElementChild:{}}
    let closed=false
    const session=open({root,actor,reducedMotion,model:game.model,close(){closed=true}})
    function sample(ms){
      session.frame(100+ms)
      const frame={...base,viewport:{width:293,height:293}}
      session.view(frame,390,844)
      const m=frame.camera
      assert.ok(Math.abs(Math.hypot(m[0],m[8])-Math.hypot(m[1],m[5],m[9]))<1e-6,'Square canvas keeps equal scale')
      assert.ok(frame.instances.every(Number.isFinite))
      assert.ok(frame.parts.every(p=>p.mesh.indices.length && p.matrix.every(Number.isFinite)))
      assert.deepEqual(base.instances,before)
      return frame
    }
    assert.equal(sample(0).parts.length,0)
    for(const [time,count] of [[3100,2],[4800,4],[6700,6],[8600,8]]){
      const frame=sample(time)
      assert.equal(frame.parts.filter(p=>p.matrix[13]<1.09).length,count)
    }
    const dinner=sample(9200)
    assert.ok(dinner.smiling)
    assert.equal(dinner.parts.length,16)
    // Keep the tall rear wall behind the camera subject at the last bite.
    assert.ok(sample(13900).camera[10]<=1e-6)
    assert.equal(closed,false)
    session.frame(14100)
    assert.ok(closed)
  }
}
console.log('Estate gates, rooms, migration, unpacking and family feast passed')
