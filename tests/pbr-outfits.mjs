import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {looks} from '../web/boutique.js'

const baseline=execFileSync('git',['show','039d2d0:web/wardrobe.bin'],{maxBuffer:2<<20})
const pack=readFileSync('web/wardrobe.bin')
const wasm=readFileSync('web/brightwick.wasm')
const [before,after]=await Promise.all([baseline,pack].map(bytes=>owner(wasm,null,bytes)))
assert.equal(pack.length,baseline.length)
assert.deepEqual(pack.subarray(0,484),baseline.subarray(0,484))
const vector=(bytes,i)=>[0,2,4].map(offset=>bytes.readInt16LE(i+offset))
const changes=[]
for(let index=0;index<20;index++){
  const name=looks[Math.floor(index/5)][6+index%5]
  let moved=0,peak=0,updated=0
  const seams=new Map()
  for(let joint=6*index;joint<6*index+6;joint++){
    const start=pack.readUInt32LE(joint*4),end=pack.readUInt32LE(joint*4+4)
    assert.deepEqual(pack.subarray(start,start+8),baseline.subarray(start,start+8))
    const first=start+8,last=first+16*pack.readUInt32LE(start)
    assert.deepEqual(pack.subarray(last,end),baseline.subarray(last,end),name+' topology')
    for(let i=first;i<last;i+=16){
      const old=vector(baseline,i),xyz=vector(pack,i),key=old.join(',')
      const delta=Math.hypot(...xyz.map((x,k)=>x-old[k]))
      if(delta>0)moved++
      peak=Math.max(peak,delta)
      if(seams.has(key))assert.deepEqual(xyz,seams.get(key),name+' split a seam')
      seams.set(key,xyz)
      assert.equal(pack.readUInt32LE(i+12),baseline.readUInt32LE(i+12),name+' changed UV')
      const normal=vector(pack,i+6)
      if(normal.some((x,k)=>x!==baseline.readInt16LE(i+6+k*2)))updated++
      assert.ok(Math.abs(Math.hypot(...normal)/32767-1)<.001,name+' normal')
    }
  }
  assert.ok(moved>100 && peak>=4 && peak<=22,name+' must have a sculpted, bounded profile')
  assert.ok(updated>100,name+' must have updated normals')
  changes.push(moved)
}
function actorBytes(game,wear,id,room,variant){
  if(room)for(const step of room===6?[2]:[2,12,7])game.arrange(step,[],wear)
  game.arrange(room,[],wear,0,variant)
  const {scene,vertices,indices}=game.frame([0,0,0,0,1.5,1.27,0],0,1)
  const row=32+id*24
  const result=[]
  for(const n of new Set(indices.subarray(scene[row],scene[row+20]+scene[row+21]))) {
    result.push(vertices.subarray(36*n,36*n+36))
  }
  return Buffer.concat(result)
}
let changed=0
for(let id=0;id<4;id++){
  for(let slot=0;slot<14;slot++){
    const wear=[6,9,8,10]
    wear[id]=slot
    const same=actorBytes(before,wear,id,0,0).equals(actorBytes(after,wear,id,0,0))
    assert.equal(!same,slot>=6&&slot<=10,looks[id][slot])
    if(!same)changed++
  }
  if(id>=2)for(const room of [6,17]){
    const args=[[6,8,9,10],id,room,1]
    assert.deepEqual(actorBytes(before,...args),actorBytes(after,...args))
  }
}
assert.equal(changed,20)
console.log('20 fitted meshes,',changes.reduce((a,b)=>a+b),'moved vertices, 36 original looks and swim/bath overrides intact')
