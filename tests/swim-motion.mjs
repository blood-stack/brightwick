import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {poolMotion} from '../web/swim-motion.js'
import {open} from '../web/swim-lesson.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
game.arrange(2,[])
game.arrange(6,[],[0,2,1,2],0,1)
let ms=0
const root={querySelector:()=>({getBoundingClientRect:()=>({top:560})})}
const ctx={model:game.model,root,leader:0,elapsed:()=>ms,send:()=>true}
function sample(time,lesson){
  ms=time
  const f=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
  lesson.frame()
  lesson.view(f,880,660)
  return f
}
function joint(f,id,j){
  const offset=(f.scene[34]+6*id+j)*16
  return f.instances.slice(offset,offset+16)
}
function point(m,x,y,z=0){
  return [0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12])
}
function distance(a,b){return Math.hypot(...a.map((v,i)=>v-b[i]))}

const lesson=open(ctx)
const demo=sample(1200,lesson)
assert.ok(Math.abs(joint(demo,2,0)[5])<.5,'Filippe should be horizontal in the water during his crawl')
assert.ok(joint(demo,3,0)[5]>.84,'Harry waits upright in the shallows')
const sweep=[],tail=[],paddle=[],kicks=[]
const crawlReach=[0,0]
let sprayed=0
for(let t=7000;t<13500;t+=40){
  const f=sample(t,lesson)
  assert.ok(f.swimWater && f.swimWater.swimmers.length===2)
  assert.equal(f.swimWater.time,t/1000)
  for(const id of [2,3]){
    const body=joint(f,id,0)
    assert.ok(body[5]<.8,'swimming bodies tilt forward')
    assert.ok(point(joint(f,id,1),0,id===2?.538:.647)[1]>.21,'faces clear the water')
    for(const j of [1,2,3,4,5]){
      const side=j%2?1:-1
      const anchor=j===1?[0,.44]:j<4?[side*.18,.38]:id===2?[side*.055,.055]:[side*.097,.245]
      assert.ok(distance(point(body,...anchor),point(joint(f,id,j),...anchor))<1e-5,'attached joint '+j)
    }
    const tip=j=>point(joint(f,id,j),(j%2?1:-1)*.18,id===2?.06:.07)[1]
    if(id===2){
      const yaw=f.actors[8]
      const lateral=m=>-m[4]*Math.cos(yaw)+m[6]*Math.sin(yaw)
      const left=joint(f,id,4),right=joint(f,id,5)
      sweep.push(lateral(body))
      tail.push((lateral(left)+lateral(right))/2)
      assert.ok(Math.abs(left[5]-right[5])<.15,'paired tail flex')
      assert.ok(Math.max(tip(2),tip(3))<.36,'foreflippers steer below the shoulders')
    }else if(t<9500)paddle.push(tip(2))
    else if(t>10300){
      kicks.push(joint(f,id,4)[5]-joint(f,id,5)[5])
      const yaw=f.actors[14]
      for(const j of [2,3]){
        const paw=joint(f,3,j)
        const forward=-.31*(paw[4]*Math.sin(yaw)+paw[6]*Math.cos(yaw))
        crawlReach[j-2]=Math.max(crawlReach[j-2],forward)
      }
    }
  }
  if(f.parts?.length){
    assert.ok(f.swimWater.impacts.length)
    for(const {matrix:m} of f.parts){
      assert.ok(m.every(Number.isFinite))
      assert.ok(Math.abs(m[12])<3.27 && Math.abs(m[14]+3.5)<2.27)
    }
    if(f.parts.some(p=>p.matrix[13]>.32))sprayed++
  }
}
assert.ok(Math.min(...sweep)<-.1 && Math.max(...sweep)>.1,'pelvis sweeps both ways')
assert.ok(Math.min(...tail)<-.45 && Math.max(...tail)>.45,'tail amplifies the sweep')
assert.ok(Math.max(...paddle)<.44 && Math.max(...paddle)-Math.min(...paddle)>.15,'Harry scoops near the surface')
assert.ok(crawlReach.every(v=>v>.29),'Harry reaches both paws nearly a full arm forward in crawl')
assert.ok(Math.min(...kicks)<-.3 && Math.max(...kicks)>.3,'Harry keeps his flutter kick')
assert.ok(sprayed>30,'sustained splashes above water')
const joined=sample(11320,open(ctx))
const repeat=sample(11320,lesson)
assert.deepEqual(joined.swimWater,repeat.swimWater)
assert.deepEqual(joined.parts,repeat.parts)
const quiet=open({...ctx,reducedMotion:true})
assert.deepEqual(sample(7600,quiet).swimWater,sample(8700,quiet).swimWater)
assert.equal(sample(9300,quiet).parts?.length??0,0)
assert.equal(sample(15000,lesson).parts?.length??0,0)

for(const leader of [0,1,2,3]){
  const motion=poolMotion({leader})
  let previous
  for(let i=0;i<=1500;i++){
    const f={actors:new Float32Array(16),instances:new Float32Array(32*16),scene:{34:4,26:0}}
    motion(f,i/100)
    if(previous)for(let j=16*16;j<28*16;j++){
      assert.ok(Math.abs(f.instances[j]-previous[j])<.21,'smooth stroke at '+i/100+' s, joint '+(Math.floor(j/16)-16))
    }
    previous=f.instances
  }
}
console.log('🏊 Crawl, paddle, connected joints, paired tail sweep, stroke spray and reduced motion passed')
