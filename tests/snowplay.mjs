import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {snowmen} from '../web/landmarks.js'
import {volley} from '../web/snowplay.js'

const wasm=new URL('../web/brightwick.wasm',import.meta.url)
const game=await owner(readFileSync(existsSync(wasm)?wasm:new URL('../deploy/brightwick.wasm',import.meta.url)))
for(const [index,[x,z]] of snowmen.entries()) for(const reduced of [false,true]){
  for(let player=0;player<4;player++){
    game.select(player)
    const rally=volley(index,x,z,reduced)
    const view=()=>{
      const f=game.frame([0,0,0,0,1,1,0],0,1)
      const before=[f.instances,f.camera,f.actors]
      const copies=before.map(v=>v.slice())
      rally.view(f,390,844)
      assert.deepEqual(before,copies)
      assert.ok(f.camera.every(Number.isFinite) && f.instances.every(Number.isFinite))
      assert.equal(f.instances[f.scene[34]*16+player*96+12],Math.fround(x+1.7))
      return f
    }
    const ball=view().parts[0].mesh
    assert.ok(ball.indices.length && ball.indices.every(i=>i*36<ball.vertices.length))
    assert.equal(rally.hit(),false)
    for(let n=1;n<=3;n++){
      for(let i=0;i<40 && rally.label!=='Catch!';i++) rally.step(50)
      assert.equal(rally.label,'Catch!')
      rally.step(250)
      assert.equal(rally.hit(),true)
      assert.equal(rally.hit(),false)
      assert.equal(rally.score,n)
      rally.step(80)
      const f=view()
      assert.equal(f.parts.length>1,!reduced)
      assert.ok(f.parts.every(p=>p.mesh===ball && p.matrix.every(Number.isFinite)))
      rally.step(600)
      assert.equal(view().snowBounce?.index,reduced?undefined:index)
    }
    rally.step(1000)
    assert.ok(rally.finished)
    assert.equal(rally.hit(),false)
  }
  const miss=volley(index,x,z,reduced)
  miss.step(1700)
  assert.equal(miss.hit(),false)
  assert.match(miss.label,/Splat/)
  miss.step(200)
  const frame=game.frame([0,0,0,0,1,1,0],0,1)
  miss.view(frame,844,390)
  const camera=frame.camera
  const feet=(1-camera[1]*(x+1.7)-camera[9]*(z+.24)-camera[13])*195
  assert.ok(390-feet>=112,'shoes clear stars and catch control on short screens')
  const [puddle]=frame.parts
  assert.equal(puddle.matrix[5]<puddle.matrix[0],!reduced)
  miss.step(900)
  assert.ok(miss.finished)
  assert.equal(miss.score,0)
}
