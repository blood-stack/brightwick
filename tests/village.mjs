import './inventory.mjs'
import './audio.mjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {activityAt} from '../web/village-state.js'
import {readTogether} from '../web/library.js'
import {owner,nearbySpeaker} from '../web/runtime.js'

const engine=await owner(readFileSync('web/brightwick.wasm'))
const actors=[0,0,0,0, 1,0,0,0, -3,3,0,0, 3,3,0,0]
assert.equal(nearbySpeaker(actors,0,1,1),0,'Helen can greet Kevin')
assert.equal(nearbySpeaker(actors,1,1,1),1,'no speaker returns the active ID')
for(let look=0;look<6;look++) for(let id=0;id<4;id++) {
  engine.arrange(0,[],Array(4).fill(look))
  engine.reset()
  engine.select(id)
  const index=id*4
  const input=[0,id<2?1:-1,0,0,1.6,1.27,0]
  const before=engine.frame(input,0,1).actors.slice()
  for(let i=0;i<3;i++)engine.frame(input,6,1)
  const after=engine.frame(input,0,1).actors.slice()
  assert.ok((after[index+1]-before[index+1])*input[1]>.6)
  const speaker=id===0?1:0
  const chat=engine.frame([...input,speaker===0?-4:-speaker],0,1).actors.slice()
  assert.ok(Math.abs(Math.hypot(chat[index]-chat[speaker*4],chat[index+1]-chat[speaker*4+1])-1.12)<.001)
  assert.deepEqual(engine.frame(input,0,1).actors,after)
}
console.log('Four active walkers and conversations passed')

const idle=[0,0,0,0,1.6,1.27,0]
for(let id=0;id<4;id++) {
  engine.select(id)
  engine.reset()
  const spot={room:0,x:-2,z:4,yaw:-1.25}
  assert.equal(engine.resume(spot),true)
  assert.deepEqual(engine.position(),spot)
  for(const stage of [1,5,6,7,-(id===0?1:4)]) {
    engine.frame([...idle,stage],0,1)
    assert.deepEqual(engine.position(),spot,'a staged pose must never replace a walk')
  }
  for(const invalid of [null,{...spot,x:NaN},{...spot,room:1},{...spot,x:0,z:10}]) {
    assert.equal(engine.resume(invalid),false)
    assert.deepEqual(engine.position(),spot)
  }
  for(const room of [1,2,3]) {
    if(room===3)engine.arrange(15,[])
    engine.arrange(room,[{kind:'chair',x:2,z:1}])
    if(room===2)assert.equal(engine.resume({room,x:2,z:1,yaw:0}),false)
    const inside={room,x:0,z:1,yaw:.75}
    assert.equal(engine.resume(inside),true)
    assert.deepEqual(engine.position(),inside)
    if(room===3)engine.arrange(15,[])
    engine.arrange(0,[])
    const {x,z}=engine.position()
    assert.deepEqual([x,z],[null,[-13.7,10.55],[0,-4.1],[16,1]][room].map(Math.fround))
  }
}
console.log('Wasm walk resumes for all four walkers without persisting staged poses')
engine.select(0)
engine.reset()
const outdoors=engine.frame(idle,0,1).scene[1]
assert.ok(!engine.allowed(0,-14,10) && !engine.allowed(0,0,-5))
assert.ok(engine.allowed(0,0,-2) && !engine.allowed(0,0,10),'tree moves away from the front doors')
assert.ok(engine.allowed(2,2,1) && !engine.allowed(2,0,1))
for(const room of [1,2,3]) {
  if(room===3)engine.arrange(15,[])
  engine.arrange(room,[])
  const visit=engine.frame(idle,1,1)
  const start=visit.actors.slice(0,2)
  assert.equal(visit.room,room)
  assert.ok(start[1]>2)
  assert.ok(!visit.footprints?.length && !visit.snowTrail.length)
  assert.ok(!visit.scene[23] && !visit.scene[7] && !visit.scene[31])
  assert.ok(visit.scene[1]>2000 && visit.scene[1]!==outdoors)
  const geometry=visit.scene[1]
  const prop={kind:room===1?'bloom':'chair', x:2,z:0,turn:1,color:0xffa34b}
  engine.arrange(room,[prop])
  const edit=engine.frame(idle,0,1)
  if(room===3) assert.equal(edit.scene[1],geometry,'the shop accepts no placed furniture')
  else assert.ok(edit.scene[1]>geometry)
  assert.deepEqual(edit.actors.slice(0,2), start,'edits preserve player position')
  assert.ok(edit.indices.every(i=>i<edit.vertices.length/36))
  assert.equal(edit.scene[27],1,'one indoor contact shadow')
  engine.arrange(0,[])
  const back=engine.frame(idle,0,1)
  assert.equal(back.scene[1],outdoors)
  assert.deepEqual([...back.actors.slice(0,2)],[0,3])
}
engine.arrange(0,[{kind:'path',x:4,z:7,color:0x998833}])
assert.ok(engine.frame(idle,0,1).scene[1]>outdoors)
engine.arrange(0,[{kind:'path',x:0,z:-5}])
assert.equal(engine.frame(idle,0,1).scene[1],outdoors,'ignore protected saved tiles')
console.log('Room transitions, collision and editable scenery passed')

