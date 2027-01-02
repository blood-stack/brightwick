import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {dance,emotes} from '../web/emotes.js'
import {poolMotion} from '../web/swim-motion.js'

const rigid=process.argv.includes('--rigid')
const rig=rigid?null:await import('../web/limbs.js')
const game=await owner(readFileSync(process.env.BRIGHTWICK_WASM || 'web/brightwick.wasm'),null,readFileSync('web/wardrobe.bin'))
if(!rigid){
  for(let outfit=0;outfit<19;outfit++){
    game.arrange(0,[],[outfit,outfit,outfit,outfit])
    const frame=game.frame([0,0,0,0,1.6,1.27,0],0,1)
    const {scene,vertices,indices}=frame,weights=rig.skin(frame)
    const xyz=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
    for(let n=0;n<24;n++){
      const row=32+4*n,points=new Set(indices.subarray(scene[row],scene[row]+scene[row+1]))
      let knee=0
      for(const p of points){
        assert.equal(weights[4*p],n+1)
        const y=xyz[9*p+1],part=n%6
        if(part<2 || (part>=4 && y<.05 && n!==16 && n!==17)){
          assert.equal(weights[4*p+1],0)
          assert.equal(weights[4*p+2],0)
        }
        if(y>.32 && y<.40)knee++
      }
      if(n<12 && n%6>=4 && outfit<6)assert.ok(knee>=12,'Missing knee ring')
    }
  }
  game.arrange(0,[],[0,0,0,0])
  const instances=new Float32Array(24*16), flex=new Float32Array(24)
  for(let i=0;i<instances.length;i+=16)instances.set([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],i)
  rig.pose({instances,scene:{34:0}},flex)
  assert.ok(flex.every(x=>x===0),'neutral pose')
}
const swim=poolMotion({leader:2})
const holdout=process.argv.includes('--holdout')
const cases=holdout?[1,3,4,7]:[-1,0,2,5,6]
const scores=[]
for(const move of cases){
  let active=0,pass=0
  for(let id=move===7?2:0;id<4;id++){
    game.select(id)
    game.reset()
    if(move===7){game.arrange(2,[]);game.arrange(6,[],[0,0,0,0],0,1)}
    if(move<0)assert.ok(game.resume({room:0,x:-5,z:6,yaw:Math.PI/2}))
    const input=[Number(move<0),0,0,0,1.6,1.27,0]
    const frame=game.frame(input,0,1)
    const {scene,vertices,indices}=frame
    const v=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
    const weights=rig?.skin(frame)
    const flex=new Float32Array(24)
    const limbs=[2,3,4,5].map(j=>{
      const n=id*6+j, row=(8+n)*4
      const points=[...new Set(indices.slice(scene[row],scene[row]+scene[row+1]))]
      if(!rigid)for(const p of points)assert.equal(weights[4*p],n+1)
      return {n,points,peak:0,active:false}
    })
    const duration=move<0?1500:move===7?15000:emotes[move].duration
    for(let i=0;i<duration*.03;i++){
      const f=game.frame(input,move<0?2:0,1)
      if(move===7)swim(f,i/30)
      else if(move>=0)dance(f,move,i*1000/30)
      const m=f.instances,b=(scene[34]+id*6)*16
      rig?.pose(f,flex)
      for(const limb of limbs){
        const {n,points}=limb,k=(scene[34]+n)*16
        const dot=m[b+4]*m[k+4]+m[b+5]*m[k+5]+m[b+6]*m[k+6]
        if(dot<Math.cos(.15))limb.active=true
        assert.ok(flex[n]>=0 && flex[n]<=1)
        if(!rigid)for(const p of points){
          const y=m[k+1]*v[p*9]+m[k+5]*v[p*9+1]+m[k+9]*v[p*9+2]+m[k+13]
          const t=Math.max(0,Math.min(1,(y-.01)/.13))
          const amount=flex[n]*(f.swimWater?1:t*t*(3-2*t))
          const dz=weights[4*p+2],dh=weights[4*p+1]
          limb.peak=Math.max(limb.peak,amount*.001*Math.sqrt(dh*dh+dz*dz))
          if(move!==6)continue
          const dy=amount*.001*(m[k+5]*weights[4*p+1]+m[k+9]*weights[4*p+2])
          assert.ok(y+dy>=-.0001,'Break floor '+[id,n,i,y,dy])
        }
      }
      rig?.pose({...f,reducedMotion:true},flex)
      assert.ok(flex.every(x=>x===0))
    }
    for(const limb of limbs)if(limb.active){
      active++
      if(limb.peak>=(id<2?.03:.01))pass++
    }
  }
  const name=move<0?'Walk':move===7?'Pool':emotes[move].name
  assert.ok(active>0)
  scores.push(100*pass/active)
  console.log(name,pass+'/'+active)
}
const score=scores.reduce((a,b)=>a+b)/scores.length
console.log('Articulation coverage',score.toFixed(1)+'%')
if(!rigid)assert.ok(score>=95)
