import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {sit} from '../web/bench.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const fresh=()=>game.frame([0,0,0,0,1.6,1.27,0],0,1)
for(let look=0;look<6;look++){
  game.arrange(0,[],Array(4).fill(look))
  fresh()
  const frame=fresh(), original=frame.instances.slice(), actors=frame.actors.slice(), camera=frame.camera.slice()
  const xyz=new Float32Array(frame.vertices.buffer,frame.vertices.byteOffset,frame.vertices.length/4)
  for(let id=0;id<4;id++){
    const start=frame.scene[34]*16+id*96, x=id%2?-4.41:-5.59
    function pose(ms,reduced=false){
      const f=fresh()
      sit(f,id,x,2,ms,reduced)
      assert.deepEqual(f.actors,actors)
      assert.deepEqual(f.camera,camera)
      assert.deepEqual(f.instances.subarray(0,start),original.subarray(0,start))
      assert.deepEqual(f.instances.subarray(start+96),original.subarray(start+96))
      return f.instances.slice(start,start+96)
    }
    const still=pose(0,true)
    assert.deepEqual(still,pose(3600000,true))
    const rest=pose(0), moving=pose(870)
    for(const j of [0,1,3,4,5]) assert.notDeepEqual(rest.slice(j*16,j*16+16),moving.slice(j*16,j*16+16))
    assert.ok(Array.from({length:16},(_,i)=>pose(i*500)).some(m=>Math.abs(m[18])>.25),'occasional glance')
    for(const m of [still,rest,moving,pose(4150),pose(8050)]){
      assert.ok(Math.abs(m[12]-x)<1e-5)
      let contact=Infinity
      for(let j=0;j<6;j++){
        const a=j*16, k=(8+6*id+j)*4
        assert.equal(m[a+15],1)
        for(let p=a;p<a+12;p+=4) for(let q=a;q<a+12;q+=4){
          const dot=m[p]*m[q]+m[p+1]*m[q+1]+m[p+2]*m[q+2]
          assert.ok(Math.abs(dot-Number(p===q))<1e-5)
        }
        for(const v of frame.indices.subarray(frame.scene[k],frame.scene[k]+frame.scene[k+1])){
          const i=v*9
          const y=m[a+1]*xyz[i]+m[a+5]*xyz[i+1]+m[a+9]*xyz[i+2]+m[a+13]
          const z=m[a+2]*xyz[i]+m[a+6]*xyz[i+1]+m[a+10]*xyz[i+2]+m[a+14]
          if(z<2.415) contact=Math.min(contact,y)
          if(j>=4 && xyz[i+1]<.04 && id!==2) assert.ok(z>2.415,'boots reach past the slats')
        }
      }
      assert.ok(contact>.56 && contact<.675,`walker ${id} outfit ${look} contact ${contact}`)
    }
    assert.deepEqual(fresh().instances,original)
  }
}

game.arrange(0,[],[0,0,0,0])
game.select(3)
for(const swing of [-.48,0,.48]){
  const f=game.frame([0,0,swing,0,1.6,1.27,0,6],0,1)
  const legs=f.scene[34]*16+3*96+4*16
  for(const side of [0,1]){
    const leg=legs+side*16
    assert.ok(f.instances[leg+5]>.96,'Harry keeps his legs nearly vertical through a stride')
    assert.ok(Math.sign(f.instances[leg+9]) === Math.sign(side ? -swing : swing))
  }
  sit(f,3,0,0,0,true)
  for(const leg of [legs,legs+16])
    assert.ok(-f.instances[leg+6]>.95,'Harry shows both soles when seated')
}
console.log('🪑 Bench poses and Harry’s walking stride passed')
