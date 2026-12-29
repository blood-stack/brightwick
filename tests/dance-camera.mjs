import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {framing} from '../web/framing.js'
import {respond} from '../web/emote-friends.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const fresh=(stage=7)=>game.frame([0,0,0,0,1,1,0,stage],0,1)

for(let player=0;player<4;player++){
  game.select(player)
  game.reset()
  for(const time of [0,400,3000]){
    const f=fresh()
    respond(f,2,time,false,390,844)
    const m=f.camera,x=f.actors[player*4],z=f.actors[player*4+1],y=player<2?.875:.52
    assert.ok(Math.abs(m[0]*x+m[8]*z+m[12])<1e-5,'dance centered horizontally')
    assert.ok(Math.abs(m[1]*x+m[5]*y+m[9]*z+m[13])<1e-5,'dance centered vertically')
  }
}

const scene={focus(){},setPointerCapture(){}}
const camera=framing({root:scene,scene,limit:.55})
function view(){
  const f=fresh()
  respond(f,1,3000,false,960,640)
  camera.view(f,960,640)
  const m=f.camera,[x,y,z]=f.photoCenter
  return {x:m[0]*x+m[8]*z+m[12],y:m[1]*x+m[5]*y+m[9]*z+m[13],
    size:Math.hypot(m[0],m[8]),angle:Math.atan2(-m[8],m[0])}
}
const start=view()
const point=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0})
scene.onpointerdown(point(1,100,100))
scene.onpointermove(point(1,200,150))
const pan=view()
assert.ok(pan.x>0 && pan.y<0)
scene.onpointerdown(point(2,300,150))
scene.onpointermove(point(2,350,200))
const turned=view()
assert.ok(turned.size>pan.size && turned.angle!==pan.angle)
assert.deepEqual(view(),turned)
camera.clear()
for(let i=0;i<40;i++) camera.key({code:'ArrowLeft'})
assert.ok(Math.abs(view().x-.55)<1e-5)
camera.key({code:'Home'})
assert.deepEqual(view(),start)
console.log('Dance framing centers all leaders and retains bounded pan, pinch and twist')
