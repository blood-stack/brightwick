import assert from 'node:assert/strict'
import {owner} from '../web/runtime.js'
import {readFileSync} from 'node:fs'

const engine=await owner(readFileSync('web/brightwick.wasm'))
const input=[0,0,0,1,16/9,2.55,0]
const first=engine.frame(input,0,1)
const {scene,vertices,indices}=first
const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.length)
const materials = new Set()
for(let i=0;i<vertices.length;i+=36) {
  for(let lane=0;lane<32;lane+=4) assert.ok(Number.isFinite(data.getFloat32(i+lane,true)))
  materials.add(data.getUint8(i+35))
}
assert.deepEqual(materials, new Set(Array.from({length:16}, (_,i)=>i)))
let triangles=0
for(let g=0;g<32;g++){
  const [start,count,offset,n]=scene.slice(g*4,g*4+4)
  assert.ok(start+count<=indices.length)
  assert.equal(count%3,0)
  assert.ok((offset+n)*16<=first.instances.length)
  triangles+=count*n/3
}
assert.ok(triangles<=150000)
for(let i=0;i<300;i++){
  const d=engine.frame(input,1,.5)
  const used=(d.scene.at(-2)+d.scene.at(-1))*16
  assert.equal(d.instances.length,used)
  assert.ok(d.instances.every(Number.isFinite))
}
console.log(JSON.stringify({triangles,groups:scene.length/4}))

input[3]=0
engine.reset()
input[5]=.94
const normal=engine.frame(input,0,1).camera[13]
input[8]=1
const lifted=engine.frame(input,0,1).camera[13]
assert.ok(lifted-normal>=.24,'landscape touch controls need clear space')
