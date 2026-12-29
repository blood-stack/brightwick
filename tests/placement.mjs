import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
const game=await owner(readFileSync('web/brightwick.wasm'))
const frame=()=>game.frame([0,0,0,0,1.5,1.27,0],0,1)
const walls=[]
for(const theme of [0,1,2]) {
  game.arrange(2,[],undefined,0,theme)
  const {vertices,objects}=frame()
  const color=new Uint32Array(vertices.buffer,vertices.byteOffset,vertices.byteLength/4)
  const tint=[0x647834,0x553ca5,0x955b51][theme]
  assert.ok(color.some((v,i)=>i%9===8 && (v&0xffffff)===tint),'empty room reflects selected wall theme '+theme)
  walls.push(objects[1])
}
assert.ok(walls.every(n=>n>0))
for(const kind of [1,5,6,7,8]) for(let turn=0;turn<4;turn++){
  const color=0x837529
  const mesh=game.model('decor',kind,turn,color)
  assert.ok(mesh.indices.length>12 && mesh.vertices.length%36===0)
  assert.ok(mesh.indices.every(i=>i<mesh.vertices.length/36))
  const c=new Uint32Array(mesh.vertices.buffer)
  assert.ok(c.some((v,i)=>i%9===8 && (v&0xffffff)===0x297583),'painted preview '+kind)
}
assert.throws(()=>game.model('decor',3))
console.log('Three finished walls and twenty painted placement previews passed')

const {placement,stroke}=await import('../web/placement.js')
const preview=placement(game.model)
const chair={kind:'chair',x:1,z:1,turn:1,color:0x357766}
const first=preview(chair)
assert.equal(first.matrix[12],1)
assert.equal(preview({...chair,x:2}).mesh,first.mesh,'moving the pointer reuses geometry')
assert.notEqual(preview({...chair,turn:2}).mesh,first.mesh)
assert.equal(preview({...chair,invalid:true}),null)
assert.equal(preview({...chair,occupied:true}),null)
assert.deepEqual(stroke([-1,1],[4,1]),[[0,1],[1,1],[2,1],[3,1],[4,1]])
assert.deepEqual(stroke([2,3],[0,0]),[[1,2],[1,1],[0,0]])
assert.deepEqual(stroke([0,4],[0,4]),[])