// A fitting may shift every later index. Compare the drawn vertex bytes,
// independent of where each walker lands in the shared buffer.
function wardrobe(looks,tiles=[]) {
  engine.arrange(0,tiles,looks)
  const {vertices,indices,scene}=engine.frame([0,0,0,1,16/9,2.55,0],0,1)
  let triangles=0
  for(let row=0;row<scene.length;row+=4) triangles+=scene[row+1]*scene[row+3]/3
  assert.ok(triangles<=99796,'full courtyard with fitted outfits stays in budget')
  return Array.from({length:4},(_,id)=>{
    const row=32+24*id, start=scene[row], end=scene[row+20]+scene[row+21]
    const hash=createHash('sha256')
    for(const v of indices.subarray(start,end)) {
      assert.ok(v<vertices.length/36)
      hash.update(vertices.subarray(v*36,(v+1)*36))
    }
    return hash.digest('hex')
  })
}
const originals=wardrobe([0,0,0,0])
const looks=[0,0,0,0]
for(let actor=0;actor<4;actor++) {
  const variants=new Set([originals[actor]])
  for(const look of [1,2,3,4,5]) {
    looks[actor]=look
    const dressed=wardrobe(looks)
    variants.add(dressed[actor])
    dressed[actor]=originals[actor]
    assert.deepEqual(dressed,originals,'a fitting must leave companions untouched')
  }
  assert.equal(variants.size,6,'each walker has six distinct fitted models')
  looks[actor]=0
}
const paths=[]
for(let x=-11;x<=11;x++) for(let z=-11;z<=11;z++)
  if(engine.allowed(0,x,z) && paths.length<160) paths.push({x,z,kind:'path',turn:3})
assert.equal(paths.length,160)
wardrobe([0,2,1,2],paths)
assert.deepEqual(wardrobe([0,0,0,0]),originals,'undress restores every original joint')
console.log('Twenty-four wearable models, independent rigs and full courtyard budget passed')

// Use the very first frame so the renderer cannot cull a single courtyard asset.
const decorated=await owner(readFileSync('web/brightwick.wasm'))
decorated.arrange(0,paths,[0,2,1,2],(1<<21)-1)
const complete=decorated.frame([0,0,0,0,16/9,2.55,0],0,1)
const total=complete.scene.reduce((t,n,i)=>i%4===1?t+n*complete.scene[i+2]/3:t,0)
assert.ok(total<=99796,'outfits, 160 paths and every achievement fit the original budget')
const withStars=complete.scene[1]
decorated.arrange(0,paths,[0,2,1,2],0)
const bare=decorated.frame(idle,0,1).scene[1]
assert.equal(withStars-bare,21*32*3,'21 folded 3D star ornaments')
decorated.arrange(0,[],[0,0,0,0],1)
assert.equal(decorated.frame(idle,0,1).scene[1],outdoors+32*3)
console.log('Complete village with awards and outfits',total,'triangles')

const beforePhoto=decorated.frame(idle,0,1).actors.slice()
const party=decorated.frame([...idle,5],0,1).actors.slice()
for(let id=0;id<4;id++){
  assert.ok(Math.abs(party[id*4]-(1.5-id)*.86)<.001)
  assert.deepEqual([...party.slice(id*4+1,id*4+4)],[Math.fround(7.4),Math.fround(Math.PI),0])
}
assert.deepEqual(decorated.frame(idle,0,1).actors,beforePhoto,'group picture does not move the actors')

