import assert from 'node:assert/strict'
import {clock, qualityControl, owner} from '../web/runtime.js'
import {readFileSync} from 'node:fs'
for(const hz of [30,60,90,120,144,165]){
  const step=clock()
  let sum=0
  for(let i=0;i<=120*hz;i++) sum+=step(i*1000/hz).ticks
  assert.equal(sum,7200)
}
const step=clock()
step(0)
assert.equal(step(500).ticks,6)
const level=qualityControl()
for(let i=0;i<500;i++) level(25)
assert.equal(level(25),5)
for(let i=0;i<599;i++) level(16.67)
assert.equal(level(16.67),4)
const game=await owner(readFileSync('web/brightwick.wasm'))
const input=[0,0,0,0,1.6,1,0]
const data=game.frame(input,0,1)
assert.equal(data.actors[0],0)
assert.equal(data.actors[1],3)
assert.ok(data.indices.length>1000)
assert.ok(data.indices.every(i=>i<data.vertices.length/36))
assert.ok(data.camera.every(Number.isFinite))
assert.equal(data.scene.length,128)
const bytes=data.camera.buffer.byteLength
for(let i=0;i<5000;i++){
  input[0]=Math.sin(i/30)
  input[1]=Math.cos(i/30)
  input[3]=1
  const d=game.frame(input,6,1)
  assert.equal(d.camera.buffer.byteLength,bytes)
  assert.ok(d.actors.every(Number.isFinite))
}
game.reset()
assert.deepEqual([...game.frame(input,0,1).actors.slice(0,2)],[0,3])
console.log(JSON.stringify({ticks:30000,bytes,vertices:data.vertices.length/36,indices:data.indices.length}))

const {execFileSync}=await import('node:child_process')
const native=JSON.parse(execFileSync('blood',['run','brightwick.main','--release'],{encoding:'utf8'}))
game.reset()
let final
for(let i=0;i<30000;i++){
  const x=i%541<260?1:-1, z=i%787<250?-1:.25
  final=game.frame([x,z,1,i%430<110?1:0,1.6,1,0],1,1)
}
for(const [i,value] of native.actors.entries())
  assert.ok(Math.abs(value-final.actors[i])<.00001,`lane ${i}: native ${value}, wasm ${final.actors[i]}`)
console.log(JSON.stringify(native))
game.reset()
const spawn=game.frame(input.map((v,i)=>i===4?1.78:i===5?1:0),0,1)
for(const group of [1,4]){
  const offset=spawn.scene[group*4+2],count=spawn.scene[group*4+3]
  for(let i=offset;i<offset+count;i++)
    assert.ok(spawn.instances[i*16+14]<10,'foreground pine blocks the plaza')
}

// A rejected tick count must trap. Recovery creates a fresh owner.
assert.throws(()=>game.frame(input,7,1),WebAssembly.RuntimeError)
const restored=await owner(readFileSync('web/brightwick.wasm'))
assert.deepEqual([...restored.frame(input,0,1).actors.slice(0,2)],[0,3])

const {nearbySpeaker} = await import('../web/runtime.js')
const party = [0,0,0,0, 1.55,0,0,0, -.55,-1,0,0, .6,-1,0,0]
assert.equal(nearbySpeaker(party,0),2)
assert.equal(nearbySpeaker(party,1<<2),3)
assert.equal(nearbySpeaker(party,(1<<2)|(1<<3)),1)
assert.equal(nearbySpeaker(party,14),0)
party[0] = 1
assert.equal(nearbySpeaker(party,0),1)
party[0] = 5
assert.equal(nearbySpeaker(party,0),0)
