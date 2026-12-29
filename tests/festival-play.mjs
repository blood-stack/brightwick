import assert from 'node:assert/strict'
import {actions,play} from '../web/festival-play.js'

const loads=[]
const model=(family,index)=>{ loads.push([family,index]); return family }
function sample(kind,elapsed,turn=0,reduced=false) {
  const frame={parts:[]}
  const duration=play(frame,{kind,x:2,z:-3,turn},elapsed,reduced,model)
  assert.equal(duration,kind===4?Infinity:3200)
  return frame.parts
}
for(let kind=1;kind<=5;kind++) {
  assert.ok(actions[kind])
  const pose=sample(kind,1100)
  assert.ok(pose.length && pose.length<=10)
  assert.notDeepEqual(pose,sample(kind,1700))
  assert.deepEqual(sample(kind,500,0,true),sample(kind,2000,0,true))
  const turned=sample(kind,1100,1)
  for(const [i,{matrix:m}] of pose.entries()) {
    assert.ok(m.every(Number.isFinite) && m[13]>.5)
    const n=turned[i].matrix
    assert.ok(Math.abs(n[12]-2-(m[14]+3))<1e-5)
    assert.ok(Math.abs(n[14]+3+(m[12]-2))<1e-5)
  }
  if(kind!==4) assert.deepEqual(sample(kind,3200),[])
}
assert.deepEqual(loads,[['guide',0],['kitchen',8],['garden',1]])
