import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {frameActivity} from '../web/scene.js'

const game=await owner(readFileSync('web/brightwick.wasm'))
const idle=[0,0,0,0,1.6,1.27,0]
function chat(z=8,yaw=0,player=0,speaker=3) {
  game.reset()
  for(const [id,x] of [[player,-.56],[speaker,.56]]){
    game.select(id)
    assert.ok(game.resume({room:0,x,z,yaw:0}))
  }
  game.select(player)
  game.turn(yaw,.12)
  return game.frame([...idle,-speaker||-4],0,1)
}

// Independent oracle: project the head bounds, then test the center against
// front-facing holiday tree triangles. Disregard hits outside the clip volume.
function obstructed(f,id){
  const {vertices,indices,scene,objects,instances,camera}=f
  const xyz=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  function point(i,row){
    const k=indices[i]*9, j=scene[row+2]*16
    const p=[0,1,2].map(d=>instances[j+d]*xyz[k]+instances[j+d+4]*xyz[k+1]+instances[j+d+8]*xyz[k+2]+instances[j+d+12])
    return [0,1,2].map(d=>camera[d]*p[0]+camera[d+4]*p[1]+camera[d+8]*p[2]+camera[d+12])
  }
  const head=36+id*24
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(()=>-Infinity)
  assert.ok(scene[head+1])
  for(let i=scene[head];i<scene[head]+scene[head+1];i++){
    const p=point(i,head)
    for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],p[j]);hi[j]=Math.max(hi[j],p[j])}
  }
  const p=lo.map((x,i)=>(x+hi[i])/2)
  const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  for(let i=scene[0]+objects[1];i<scene[0]+objects[2];i+=3){
    const a=point(i,0),b=point(i+1,0),c=point(i+2,0),d=area(a,b,c)
    if(d<=0)continue
    const u=area(b,c,p)/d,v=area(c,a,p)/d,w=1-u-v
    const depth=a[2]*u+b[2]*v+c[2]*w
    if(Math.min(u,v,w)>=0 && depth>=-1 && depth<lo[2])return true
  }
  return false
}
for(const [z,yaw,hit] of [[8,0,true],[8,Math.PI,false],[3,0,false]]){
  const f=chat(z,yaw)
  for(const id of [0,3])assert.equal(obstructed(f,id),hit)
}
const blocked=chat()
assert.equal(blocked.focusMask,9,'the greeting must protect Kevin and Harry from the holiday tree')
const {visibility}=await import('../web/visibility.js')
const detect=visibility()
const tree=frame=>detect(frame,0,true).find(b=>b.group===0&&b.start===frame.scene[0]+frame.objects[1])
for(const id of [0,3]){
  const f=chat()
  const hit=tree({...f,focusMask:1<<id})
  assert.equal(hit?.count,f.objects[2]-f.objects[1],'the whole holiday tree fades')
  assert.equal(hit.opacity,.2)
  assert.equal(tree({...f,photo:{}}),undefined)
  assert.equal(tree(chat(8,Math.PI)),undefined)
  assert.equal(tree(chat(3)),undefined,'clipped branches stay solid')
}
for(let leader=0;leader<4;leader++)for(let target=0;target<4;target++){
  if(target===leader)continue
  const f=chat(8,0,leader,target)
  assert.equal(f.focusMask,(1<<leader)|(1<<target))
  assert.ok(tree(f))
}
const f=chat()
const snapshot=f.instances.slice()
const tween=visibility()
assert.equal(tween(f,0).length,0)
assert.ok(Math.abs(tween(f,.075)[0].opacity-.6)<.001)
assert.equal(tween(f,.15)[0].opacity,.2)
assert.deepEqual(f.instances,snapshot)
assert.equal(tween({...f,photo:{}},.16).length,0)
assert.equal(tween(f,.17)[0].opacity,.2,'immediate exit from Camera')
const clear=chat(8,Math.PI)
assert.equal(tween(clear,.34).length,0)
assert.ok(tween(chat(),.35,true).length)
assert.equal(tween(chat(8,Math.PI),.36,true).length,0)

// Take the actual connecting doors so the native and host tables change together.
for(const room of [4,5,4,8,4,9,0,15,3,15,16,0,1,2,6,2,10,2,11,2,12,13,12,14,12,7,17,7,12,2]){
  game.arrange(room,[])
  const f=game.frame(idle,0,1)
  assert.equal(f.visibilityEnds.at(-1),f.scene[1])
  assert.ok(f.visibilityEnds.every((end,i)=>end%3===0 && end>(f.visibilityEnds[i-1]??0)))
  if(room===4)assert.ok(f.visibilityEnds.length>90,'forest firs need independent ranges')
  if(room===15)assert.ok(f.visibilityEnds.length>=17,'town firs and lamps need independent ranges')
}

