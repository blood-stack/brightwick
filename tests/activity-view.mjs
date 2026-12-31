import assert from 'node:assert/strict'
import {frameActivity} from '../web/scene.js'
import {focus} from '../web/emotes.js'

// Pixel scale on each axis, matching how Chrome measures the live camera.
const pixels=m=>[Math.hypot(m[0],m[4],m[8]),Math.hypot(m[1],m[5],m[9])]
const uniform=(m,w,h)=>{
  const [x,y]=pixels(m)
  return Math.abs(w*x-h*y)<1e-4*Math.max(w*x,h*y)
}

// Close-ups receive the canvas size. A window-sized projection would squeeze a
// narrower canvas, which is exactly the reported bench and dance defect.
for(const [w,h] of [[1280,720],[640,720],[720,720],[390,844],[390,390],[568,320]]){
  const camera=new Float32Array(16)
  frameActivity(camera,w,h,[0,1,0],[4.05,2.95],{tilt:.32,yaw:-.24,top:28,bottom:46})
  assert.ok(uniform(camera,w,h),'bench close-up must keep proportions at '+[w,h])
}
const squeezed=new Float32Array(16)
frameActivity(squeezed,1280,720,[0,1,0],[4.05,2.95],{tilt:.32,yaw:-.24,top:28,bottom:46})
assert.equal(uniform(squeezed,640,720),false,'window framing squeezes a 640 px canvas')

// The dance close-up derives its pixel scale from the canvas it draws into.
for(const [w,h] of [[1280,720],[640,720],[720,720],[390,844],[390,390],[568,320]]){
  const camera=new Float32Array(16)
  focus({camera,actors:new Float32Array([0,0,0,0,2,2,0,0,3,3,0,0,4,4,0,0]),player:0,room:0},w,h,3000)
  assert.ok(uniform(camera,w,h),'dance close-up must keep proportions at '+[w,h])
}
console.log('Activity close-ups and dance framing keep pixel proportions on the canvas')
