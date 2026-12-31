import assert from 'node:assert/strict'
import {clock, cameraZoom, owner} from '../web/runtime.js'
import {qualityControl,viewSize} from '../web/graphics.js'
import {readFileSync} from 'node:fs'
assert.deepEqual(viewSize(1920,1080,75,false),[1440,1080])
assert.deepEqual(viewSize(1920,1080,100,true),[1080,1080])
assert.deepEqual(viewSize(390,844,100,true),[390,390])
for(const factor of [.8,1.25,.9,1/.9,Math.exp(-.1),Math.exp(.1)]){
  const expected=1.27*factor**(factor<1 ? .5 : .1)
  const zoom=cameraZoom()
  zoom.magnify(factor)
  assert.equal(zoom.frame(0),1.27)
  const halfway=zoom.frame(50)
  assert.ok(Math.abs(halfway-expected)<Math.abs(1.27-expected))
  assert.notEqual(halfway,expected)
  const split=zoom.frame(50)
  const single=cameraZoom()
  single.magnify(factor)
  assert.ok(Math.abs(single.frame(100)-split)<1e-12)
  assert.equal(zoom.frame(16,true),expected)
  if(factor<1){
    for(let i=0;i<5;i++) zoom.magnify(1/factor)
    assert.ok(Math.abs(zoom.frame(16,true)-1.27)<1e-12)
  }
}
const zoom=cameraZoom()
zoom.magnify(1.25)
zoom.magnify(1.25)
assert.ok(Math.abs(zoom.frame(16,true)-1.27*1.25**.2)<1e-12)
zoom.magnify(Infinity)
assert.equal(zoom.frame(16,true),2.6)
zoom.magnify(0)
assert.equal(zoom.frame(16,true),.28)

const burst=cameraZoom()
for(let i=0;i<10;i++) burst.wheel(-100)
burst.frame(100)
burst.frame(100)
assert.ok(burst.frame(100)<1.4)
assert.ok(Math.abs(burst.frame(16,true)-1.27*Math.exp(.1))<1e-12)
burst.wheel(200)
assert.ok(Math.abs(burst.frame(16,true)-1.27)<1e-12)

for(const hz of [30,60,90,120,144,165]){
  const step=clock()
  let sum=0
  for(let i=0;i<=120*hz;i++) sum+=step(i*1000/hz).ticks
  assert.equal(sum,7200)
}
const step=clock()
step(0)
assert.equal(step(500).ticks,6)
// Presets use the existing Wasm quality IDs. Start at native resolution.
const adapt=qualityControl()
function run(frames,ms,mode='auto',gpuMs=null) {
  let level
  for(let i=0;i<frames;i++) level=adapt.step(ms,mode,gpuMs)
  return level
}
assert.equal(run(40,25),1,'ignore warmup')
assert.equal(run(40,25),3)
assert.equal(run(80,25),5,'reach Low in four seconds at 40 fps')
assert.equal(run(600,8,'Low'),5)
assert.equal(run(100,40,'Epic'),0)
assert.equal(run(1,0),5,'resume measured Auto level')
assert.equal(run(120,16.67),3)
assert.equal(run(60,16.67),3,'reallocation warmup')
assert.equal(run(60,16.67),1)
assert.equal(run(300,16.67),1,'High needs five good seconds after warmup')
assert.equal(run(60,16.67),0)
assert.equal(adapt.wide,false,'Epic starts square')
run(360,16.67,'auto',16)
assert.equal(adapt.wide,false,'GPU near budget')
run(300,16.67)
assert.equal(adapt.wide,true,'stable Epic widens')
assert.equal(run(80,25),0,'give up width first')
assert.equal(adapt.wide,false)
assert.equal(run(60,34),3,'half-rate latch')
adapt.reset()
assert.equal(run(1,5000),3)
assert.equal(run(110,16.67),3,'failed probes back off')
const capped=qualityControl()
for(let i=0;i<900;i++) capped.step(16.67,'auto',null,false)
assert.equal(capped.wide,false,'respect power and manual limits')
const fast=qualityControl()
for(let i=0;i<260;i++) fast.step(i%4===0 ? 16.67 : 8.33)
assert.equal(fast.step(8.33),3,'detect missed refreshes on 120 Hz')
const game=await owner(readFileSync('web/brightwick.wasm'))
const input=[0,0,0,0,1.6,1,0]
const data=game.frame(input,0,1)
assert.equal(data.actors[0],0)
assert.equal(data.actors[1],3)
assert.ok(data.indices.length>1000)
assert.ok(data.indices.every(i=>i<data.vertices.length/36))
assert.ok(data.camera.every(Number.isFinite))
assert.equal(data.scene.length,128)
const bytes=data.camera.buffer.byteLength
for(let i=0;i<5000;i++){
  input[0]=Math.sin(i/30)
  input[1]=Math.cos(i/30)
  input[3]=1
  const d=game.frame(input,6,1)
  assert.equal(d.camera.buffer.byteLength,bytes)
  assert.ok(d.actors.every(Number.isFinite))
}
game.reset()
assert.deepEqual([...game.frame(input,0,1).actors.slice(0,2)],[0,3])
console.log(JSON.stringify({ticks:30000,bytes,vertices:data.vertices.length/36,indices:data.indices.length}))