// One-off active models must never replace the room buffers or invalidate
// geometry retained by another tool.
const beforeTools=decorated.frame(idle,0,1)
const savedIndices=beforeTools.indices.slice()
const savedVertices=beforeTools.vertices.slice()
const can=decorated.model('garden',0)
const savedCan=can.vertices.slice()
const drops=decorated.model('garden',1)
const basket=decorated.model('garden',2)
const pantry=Array.from({length:19},(_,id)=>decorated.model('kitchen',id))
assert.throws(()=>decorated.model('kitchen',19),/model/i)
assert.equal(new Set(pantry.map(m=>createHash('sha256').update(m.vertices).digest('hex'))).size,19)
const fish=Array.from({length:6},(_,id)=>decorated.model('fish',id))
const tackle=Array.from({length:5},(_,id)=>decorated.model('tackle',id))
assert.throws(()=>decorated.model('fish',6),/model/i)
assert.throws(()=>decorated.model('tackle',5),/model/i)
assert.equal(new Set(fish.map(m=>createHash('sha256').update(m.vertices).digest('hex'))).size,6)
for(const {vertices,indices} of [can,drops,basket,...pantry,...fish,...tackle]){
  assert.ok(vertices.length>0 && vertices.length%36===0)
  assert.ok(indices.length>0 && indices.length%3===0)
  assert.ok(indices.every(i=>i<vertices.length/36))
  assert.ok(indices.buffer!==vertices.buffer)
}
assert.deepEqual(can.vertices,savedCan)
assert.notEqual(can.indices.length,drops.indices.length)
assert.throws(()=>decorated.model('garden',3),/model/i)
assert.throws(()=>decorated.model('unsupported',0),/model/i)
const afterTools=decorated.frame(idle,0,1)
assert.deepEqual(afterTools.indices,savedIndices)
assert.deepEqual(afterTools.vertices,savedVertices)
console.log('Dynamic tool meshes are separate from the village')

engine.arrange(0,[],undefined,0,0)
const resting=engine.frame(idle,0,1).scene[1]
engine.arrange(0,[],undefined,0,1)
assert.ok(engine.frame(idle,0,1).scene[1]<resting,'lift the resting rod off the dock when casting')
engine.arrange(0,[],undefined,0,0)
assert.equal(engine.frame(idle,0,1).scene[1],resting,'put the rod back when leaving')


// An activity can turn a walker for the fitting rug or kitchen. Only the
// displayed pose and shadow move. The walking simulation stays where it was.
for (let id=0;id<4;id++) {
  engine.select(id)
  engine.reset()
  engine.arrange(15,[])
  engine.arrange(3,[])
  const at=id*4, start=engine.frame(idle,0,1).actors.slice()
  const staged=engine.frame([-.75,-.2,0,.42,1.6,1.27,0,6],0,1)
  for(const [k,n] of [-.75,-.2,.42,0].entries()) assert.ok(Math.abs(staged.actors[at+k]-n)<.00001,'stage the chosen actor')
  const foot=staged.scene[26]*16
  assert.ok(Math.abs(staged.instances[foot+12]+.75)<.00001 && Math.abs(staged.instances[foot+14]+.2)<.00001)
  for(let j=0;j<4;j++) if(j!==id)
    assert.deepEqual(staged.actors.slice(j*4,j*4+4),start.slice(j*4,j*4+4))
  assert.deepEqual(engine.frame(idle,0,1).actors,start)
  engine.arrange(0,[])
}
console.log('Temporary fitting and activity poses preserve movement')

engine.arrange(0,[{kind:'path',x:4,z:7,color:0x965522}],[1,2,1,2],7)
const plaza=engine.frame(idle,0,1)
const drawn=plaza.scene[1]
engine.frame([0,1,1,0,1,1,0],6,1)
engine.reset()
const reset=engine.frame(idle,0,1)
assert.equal(reset.revision,plaza.revision,'outdoor reset should reuse the existing shadow map')
assert.equal(reset.scene[1],drawn,'outdoor reset should preserve the path and ornaments')
assert.equal(reset.wardrobe,plaza.wardrobe)
console.log('Movement reset preserves outdoor geometry and shadows')
for(let id=0;id<4;id++) {
  engine.select(id)
  engine.reset()
  const start=engine.frame(idle,0,0)
  const m=start.camera.slice(), i=id*4
  const at=start.actors[i]*m[0]+start.actors[i+1]*m[8]+m[12]
  assert.ok(Math.abs(at)<1e-6,'reset centers walker '+id+' immediately')
  assert.deepEqual(engine.frame(idle,6,1).camera,m,'no residual pan after reset')
}

