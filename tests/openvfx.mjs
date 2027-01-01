import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'

const wasm=readFileSync('web/brightwick.wasm')
const base=await owner(wasm)
const pack=readFileSync('web/openvfx.bin')
const game=await owner(wasm,pack)
const input=new Float32Array([0,0,0,0,1,1,0])
function check(mesh){
  assert.ok(mesh.indices.length && mesh.indices.length%3===0)
  assert.ok(mesh.indices.every(i=>i<mesh.vertices.length/36))
  const f=new Float32Array(mesh.vertices.buffer,mesh.vertices.byteOffset,mesh.vertices.length/4)
  const points=[]
  for(let i=0;i<f.length;i+=9){
    assert.ok(Math.abs(Math.hypot(...f.subarray(i+3,i+6))-1)<.01)
    points.push(f.subarray(i,i+3))
  }
  return points
}
const can=game.model('garden',0)
assert.notEqual(can.indices.length,base.model('garden',0).indices.length)
assert.ok(check(can).some(([x,y,z])=>Math.hypot(x+.86,y-.18,z)<.026))
const lights=game.model('camp',20)
assert.notEqual(lights.indices.length,base.model('camp',20).indices.length)
check(lights)
const offsets=new Uint32Array(pack.buffer,pack.byteOffset,7)
for(let i=0;i<6;i++){
  const points=pack.subarray(28+36*offsets[i],28+36*offsets[i+1])
  assert.ok(points.length>0 && points.length%108===0)
  const floats=new Float32Array(points.buffer,points.byteOffset,points.length/4)
  for(let j=0;j<floats.length;j+=9)assert.ok(floats.subarray(j,j+6).every(Number.isFinite))
}
for(const room of [1,4,8,4,9]){
  for(const engine of [base,game])engine.arrange(room,[])
  if(room===4)continue
  const a=base.frame(input,0,1),b=game.frame(input,0,1)
  assert.notEqual(a.scene[1],b.scene[1])
  assert.equal(a.objects.filter(Boolean).length,b.objects.filter(Boolean).length)
  assert.ok(b.indices.every(i=>i<b.vertices.length/36))
  if(room===1){
    // Six pots retain their tags, colored bands and soil. Check all five worktops too.
    for(let i=8;i<14;i++)assert.equal(b.objects[i]-b.objects[i-1],1092)
    const bytes=new Float32Array(b.vertices.buffer,b.vertices.byteOffset,b.vertices.length/4)
    const bench=pack.subarray(28+36*offsets[3],28+36*offsets[4])
    for(let i=-2;i<=2;i++){
      const first=b.indices[b.scene[0]+b.objects[6]]
      let found=false
      for(let j=first*9;j<bytes.length;j+=9){
        if(Math.abs(bytes[j]-bench.readFloatLE(0)-i*1.865)<1e-5 &&
           Math.abs(bytes[j+2]-bench.readFloatLE(8)+3.58)<1e-5 &&
           bytes[j+1]===bench.readFloatLE(4)){found=true;break}
      }
      assert.ok(found,'workbench '+i)
    }
  }
  if(room===8) for(let i=5;i<9;i++)assert.equal(b.objects[i]-b.objects[i-1],
    a.objects[i]-a.objects[i-1],'Adirondack chairs stay in place with the prop pack')
  if(room===9) assert.equal(b.objects[2]-b.objects[1],2478)
}
console.log('OpenVFX tools, greenhouse, lake, camp and mine passed')