const {execFileSync}=await import('node:child_process')
const native=JSON.parse(execFileSync('blood',['run','brightwick.main','--release'],{encoding:'utf8'}))
game.reset()
let final
for(let i=0;i<30000;i++){
  const x=i%541<260?1:-1, z=i%787<250?-1:.25
  final=game.frame([x,z,1,i%430<110?1:0,1.6,1,0],1,1)
}
for(const [i,value] of native.actors.entries())
  assert.ok(Math.abs(value-final.actors[i])<.00001,`lane ${i}: native ${value}, wasm ${final.actors[i]}`)
console.log(JSON.stringify(native))
game.reset()
const spawn=game.frame(input.map((v,i)=>i===4?1.78:i===5?1:0),0,1)
for(const group of [1,4]){
  const offset=spawn.scene[group*4+2],count=spawn.scene[group*4+3]
  for(let i=offset;i<offset+count;i++)
    assert.ok(spawn.instances[i*16+14]<10,'foreground pine blocks the plaza')
}

// A rejected tick count must trap. Recovery creates a fresh owner.
assert.throws(()=>game.frame(input,7,1),WebAssembly.RuntimeError)
const restored=await owner(readFileSync('web/brightwick.wasm'))
assert.deepEqual([...restored.frame(input,0,1).actors.slice(0,2)],[0,3])

const {nearbySpeaker} = await import('../web/runtime.js')
const party = [0,0,0,0, 1.55,0,0,0, -.55,-1,0,0, .6,-1,0,0]
assert.equal(nearbySpeaker(party,0),2)
assert.equal(nearbySpeaker(party,1<<2),3)
assert.equal(nearbySpeaker(party,(1<<2)|(1<<3)),1)
assert.equal(nearbySpeaker(party,14),0)
party[0] = 1
assert.equal(nearbySpeaker(party,0),1)
party[0] = 5
assert.equal(nearbySpeaker(party,0),0)

// Walk south off the paved plaza. Kevin's two feet alternate across his path.
game.reset()
const south=[0,1,0,0,1.6,1,0]
assert.equal(game.frame(south,0,1).footprints.length,0)
let trail
for(let i=0;i<6;i++) trail=game.frame(south,6,1).footprints
assert.equal(trail.length,0,'no tracks in plaza paving gaps')
for(let i=6;i<24;i++) trail=game.frame(south,6,1).footprints
const boots=[]
for(let i=0;i<trail.length;i+=6) {
  if(Math.abs(trail[i])<.2 && trail[i+1]>6) boots.push(trail.slice(i,i+6))
}
assert.ok(boots.length>=4)
for(let i=1;i<boots.length;i++) {
  assert.ok(boots[i][0]*boots[i-1][0]<0)
  assert.ok(Math.abs(boots[i][1]-boots[i-1][1]-Math.PI/5)<.001)
}
const idle=[0,0,0,0,1.6,1,0]
assert.deepEqual(game.frame([...idle,7],0,1).footprints,trail,'an emote keeps footprints in the snow')
for(let i=0;i<61;i++) trail=game.frame(idle,6,1).footprints
for(let i=0;i<trail.length;i+=6) assert.ok(Math.abs(trail[i])>.2 || trail[i+1]<=6)
game.reset()
assert.equal(game.frame(idle,0,1).footprints.length,0)

// Turnaround poses must not stamp a path between the gallery and the real actors.
for(let i=0;i<24;i++) game.frame(south,6,1)
assert.equal(game.frame([...idle,1],0,1).footprints,undefined)
assert.equal(game.frame(idle,0,1).footprints.length,0)

game.reset()
const original = game.frame(idle,0,1).actors.slice()
for (const aspect of [.46,1.6,2.2]) {
  for (const speaker of [1,2,3]) {
    const {actors:a,camera:m} = game.frame([0,0,0,0,aspect,1,0,-speaker],0,1)
    const i = speaker*4
    const screenX = j => m[0]*a[j]+m[8]*a[j+1]+m[12]
    const side = Math.sign(original[i]-original[0])
    assert.ok(screenX(0)*side<-.18 && screenX(i)*side>.18, 'keep each speaker on their side')
    assert.ok(a[2]*side>0 && a[i+2]*side<0 && Math.max(Math.abs(a[2]),Math.abs(a[i+2]))<.8)
    assert.ok(m[5]>.34, 'close camera')
    assert.deepEqual(game.frame(idle,0,1).actors,original)
  }
}
assert.equal(nearbySpeaker([0,0,0,0,2.4,0,0,0],0),1)

