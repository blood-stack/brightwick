import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import * as paving from '../web/paving.js'
import {progress} from '../web/village-state.js'
import {sightlines} from './sightlines.js'

const old=[]
for(let x=-15;x<=-5;x++) for(let z=7;z<=17;z++) old.push({x,z,color:0xc01000+old.length,turn:3,inlay:'ice'})
const storage={raw:JSON.stringify({version:1,layout:3,paving:{tiles:old}}),getItem(){return this.raw},setItem(_,v){this.raw=v}}
const saved=progress(storage,{paving})
assert.equal(saved.layout,5)
assert.ok(saved.save())
const {tiles}=JSON.parse(storage.raw).paving
// The market stall is gone, so paths once moved from under it stay put.
for(const tile of old.filter(t=>Math.abs(t.x+10)<=2 && Math.abs(t.z-12)<=1)){
  assert.ok(tiles.some(t=>t.color===tile.color && t.turn===3 && t.inlay==='ice'),'keep the paving detail')
  assert.ok(tiles.some(t=>t.x===tile.x && t.z===tile.z))
}
assert.deepEqual(progress(storage,{paving}).paving,saved.paving)
assert.equal(new Set(tiles.map(t=>t.z+','+t.x)).size,tiles.length)
const bytes=readFileSync('web/brightwick.wasm')
const game=await owner(bytes)
const frame=g=>g.frame([0,0,0,0,16/9,2.55,0],0,1)
const colors=[0x7c8792,0xca8040]
assert.equal(game.allowed(0,-10,12),true)
const names=['arch','pavilion','well','swing','mill','lantern','parcels','trough','mushroom','mailbox','birdhouse','sleigh','fir']
let largest=0, kind
for(const [id,name] of names.entries()){
  const model=game.model(id<5?'festival':'trinkets',id<5?id+1:id-5,0,colors[0])
  assert.ok(model.indices.length>30)
  if(model.indices.length>largest) {largest=model.indices.length;kind=name}
  for(let turn=0;turn<4;turn++){
    const piece={kind:name,x:10,z:11,turn,color:colors[0]}
    game.arrange(0,[piece])
    const f=frame(game)
    const ends=[...f.objects].filter(Boolean)
    assert.equal(ends.at(-1)-ends.at(-2),model.indices.length)
    assert.equal(game.resume({room:0,x:10,z:11,yaw:0}),id<=1,'only openings allow entry '+name)
    game.reset()
    assert.equal(game.resume({room:0,x:10,z:11,yaw:0}),id<=1,'reset preserves scenery '+name)
    const view=frame(game)
    const blocked=sightlines(view)
    view.actors[0]=10; view.actors[1]=10.3
    if(name==='mill') assert.ok(blocked(view).includes(ends.length-1),'mill stands in front')
  }
}
const paths=[]
for(let x=-17;x<=17 && paths.length<160;x++) for(let z=-17;z<=17 && paths.length<160;z++) {
  if(game.allowed(0,x,z)) paths.push({x,z,kind:'path',turn:3})
}
const props=[]
for(const z of [-15,15,-11,11,-7,7,-3,3]) for(let x=-15;x<=15;x+=5) {
  if(props.length<24 && game.allowed(0,x,z)) props.push({kind,turn:props.length%4,x,z,color:colors[props.length%2]})
}
assert.equal(props.length,24)
const worst=await owner(bytes)
worst.arrange(0,props.concat(paths),[0,2,1,2],0x1fffff)
const full=frame(worst)
const count=full.scene.reduce((sum,n,i)=>i%4===1?sum+n*full.scene[i+2]/3:sum,0)
const empty=await owner(bytes)
empty.arrange(0,paths,[0,2,1,2],0x1fffff)
assert.equal(full.scene[1]-frame(empty).scene[1],largest*24,'all 24 pieces plus 160 paths')
assert.ok(count<=99796,'full market within triangle budget, saw '+count)
console.log('Market smoke passed',kind,count,'triangles with 160 paths and 24 pieces')
