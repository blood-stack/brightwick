import assert from 'node:assert/strict'
import {sleepTogether} from '../web/camp-sleep.js'

const beds=[-2.4,2.4,-.8,.8], heads=[1.385,1.31,.538,.647]
const covers=['fir','rose','lake','sun']
const scene=new Uint32Array(128)
scene.set([2,6],26)
scene[34]=8
const actors=new Float32Array([1,1,2,0,-1,2,-1,0,.4,1.4,0,0,-.4,2.6,3,0])
const instances=new Float32Array(32*16).fill(7)
const saved=actors.slice()
function sample(ms,reduced=false){
  const frame={actors,scene,instances,parts:['lamp']}
  sleepTogether(frame,ms,reduced,covers)
  assert.notEqual(frame.instances,instances)
  assert.notEqual(frame.actors,actors)
  assert.deepEqual(actors,saved)
  assert.ok(instances.every(n=>n===7))
  assert.equal(frame.parts[0],'lamp')
  assert.deepEqual(frame.parts.slice(1).map(p=>p.mesh),covers)
  assert.ok(frame.instances.every(Number.isFinite))
  for(const [i,p] of frame.parts.slice(1).entries()){
    assert.ok(p.matrix.every(Number.isFinite))
    assert.ok(Math.abs(p.matrix[12]-beds[i])<1e-5)
  }
  return frame
}
for(const t of [0,15000,20000]){
  const frame=sample(t)
  assert.deepEqual(frame.instances,instances)
  assert.deepEqual(frame.actors,actors)
  assert.ok(Math.abs(frame.parts[1].matrix[5]-.38)<1e-5)
}
const sleep=sample(7000)
for(let id=0;id<4;id++){
  const m=sleep.instances, k=(9+id*6)*16
  assert.ok(Math.abs(m[k+12]-beds[id])<1e-5)
  assert.ok(Math.abs(m[k+14]+heads[id]*m[k+6]+1.48)<.02)
  assert.ok(m[k+9]>.98,'face points up')
  assert.ok(m[k+13]>.38 && m[k+13]<.50,'head on pillow')
  assert.equal(sleep.actors[id*4],m[(4+id)*16+12])
  assert.equal(sleep.actors[id*4+1],m[(4+id)*16+14])
  assert.ok(sleep.parts[id+1].matrix[5]>.9)
}
assert.notDeepEqual(sample(1000).actors,actors)
assert.notDeepEqual(sample(14000).actors,sleep.actors)
assert.notDeepEqual(sample(6000).parts,sleep.parts)
assert.deepEqual(sample(500,true),sample(14300,true))
for(let t=250;t<15000;t+=250){
  const {instances:m}=sample(t)
  for(let k=8*16;k<m.length;k+=16){
    if(m[k]===7) continue
    for(const offset of [0,4,8]) assert.ok(Math.abs(Math.hypot(...m.slice(k+offset,k+offset+3))-1)<1e-6)
  }
}
assert.equal(sample(1000).asleep,false)
assert.equal(sleep.asleep,true)
assert.equal(sample(300,true).asleep,true)
assert.equal(sample(14500).asleep,false)