// Walk east to Helen, then let Harry catch up while Kevin reaches for Talk.
game.reset()
let target = 0
for (let i=0; i<140; i++) {
  const walking = game.position().x<.72
  const {actors} = game.frame([Number(walking),0,0,0,1.6,1,0],1,1)
  target = nearbySpeaker(actors,0,walking ? 0 : target)
  if (i>=19) assert.ok(!walking,'Kevin reached Helen')
  if (!walking) assert.equal(target,1,'Helen stays selected after approach')
  if (i===139) assert.equal(nearbySpeaker(actors,1<<1,target),3)
}

// A short diagonal walk selects one plush and keeps the prompt while Kevin stops.
for (const side of [-1,1]) {
  game.reset()
  let selected = 0
  for (let i=0; i<70; i++) {
    const walking = i<10
    const {actors} = game.frame([walking ? side : 0,walking ? -1 : 0,0,0,1.6,1,0],1,1)
    selected = nearbySpeaker(actors,0,walking ? 0 : selected)
    if (i>=9) assert.equal(selected,side<0 ? 2 : 3)
  }
}

const orbiting=await owner(readFileSync('web/brightwick.wasm'))
const stop=[0,0,0,0,1.6,1.27,0]
const heading=()=>{
  const m=orbiting.frame(stop,0,.5).camera
  return Math.atan2(-m[8],m[0])
}
const defaults=orbiting.frame(stop,0,1).camera.slice()
for(const sign of [1,-1]){
  for(let i=1;i<=72;i++){
    orbiting.turn(sign*Math.PI/36)
    const yaw=heading()
    const desired=sign*i*Math.PI/36
    assert.ok(Math.cos(yaw-desired)>.999999,'continuous heading '+desired)
  }
}
orbiting.turn(17*Math.PI/2,2)
assert.ok(Math.abs(heading()-Math.PI/2)<.00001)
const oblique=orbiting.frame(stop,0,1).camera.slice()
assert.ok(oblique[5]>0 && oblique[5]<defaults[5]*.25)
orbiting.arrange(1,[])
assert.equal(Math.abs(heading()),0)
orbiting.turn(.9,.23)
orbiting.home()
assert.equal(Math.abs(heading()),0)
orbiting.arrange(0,[])
assert.deepEqual(orbiting.frame(stop,0,1).camera,oblique)
orbiting.home()
assert.deepEqual(orbiting.frame(stop,0,1).camera,defaults)
assert.throws(()=>orbiting.turn(NaN),/camera/i)
assert.throws(()=>orbiting.turn(0,Infinity),/camera/i)
const withPinch=cameraZoom()
withPinch.pinch(1.6)
assert.equal(withPinch.frame(16),1.27/1.6)
withPinch.pinch(1/1.6)
assert.ok(Math.abs(withPinch.frame(16)-1.27)<1e-6)
console.log('Full orbit, indoor and outdoor view reset and reversible pinch passed')

// Activity close-ups receive the live canvas, not the window. A window-sized
// projection squeezes a narrower or square canvas, which was the bench and
// dance View width defect.
const {frameActivity}=await import('../web/scene.js')
const {focus}=await import('../web/emotes.js')
const uniform=(m,w,h)=>{
  const x=Math.hypot(m[0],m[4],m[8]),y=Math.hypot(m[1],m[5],m[9])
  return Math.abs(w*x-h*y)<1e-4*Math.max(w*x,h*y)
}
for(const [w,h] of [[1280,720],[640,720],[720,720],[390,844],[390,390],[568,320]]){
  const bench=new Float32Array(16)
  frameActivity(bench,w,h,[0,1,0],[4.05,2.95],{tilt:.32,yaw:-.24,top:28,bottom:46})
  assert.ok(uniform(bench,w,h),'bench close-up must keep proportions at '+[w,h])
  const dance=new Float32Array(16)
  focus({camera:dance,actors:new Float32Array([0,0,0,0,2,2,0,0,3,3,0,0,4,4,0,0]),player:0,room:0},w,h,3000)
  assert.ok(uniform(dance,w,h),'dance close-up must keep proportions at '+[w,h])
}
{
  const squeezed=new Float32Array(16)
  frameActivity(squeezed,1280,720,[0,1,0],[4.05,2.95],{tilt:.32,yaw:-.24,top:28,bottom:46})
  assert.equal(uniform(squeezed,640,720),false,'window framing squeezes a 640 px canvas')
}
console.log('Activity close-ups and dance framing keep pixel proportions on the canvas')
