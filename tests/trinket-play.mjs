import assert from 'node:assert/strict'
import {actions,play} from '../web/trinket-play.js'

const loads=new Set()
function model(family,id){
  const key=family+id
  assert.ok(!loads.has(key),'reloaded '+key)
  loads.add(key)
  return key
}

assert.equal(actions.length,8)
assert.equal(new Set(actions).size,8)
for(let kind=0;kind<8;kind++){
  function pose(elapsed,turn=0,reduced=false){
    const frame={parts:[]}
    const duration=play(frame,{kind,x:2,z:-3,turn},elapsed,reduced,model)
    return {duration,parts:frame.parts}
  }
  const {duration,parts}=pose(700)
  assert.ok(kind===3 ? duration===Infinity : Number.isFinite(duration) && duration>700)
  assert.ok(parts.length && parts.length<=8)
  assert.notDeepEqual(pose(400),pose(700))
  assert.deepEqual(pose(400,0,true),pose(700,0,true))
  if(kind!==3) assert.deepEqual(pose(duration).parts,[])
  for(let turn=0;turn<4;turn++){
    const rotated=pose(700,turn).parts
    const a=turn*Math.PI/2
    for(const [i,{matrix:m,mesh}] of parts.entries()){
      const {matrix:r}=rotated[i]
      assert.equal(mesh,rotated[i].mesh)
      assert.ok(r.every(Number.isFinite))
      assert.equal(m[13],r[13])
      assert.ok(Math.abs(r[12]-2-(m[12]-2)*Math.cos(a)-(m[14]+3)*Math.sin(a))<1e-5)
      assert.ok(Math.abs(r[14]+3-(m[14]+3)*Math.cos(a)+(m[12]-2)*Math.sin(a))<1e-5)
    }
  }
}
