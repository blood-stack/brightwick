import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {canPlace,items} from '../web/market.js'
import {route} from '../web/adventures.js'
import {activityAt} from '../web/village-state.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
function walk(x,z){
  for(let step=0;step<90;step++){
    const p=game.position()
    if(Math.hypot(p.x-x,p.z-z)<.16)return route(p.room,p.x,p.z,0)
    game.frame([x-p.x,z-p.z,0,0,1.6,1.27,0],6,1)
  }
  assert.fail('Blocked walking to '+[x,z]+' from '+JSON.stringify(game.position()))
}

// The trailhead keeps both rows of firs even with distant foliage thinned.
assert.ok(game.resume({room:0,x:11,z:-4,yaw:0}))
const {scene,instances}=game.frame([0,0,0,0,1.6,1.27,5],0,1)
const firs=[0,0]
for(let i=scene[18];i<scene[18]+scene[19];i++){
  const x=instances[i*16+12],z=instances[i*16+14]
  if(z<=-3 && z>=-9 && Math.abs(x-11)<2)firs[Number(x>11)]++
}
assert.ok(firs.every(n=>n>=2),'Firs flank both sides of the village trail')

// Inspect the actual static mesh. At portrait spawn the visible ground spans
// about three units either side of the plaza centre.
function hasVertex(match){
  const {scene,vertices,indices}=game.frame([0,0,0,0,390/760,1.27,0],0,1)
  const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.length)
  for(let j=scene[0];j<scene[0]+scene[1];j++){
    const i=indices[j]*36
    const x=data.getFloat32(i,true),y=data.getFloat32(i+4,true),z=data.getFloat32(i+8,true)
    if(match(x,y,z,vertices[i+35],vertices[i+32],vertices[i+33],vertices[i+34]))return true
  }
  return false
}
for(const high of [false,true]){
  assert.ok(hasVertex((x,y,z,m,r,g,b)=>(high?x>9&&x<10.5&&z< -3.7&&z> -4.4:x<3&&x>1.5&&z>-3&&z<1)&&
    (high?y>1:y>0&&y<.04)&&r===242&&g===186&&b===91),high?'Sign at east fork':'Gold trail arrow visible at spawn')
}
for(const side of [-1,1])assert.ok(hasVertex((x,y,z,m)=>m===22&&Math.abs(x-10.84-side)<.25&&z<-3&&z>-5),
  'Wide cobbled fork joins the avenue')
for(const side of [-1,1])assert.ok(hasVertex((x,y,z,m)=>
  m===22&&Math.abs(x-10.84-side*.96)<.06&&z>-4.6&&z< -3.1),
  'The front of the fork opens to the full width of the Forest action')
game.arrange(0,[{kind:'path',x:5,z:-3},{kind:'path',x:4,z:-2}])
assert.ok(hasVertex((x,y,z,m,r,g,b)=>x>4&&x<5.2&&z> -3.3&&z< -2.1&&y>.026&&y<.04&&
  r===242&&g===186&&b===91),'The trail arrow clears player paving')
for(const {kind} of items)for(const x of [2,3,4,5])
  assert.equal(canPlace({kind,x,z:-2,turn:0},[]),false)
game.arrange(4,[])
for(const side of [-1,1])assert.ok(hasVertex((x,y,z,m,r,g,b)=>
  x*side>1&&x*side<2&&z>1&&z<2&&y>.6&&m===6&&r>b+60),
  'Pool lanterns stay clear of the centre trail')
for(const side of [-1,1])assert.ok(hasVertex((x,y,z,m,r,g,b)=>
  x>10&&x<11.5&&z*side>1.5&&z*side<2.5&&y>.6&&m===6&&r>b+60),
  'Warm lanterns frame both banks outside the lake crossing')
assert.ok(hasVertex((x,y,z,m,r,g,b)=>x>1&&x<3&&z>7&&y>1&&b>r+75),'Blue lake sign at the right fork')
assert.ok(hasVertex((x,y,z,m,r,g,b)=>x>10&&Math.abs(z)<3&&y<.15&&b>r+90),'Blue water beyond the east gate')
assert.equal(hasVertex((x,y,z,m)=>m===15&&x>1&&x<3&&z<-7&&z>-8.9&&y>.1),false,
  'Keep fir boughs out of the sightline to the mine')
game.arrange(0,[])

for(const [x,z] of [[-13.7,9.95],[0,-5],[6,25.4]]){
  assert.equal(route(0,x,z,0),null)
  assert.match(activityAt(0,x,z),/^enter-/)
}
assert.equal(route(0,-3.5,-3.8,0),null)
for(const x of [11.9,11,10.1])assert.equal(route(0,x,-3.8,0)?.action,'camp')
for(let id=0;id<4;id++){
  game.select(id)
  game.reset()
  for(const x of [10.22,11.78]){
    walk(3.7,-2.12);walk(6,-2.68);walk(11,-2.68)
    assert.equal(walk(x,-4.1)?.action,'camp')
    game.reset()
  }
  walk(3.7,-2.12);walk(6,-2.68);walk(11,-2.68)
  const trail=walk(11,-4.4)
  assert.equal(trail?.verb,'Forest')
  const departure=game.position()
  game.arrange(4,[])
  const fork=[[3,6.5],[6,5],[8,1]]
  for(const [x,z] of fork)walk(x,z)
  assert.equal(walk(10,0)?.verb,'Star Lake')
  game.arrange(8,[])
  assert.equal(game.position().room,8)
  game.arrange(4,[])
  for(const [x,z] of fork.reverse())walk(x,z)
  walk(0,8)
  walk(0,-4.5)
  walk(2,-6)
  assert.equal(walk(2,-8.6)?.room,9)
  game.arrange(9,[])
  assert.equal(game.position().room,9)
  game.arrange(4,[])
  walk(2,-6)
  walk(0,-4.5)
  assert.equal(walk(0,9.5)?.room,0)
  game.arrange(0,[])
  assert.deepEqual(game.position(),departure)
}
console.log('🌲 Four leaders walked from the village to the forest, lake, mine and home')
