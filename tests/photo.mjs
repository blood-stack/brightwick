import assert from 'node:assert/strict'
import {twist,orbit} from '../web/twist.js'
import {frameActivity} from '../web/scene.js'
import {open} from '../web/photo.js'

const controls=new Map()
const classes=new Set()
const dialog={classList:{
  toggle(name,on){ if(on) classes.add(name); else classes.delete(name) },
  remove(name){ classes.delete(name) }
}}
const root={
  closest:()=>dialog,focus(){},
  querySelector(id) {
    if(!controls.has(id)) controls.set(id,{value:id==='#photo-exposure'?'1':'0',setPointerCapture(){},setAttribute(){}})
    return controls.get(id)
  }
}
const get=id=>root.querySelector(id)
let shots=0
const session=open({root,capture:async()=>{ shots++ }})
function view() {
  const frame={actors:[2,3],player:0,camera:[2,0,0,0,0,3,0,0,0,0,4,0,.25,-.5,0,1]}
  session.view(frame,400,200)
  return frame
}
const key=code=>session.key({code})
const start=view()
get('.photo-scene').classList=dialog.classList
key('KeyG')
assert.ok(classes.has('thirds'))
key('KeyG')
key('ArrowRight')
assert.ok(view().camera[12]<start.camera[12])
key('Home')
assert.deepEqual(start.photo,{light:0,filter:0,exposure:1})
key('Equal')
assert.ok(view().camera[0]>2)
assert.equal(view().camera[10],4)
key('Home')
assert.deepEqual(view(),start)
const scene=get('.photo-scene')
const pointer=(pointerId,clientX,clientY=0)=>({pointerId,clientX,clientY,button:0})
const turn=twist(pointer(0,-20),pointer(1,20),pointer(0,0,-30),pointer(1,0,50))
assert.equal(turn.yaw,Math.PI/2)
assert.equal(turn.scale,2)
assert.ok(turn.pitch>0)
const matrix=new Float32Array(16)
frameActivity(matrix,640,400,[1,.7,2],[6,4],{yaw:.7,tilt:.46})
const project=()=>[0,1,2].map(i=>2*matrix[i]+.875*matrix[i+4]+3*matrix[i+8]+matrix[i+12])
const before=project()
const applied=orbit(matrix,2,.875,3,.8,5)
assert.ok(applied>0 && applied<1)
assert.ok(project().every((v,i)=>Math.abs(v-before[i])<1e-6))
key('KeyE')
for(const room of [0,1]) {
  const z=room?2.28:7.22
  const camera=new Float32Array(16)
  frameActivity(camera,640,400,[0,.96,z],[5.65,3.13],{yaw:room?0:Math.PI,tilt:.56})
  session.view({camera,ensemble:true,actors:[2,z],room,player:0},640,400)
  assert.ok(Math.abs(z*camera[8]+camera[12])<1e-6,'orbit around the group, regardless of walker')
  assert.ok(Math.abs(.96*camera[5]+z*camera[9]+camera[13])<1e-6)
}
assert.notEqual(view().camera[8],0)
assert.deepEqual(view(),view())
key('KeyW')
assert.notEqual(view().camera[9],0)
key('Home')
assert.deepEqual(view(),start)
scene.onpointerdown(pointer(1,0))
scene.onpointerdown(pointer(2,50))
scene.onpointermove(pointer(2,0,50))
assert.ok(Math.abs(view().camera[8])>1)
scene.onpointerup(pointer(2,0,50))
const lifted=view()
scene.onpointermove(pointer(1,0))
assert.deepEqual(view(),lifted)
scene.onpointercancel(pointer(1,0))
key('Home')
scene.onpointerdown(pointer(1,0))
scene.onpointermove(pointer(1,100,50))
assert.deepEqual(view().camera.slice(12),[.75,-1,0,1])
scene.onpointerdown(pointer(2,150,50))
scene.onpointermove(pointer(2,200,50))
assert.equal(view().camera[0],4)
scene.onpointerup(pointer(1,100,50))
scene.onpointerup(pointer(2,200,50))
for(const timeStamp of [40,190]) {
  const event={...pointer(1,20),timeStamp}
  scene.onpointerdown(event)
  scene.onpointerup(event)
}
assert.deepEqual(view(),start)
scene.onwheel({deltaY:-10,preventDefault(){}})
assert.ok(view().camera[0]>2)
for(let i=0;i<100;i++) key('Equal')
const max=view().camera[0]
key('Equal')
assert.equal(view().camera[0],max)
key('Home')
get('#photo-light').value='2'
get('#photo-filter').value='3'
get('#photo-exposure').value='1.25'
assert.deepEqual(view().photo,{light:2,filter:3,exposure:1.25})
key('KeyH')
assert.ok(classes.has('photo-hidden'))
key('Space')
key('Space')
assert.equal(shots,1)
await Promise.resolve()
scene.onpointerdown(pointer(3,50))
scene.onpointerup(pointer(3,50))
assert.ok(!classes.has('photo-hidden'))
key('KeyH')
session.dispose()
assert.equal(classes.size,0)
const choices=[]
const share=open({root,capture:async action=>{choices.push(action)},canCopy:true})
await get('#photo-copy').onclick()
assert.deepEqual(choices,['copy'],'Copy writes an image, without a download')
assert.match(get('.photo-status').textContent,/copied/i)
await get('#photo-shot').onclick()
assert.deepEqual(choices,['copy','save'])
share.dispose()
const retry=open({root,capture:async()=>{throw Error('download unavailable')}})
retry.key({code:'KeyH'})
await get('#photo-shot').onclick()
assert.equal(get('#photo-shot').disabled,false)
assert.match(get('.photo-status').textContent,/Try again/)
assert.equal(classes.size,0)
retry.dispose()
console.log('Photo framing, pinch, lighting, hidden capture and cleanup passed')
