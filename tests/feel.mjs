import assert from 'node:assert/strict'
import {configure, frame, hit, level, reset, shiftCamera} from '../web/feel.js'
import {effects, mixer} from '../web/audio.js'

const near=(a,b,tolerance=1e-9)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} != ${b}`)

// A hit scales with force and never exceeds the six pixel ceiling.
reset()
hit(0)
assert.equal(level(),0)
hit(.5)
near(level(),3)
hit(1)
near(level(),6)
hit(4)
near(level(),6)

// The same elapsed time decays the same amount whatever the refresh rate.
reset()
hit(1)
for(let i=0;i<6;i++)frame(1000/60)
const desktop=level()
reset()
hit(1)
let left=100
while(left>0){
  const dt=Math.min(left,1000/144)
  frame(dt)
  left-=dt
}
near(desktop,level(),1e-6)
near(desktop,6*0.82**6,1e-9)

// Shake stops inside a fifth of a second and then stays exactly still.
reset()
hit(1)
let ms=0
while(level()>0 && ms<400){
  frame(1000/60)
  ms+=1000/60
}
assert.equal(level(),0)
assert.ok(ms<300,`shake lasted ${Math.round(ms)} ms`)
assert.ok(frame(1000/60)[0]===0)

// Offsets stay inside the amplitude and the two axes drift apart.
reset()
hit(1)
const seen=[]
for(let i=0;i<6;i++)seen.push(frame(1000/60))
const peak=seen.reduce((a,o)=>Math.max(a,Math.abs(o[0])),0)
assert.ok(peak<=6)
assert.ok(seen.every(([,y])=>Math.abs(y)<=6*0.72))
assert.ok(seen.some(([,y])=>y!==0))
assert.equal(new Set(seen.map(([x])=>Number(x.toFixed(6)))).size,seen.length)

// Reduced motion and the unchecked setting both silence the camera.
reset()
configure({reduced:true})
hit(1)
assert.equal(level(),0)
assert.deepEqual(frame(1000/60),[0,0])
configure({reduced:false})
hit(1)
near(level(),6)
configure({off:true})
hit(1)
assert.equal(level(),0)
assert.deepEqual(frame(1000/60),[0,0])
configure({off:false})
hit(1)
near(level(),6)

// Projection offsets follow clip space, where x grows right and y grows up.
const camera=new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])
const moved=new Float32Array(camera)
shiftCamera(moved,[2,3],400,300)
near(moved[12],.01,1e-6)
near(moved[13],.02,1e-6)
const still=new Float32Array(camera)
shiftCamera(still,[0,0],400,300)
assert.deepEqual([...still],[...camera])

// Sound cues drift a few percent per play, so one sample does not sound frozen.
const sources=[]
const param=()=>({value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}})
const ctx={
  currentTime:1,state:'suspended',
  createGain(){return {connect(){},gain:param()}},
  createBufferSource(){return {playbackRate:param(),connect(){},start(){sources.push(this)},stop(){}}},
  resume(){this.state='running'},suspend(){this.state='suspended'}
}
const loads=new Map()
const sound=mixer(()=>ctx,name=>new Promise(resolve=>loads.set(name,()=>resolve({name}))))
sound.unlock()
await new Promise(resolve=>setImmediate(resolve))
loads.get('effects.wav')()
await new Promise(resolve=>setImmediate(resolve))
const names=Object.keys(effects)
for(let i=0;i<60;i++)sound.cue(names[i%names.length])
for(const forced of [.88,1.2]){
  for(let i=0;i<12;i++)sound.cue('metal_anvil',.6,forced)
}
const plain=sources.slice(0,60).map(s=>s.playbackRate.value)
assert.ok(plain.every(rate=>rate>=.95 && rate<=1.05))
assert.ok(new Set(plain.map(rate=>rate.toFixed(4))).size>20)
for(const rate of sources.slice(-12).map(s=>s.playbackRate.value))
  assert.ok(rate>=.88*.95 && rate<=1.2*1.05)

console.log('Impact shake, reduced motion, projection offsets and pitch drift passed')