// Use a real lamp with an independent, stationary peer. Neither a wandering
// bystander nor geometry behind the protected actor should clear the lamp.
game.arrange(2,[{kind:'lamp',x:2,z:1}])
const room=game.frame(idle,0,1)
frameActivity(room.camera,800,600,[0,1,0],[8,6],{yaw:0,tilt:.22})
function place(id,x,z){
  const at=room.scene[34]*16+id*96
  for(let j=at;j<at+96;j+=16)room.instances.set([1,0,0,0,0,1,0,0,0,0,1,0,x,0,z,1],j)
}
place(0,0,0)
place(1,2,0)
const lamp=opts=>detect({...room,player:0,focusMask:1,...opts},1,true).some(b=>b.object===room.objects.indexOf(room.scene[1]))
assert.equal(lamp({}),false)
assert.equal(lamp({peer:1}),true)
assert.equal(lamp({focusMask:15}),true)
assert.equal(lamp({focusMask:15,photo:{}}),false)
place(1,2,2)
assert.equal(lamp({peer:1}),false)

const {solidRanges}=await import('../web/visibility-pass.js')
const scene=[15,90,0,1,105,30,1,5]
const holes=[{group:0,start:18,count:6},{group:0,start:30,count:15},
  {group:1,instance:1},{group:1,instance:3}]
const solid=[]
for(const g of [0,1])solidRanges(scene,g,holes,(a,b,c,d)=>{if(b&&d)solid.push([a,b,c,d])})
assert.deepEqual(solid,[[15,3,0,1],[24,6,0,1],[45,60,0,1],[105,30,2,1],[105,30,4,2]])

// Multiple pieces of one ore deposit fade as a single prop, even when only
// the rock covers a face. Carried tools and the active strike stay solid.
const {modelAt}=await import('../web/scene.js')
const marker={vertices:new Uint8Array(new Float32Array([
  -1,0,0,0,0,0,0,0,0, 1,0,0,0,0,0,0,0,0, 0,3,0,0,0,0,0,0,0
]).buffer),indices:new Uint32Array([0,1,2])}
const parts=[{...modelAt(marker,0,0,1),obstacle:'rock0'},
  {...modelAt(marker,3,0,1),obstacle:'rock0'},modelAt(marker,0,0,1)]
const pieces=opts=>detect({...room,parts,focusMask:1,...opts},1,true).filter(b=>b.part)
assert.deepEqual(pieces({}).map(i=>i.part),parts.slice(0,2))
assert.deepEqual(pieces({miningSeam:0}),[])

// A carried companion replaces its six walking joints with a ride mesh.
const rider={...modelAt(marker,2,0,0,.55),child:3}
assert.equal(lamp({riders:[3,0],parts:[rider]}),true)
assert.equal(lamp({riders:[0,3],parts:[rider]}),false,'unrelated walker carrying a rider')
assert.equal(lamp({riders:[3,0],parts:[rider],photo:{}}),false)

game.reset()
game.arrange(0,[])
const walk=game.frame(idle,0,1)
frameActivity(walk.camera,800,600,[-13,1,-7],[8,6],{yaw:0,tilt:.22})
for(let i=walk.scene[34]*16;i<walk.scene[34]*16+96;i+=16)
  walk.instances.set([1,0,0,0,0,1,0,0,0,0,1,0,-13,0,-7,1],i)
const first=walk.scene[6]
const pineSlot=Array.from({length:walk.scene[7]},(_,i)=>first+i)
  .find(i=>walk.instances[i*16+12]===-13 && walk.instances[i*16+14]===-5)
assert.ok(pineSlot)
walk.instances.copyWithin(first*16,pineSlot*16,pineSlot*16+16)
walk.instances.copyWithin((first+1)*16,first*16,first*16+16)
walk.instances[(first+1)*16+12]=-10
walk.scene[7]=2
const track=visibility()
const pines=t=>track(walk,t).filter(b=>b.group===1)
pines(0)
assert.deepEqual(pines(.15).map(b=>b.instance),[first])
walk.instances.copyWithin(first*16,(first+1)*16,(first+2)*16)
walk.scene[7]=1
assert.deepEqual(pines(.16),[],'a newly compacted neighbour must stay solid')
console.log('Visibility passed for greetings, walking, co-op, grouped props, room changes and Camera')
