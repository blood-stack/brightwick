import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'

const game=await owner(readFileSync('web/brightwick.wasm'))
const idle=[0,0,0,0,1.6,1.27,0]
for(const id of [0,1,2,3]) {
  game.select(id)
  game.reset()
  for(const room of [0,1,2,3]) {
    if(room===3) for(const step of [0,15]) game.arrange(step,[])
    game.arrange(room,[],[1,2,1,2])
    const spot=game.position()
    const before=game.frame(idle,0,1).actors.slice()
    const frame=game.frame([...idle,10],0,1)
    assert.equal(frame.staged,true,'a story is a temporary tableau')
    assert.equal(frame.ensemble,true,'always include the four dressed walkers')
    assert.equal(frame.scene[23],1,'the guest is a single 3D snowball')
    assert.ok(frame.scene[27]>=5,'the guest and company all cast shadows')
    assert.equal(frame.footprints,undefined)
    const ball=frame.scene[22]*16, floor=room?2.3:7.22
    assert.ok(Math.abs(frame.instances[ball+14]-floor)<1.4)
    for(let i=0;i<4;i++) {
      assert.ok(Math.abs(frame.actors[4*i+1]-floor)<1.1)
      assert.ok(Math.abs(frame.actors[4*i])<2.3)
    }
    for(let i=1;i<4;i++) assert.ok(Math.abs(frame.actors[i*4]-frame.actors[(i-1)*4])>.91)
    assert.deepEqual(game.position(),spot)
    assert.deepEqual(game.frame(idle,0,1).actors,before)
  }
  game.arrange(0,[])
}
console.log('Snow Ball staging leaves every room, walker and position intact')

const {stage}=await import('../web/party.js')
game.select(0)
game.reset()
for(const room of [0,1,2,3]){
  if(room===3) for(const step of [0,15]) game.arrange(step,[])
  game.arrange(room,[])
  const present=(time,reduced=false)=>{
    const f=game.frame([...idle,10],0,1)
    stage(f,320,568,130,time,reduced,{id:'party',speaker:-1})
    if(!room) {
      const v=new Float32Array(f.vertices.buffer,f.vertices.byteOffset,f.vertices.length/4)
      const m=f.camera
      let roof=-Infinity
      for(let j=f.scene[0]+f.objects[0];j<f.scene[0]+f.objects[1];j++) {
        const a=f.indices[j]*9
        if(v[a+1]>2) roof=Math.max(roof,m[1]*v[a]+m[5]*v[a+1]+m[9]*v[a+2]+m[13])
      }
      assert.ok(roof<m[9]*6.36+m[13]-.02,'the entire roof stays below the guest')
    }
    const first=f.scene[34]*16
    const all=f.instances.slice(first,first+384)
    assert.ok(all.every(Number.isFinite))
    for(let i=0;i<4;i++) {
      const a=f.actors, m=f.camera
      assert.ok(Math.abs(m[0]*a[i*4]+m[8]*a[i*4+1]+m[12])<.87,'every dancer fits')
    }
    return {all,guest:f.instances.slice(f.scene[22]*16,f.scene[22]*16+16),camera:f.camera.slice()}
  }
  const start=present(510), end=present(1120)
  assert.deepEqual(start.camera,end.camera)
  for(let i=0;i<4;i++)assert.notDeepEqual(start.all.slice(i*96,i*96+96),end.all.slice(i*96,i*96+96))
  assert.notDeepEqual(start.guest,end.guest,'the guest dances too')
  assert.deepEqual(present(510,true),present(1120,true),'steady group with reduced motion')
}
console.log('Four dances and one guest fit the story frame across rooms')

for(const adult of [0,1]) for(const child of [2,3]){
  game.select(adult)
  game.reset()
  if(adult===1 && child===2){
    assert.equal(game.carry(child),false,'Filippe starts just outside Helen’s reach')
    game.frame([-1,0,...idle.slice(2)],6,1)
  }
  assert.equal(game.carry(child),true)
  assert.ok(Math.cos(game.frame(idle,0,1).actors[adult*4+2])<-.99,'show the bag on pickup')
  assert.equal(game.carry(5-child),false)
  for(let i=0;i<12;i++) game.frame([0,1,...idle.slice(2)],6,1)
  const riding=game.frame(idle,0,1)
  assert.equal(riding.parts.length,1)
  assert.equal(riding.parts[0].matrix[14],riding.actors[adult*4+1])
  assert.ok(riding.parts[0].mesh.indices.length>100)
  assert.equal(game.carry(child),true)
  const down=game.frame(idle,0,1)
  const a=down.actors
  const gap=Math.hypot(a[adult*4]-a[child*4],a[adult*4+1]-a[child*4+1])
  assert.ok(gap>.62 && gap<2.5)
  assert.equal(down.parts,undefined)
}
game.select(0)
game.reset()
assert.ok(game.carry(2))
game.select(1)
assert.equal(game.carry(2),false)
assert.ok(game.carry(3))
assert.equal(game.frame(idle,0,1).parts.length,2)
assert.equal(game.frame([...idle,10],0,1).parts,undefined)
game.select(2)
assert.equal(game.frame(idle,0,1).parts.length,1)
assert.equal(game.carry(3),false)
game.reset()
assert.equal(game.frame(idle,0,1).parts,undefined)
game.select(0)
assert.ok(game.carry(3))
game.arrange(2,[])
assert.equal(game.carry(2),false)
game.arrange(0,[])
assert.deepEqual([...game.frame(idle,0,1).riders],[0,0])
console.log('Both parents can carry, release and switch to either rider')
