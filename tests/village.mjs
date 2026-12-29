import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner,nearbySpeaker} from '../web/runtime.js'

const engine=await owner(readFileSync('web/brightwick.wasm'))
const actors=[0,0,0,0, 1,0,0,0, -3,3,0,0, 3,3,0,0]
assert.equal(nearbySpeaker(actors,0,1,1),0,'Helen can greet Kevin')
assert.equal(nearbySpeaker(actors,1,1,1),1,'no speaker returns the active ID')
for(let id=0;id<4;id++) {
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
engine.reset()
const outdoors=engine.frame(idle,0,1).scene[1]
assert.ok(!engine.allowed(0,-7,-4) && !engine.allowed(0,0,-5))
assert.ok(engine.allowed(2,2,1) && !engine.allowed(2,0,1))
for(const room of [1,2]) {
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
  assert.ok(edit.scene[1]>geometry)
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