// The full frame is needed when photo panning reveals scenery that the
// ordinary close-up would cull. A camera session must preserve all poses.
engine.arrange(0,[])
engine.select(0)
engine.reset()
const lens=[0,0,0,0,.46,.3,0]
const normal=engine.frame(lens,0,1)
const poses=normal.actors.slice(), trees=normal.scene[7]
const shot=engine.frame([...lens,8],0,1)
assert.deepEqual(shot.actors,poses,'a photo keeps the actual village poses')
assert.ok(shot.scene[7]>trees,'retain trees when panning beyond the narrow original frame')
assert.deepEqual(engine.frame(lens,0,1).actors,poses,'return without moving any walker')
console.log('Full scenery present for photo composition')

// Use ordinary stick input so moving friends can contest the route.
let count=0
const blocked=[]
function run(player,name,points,start){
 engine.select(player);engine.reset()
 if(start&&!engine.resume({room:0,x:start[0],z:start[1],yaw:0}))throw Error('invalid start '+start)
 for(const [x,z] of points){
  let steps=0
  for(;;){
   const a=engine.position(),dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)
   if(d<.23)break
   if(steps>680){
    blocked.push({player,name,at:a});return
   }
   // Three sprint ticks can cross the entire arrival circle.
   const ticks=d<.52 || steps>678 ? 1 : 3
   engine.frame([dx/d,dz/d,1,0,1.6,1.27,0],ticks,1)
   steps+=ticks
  }
 }
 count++
}
for(let id=0;id<4;id++){
 const ring=[[-17,-16],[-17,16],[16,16],[16,-16],[-17,-16]]
 for(let i=1;i<5;i++)run(id,'ring'+i,[ring[i]],ring[i-1])
 for(const path of [
   [[-2,4.4],[-6.1,6.3],[-9.1,7.53],[-10.97,9.95],[-13.7,9.95]],
   [[0,1.25],[0,-1.5],[0,-5]],
   [[2.62,1],[4.22,-2.68],[10.84,-2.68],[13.5,1],[17,1]]
 ]){
   const door=path.at(-1)[0]
   run(id,'path'+door,path)
   run(id,'return'+door,[...path].reverse(),path.at(-1))
   run(id,'shortcut'+door,door<0?[[-9,7],[-12,10],path.at(-1)]:door>0?[[4.22,-2.68],[10.84,-2.68],path.at(-1)]:[path.at(-1)])
 }
 run(id,'friends',[[-4,3],[3,3],[-4,3],[3,3]])
}
assert.deepEqual(blocked,[])
assert.equal(count,56)
console.log('All 56 routes through the village, including crossings with friends, passed')

// Reading borrows the cottage without moving its walker or changing the decor.
assert.equal(activityAt(2,0,0),'library')
assert.equal(activityAt(2,0,3.4),'exit')
assert.equal(activityAt(2,-2,-2),'cooking')
for(let leader=0;leader<4;leader++){
  engine.reset()
  engine.select(leader)
  const chair=[{kind:'chair',x:2,z:1}], wear=[2,1,2,1]
  engine.arrange(2,chair,wear,0,2)
  assert.ok(engine.resume({room:2,x:0,z:0,yaw:1}))
  const home=engine.position(), before=engine.frame(idle,0,1).scene[1]
  engine.arrange(2,[],wear,0,3)
  for(let view=0;view<4;view++){
    const frame=engine.frame([...idle,10],0,1)
    const {scene,instances,objects,actors}=frame
    const [room,trim,roof,glass]=objects
    assert.ok(room>0 && room<trim && trim<roof && roof<glass && glass===scene[1])
    assert.ok(frame.indices.subarray(scene[0]+roof).every(i=>frame.vertices[i*36+35]===23))
    readTogether(frame,390,844,view,1200,true)
    assert.equal(frame.scene[1],[room,room,roof,trim][view])
    assert.equal(frame.library.glass,view>=2)
    assert.equal(frame.scene[23],0)
    assert.equal(frame.scene[27],4)
    assert.equal(scene[27],5)
    assert.ok(frame.instances.every(Number.isFinite))
    assert.notDeepEqual(frame.instances,instances)
    assert.notDeepEqual(frame.actors,actors)
    for(let i=0;i<16;i+=4){
      const x=frame.actors[i],z=frame.actors[i+1],m=frame.camera
      assert.ok(Math.abs(x*m[0]+z*m[8]+m[12])<1)
      assert.ok(Math.abs(x*m[1]+z*m[9]+m[13])<1)
    }
    assert.deepEqual(engine.position(),home)
  }
  engine.arrange(2,chair,wear,0,2)
  assert.equal(engine.frame(idle,0,1).scene[1],before)
  assert.deepEqual(engine.position(),home)
  assert.equal(engine.resume({...home,x:2,z:1}),false)
}
console.log('Family library cameras, glass, cast and furnished return passed')
