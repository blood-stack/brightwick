import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bulbs} from '../web/daylight.js'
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
  if(room===8)assert.equal(a.scene[1],b.scene[1],'lake uses the same tiny LEDs with either pack')
  else assert.notEqual(a.scene[1],b.scene[1])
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
  if(room===8)for(const frame of [a,b]){
    const v=new Float32Array(frame.vertices.buffer,frame.vertices.byteOffset,frame.vertices.length/4)
    const strand=frame.indices.subarray(frame.scene[0]+frame.objects[8],frame.scene[0]+frame.objects[9])
    const halos=bulbs(frame)
    for(let j=0;j<halos.length;j+=7)
      assert.ok(halos[j+1]<2 || Math.abs(halos[j+2]+1.31)>.2,'no oversized night glow on the strand')
    const colors=new Uint32Array(v.buffer,v.byteOffset,v.length)
    const leds=strand.filter(j=>frame.vertices[j*36+35]===35)
    assert.equal(new Set(Array.from(leds,j=>colors[j*9+8])).size,4,'four LED colors')
    const points=Array.from(strand,j=>[v[j*9],2.44+.077*v[j*9]**2-v[j*9+1]])
    for(let i=0;i<8;i++){
      const x=i*.6-2.1
      const drop=points.filter(([px])=>Math.abs(px-x)<.1).map(([,d])=>d)
      const bulb=leds.filter(j=>Math.abs(v[j*9]-x)<.3)
      assert.ok(bulb.length && bulb.every(j=>Math.abs(v[j*9]-x)<.04),'tiny LED '+i)
      assert.ok(Math.max(...drop)>.12 && Math.max(...drop)<.18,'short hanging LED '+i)
      assert.ok(drop.some(d=>d>.04&&d<.13),'socket '+i)
      if(i<7)assert.ok(!points.some(([px,d])=>Math.abs(px-x-.3)<.14 && d>.05),'clear gap '+i)
    }
  }
  if(room===9) assert.equal(b.objects[2]-b.objects[1],2478)
}
console.log('OpenVFX tools, greenhouse, lake, camp and mine passed')
