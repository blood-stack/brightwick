import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sightlines} from '../web/sightlines.js'
import {owner} from '../web/runtime.js'
import {pines,snowmen,bench} from '../web/landmarks.js'
import {nearby,restore,rest,flurry} from '../web/playground.js'

assert.equal(nearby(0,3),undefined)
assert.deepEqual(restore({scores:[4,-2,1]}),{scores:[0,0]})
assert.deepEqual(restore({scores:[1,3]}),{scores:[1,3]})
assert.deepEqual(restore({scores:{0:2}}),{scores:[0,0]})
for(const [i,[x,z]] of snowmen.entries()) {
  assert.equal(nearby(x,z+1.2).kind,'snowplay')
  assert.equal(nearby(x,z-1.2).index,i)
}
assert.equal(nearby(0,8).kind,'wish')
assert.equal(nearby(bench.x,bench.z+1.25).kind,'bench')
const game=await owner(readFileSync('web/brightwick.wasm'))
const input=[0,0,0,0,1.6,1.27,0,8]
for(let actor=0;actor<4;actor++){
  game.select(actor)
  const before=game.position()
  const f=game.frame(input,0,1)
  const friend=(actor+2)%4
  rest(f,320,568,friend,500,false)
  const visible=sightlines(f,new Uint8Array(f.vertices.length/36))(f)
  assert.equal(visible.fades.some(Boolean),false,'the prop we sit on stays solid')
  for(const [index,id] of [actor,friend].entries()) {
    const x=bench.x+(index?1:-1)*.60, z=bench.z
    assert.ok(Math.abs(f.actors[id*4]-x)<.01)
    assert.ok(Math.abs(f.actors[id*4+1]-z)<.32)
    assert.ok(Math.abs(f.instances[(f.scene[26]+f.scene[27]-5+id)*16+12]-x)<.01,'shadow under seated friend')
  }
  for(const [x,z,r] of pines){
    const m=f.camera, dx=x-bench.x,dz=z-bench.z
    if(m[2]*dx+m[10]*dz>=0) continue
    const side=Math.abs(m[0]*dx+m[8]*dz)/Math.hypot(m[0],m[8])
    assert.ok(side>1.06+1.22*r,'both friends stay clear of the foreground pine')
  }
  assert.deepEqual(game.position(),before)
}
for(const [i,[x,z,scale]] of pines.entries()){
  const f=game.frame(input,0,1)
  const prop=nearby(x+scale+.7,z)
  assert.equal(prop.index,i)
  assert.equal(prop.kind,'fir')
  const snow=flurry(f,prop,740,false,game.model('guide',0))
  assert.ok(snow.length>=8 && snow.every(p=>p.matrix.every(Number.isFinite)))
}
const failed=[]
for(let id=0;id<4;id++) for(const goal of [7.4,7.72]) for(let ticks=1;ticks<=6;ticks++){
  game.select(id);game.reset()
  let elapsed=0,f=game.frame([0,0,0,0,.46,1,0],0,1)
  for(;;) {
    const [x,z]=f.actors.subarray(id*4,id*4+2)
    const d=Math.hypot(x,goal-z)
    if(d<.22) break
    if(elapsed>600){failed.push({id,goal,ticks,at:[x,z],ball:[f.instances[f.scene[22]*16+12],f.instances[f.scene[22]*16+14]]});break}
    f=game.frame([-x/d,(goal-z)/d,Number(d>.65),0,.46,1,0],ticks,1)
    elapsed+=ticks
  }
}
assert.deepEqual(failed,[],'Every walker can reach both tree invitations across 1–6 tick frames')
console.log('All outdoor prompts, seats, seated shadows, firs and snow scores passed')
