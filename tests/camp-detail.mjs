import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {unpack,hearth} from '../web/camp-detail.js'

const file=readFileSync('web/camp-detail.bin')
const bytes=file.buffer.slice(file.byteOffset,file.byteOffset+file.length)
const meshes=unpack(bytes,{})
assert.throws(()=>unpack(bytes.slice(0,-4),{}))
for(const mesh of meshes){
  const v=new DataView(bytes,mesh.vertices.byteOffset,mesh.vertices.length)
  assert.ok(mesh.indices.length>0 && mesh.indices.length%3===0)
  for(const i of mesh.indices) assert.ok(i<v.byteLength/36)
  for(let i=0;i<v.byteLength;i+=36){
    assert.equal(v.getUint8(i+35),24)
    for(let j=0;j<32;j+=4) assert.ok(Number.isFinite(v.getFloat32(i+j,true)))
    for(const j of [24,28]) assert.ok(Math.abs(v.getFloat32(i+j,true)-.5)<=.501)
  }
}
const original={}
for(const x of [-7,7]){
  assert.equal(hearth(original,{},null,x)[0].mesh,original)
  const [ring,wood,pail]=hearth(original,original,meshes,x)
  assert.equal(wood.mesh,original)
  assert.equal(ring.mesh,meshes[0])
  assert.equal(pail.mesh,meshes[1])
  assert.equal(ring.matrix[12],x)
  assert.equal(ring.matrix[14],-6)
}
console.log('Campsite textures, model buffers, both sites and fallback passed')
