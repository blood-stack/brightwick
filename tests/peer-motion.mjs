import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {connect} from '../web/multiplayer.js'
import {owner} from '../web/runtime.js'

let now=0,sync,peer
globalThis.location={pathname:'/kevin'}
globalThis.performance={now:()=>now}
globalThis.setTimeout=fn=>{sync=fn}
globalThis.fetch=async()=>({ok:true,json:()=>({save:{},peer})})
function walk(x,room=0){
  const pose=Array(116).fill(0)
  pose[0]=x
  for(let i=4;i<116;i+=16){
    pose[i]=pose[i+5]=pose[i+10]=pose[i+15]=1
    pose[i+12]=x
  }
  peer={pose,place:{room,x,z:0}}
}
walk(0)
const client=await connect()
const frame={actors:new Float32Array(16),instances:new Float32Array(512),scene:{26:4,27:0,23:0,34:4},room:0}
frame.actors[0]=7
function draw(time){
  now=time
  client.draw(frame)
  const x=frame.actors[4]
  assert.equal(frame.actors[0],7)
  assert.equal(frame.instances[160+12],x)
  assert.equal(frame.instances[16+12],x)
  return x
}
client.start({},()=>({}),()=>false,()=>{})
await new Promise(resolve=>setImmediate(resolve))
assert.equal(draw(0),0)
now=100
walk(1)
await sync()
for(let i=0;i<=6;i++) assert.ok(Math.abs(draw(100+i*100/6)-i/6)<.001,'remote body, label and shadow should advance together each frame')
assert.equal(draw(400),1)
walk(15)
await sync()
assert.equal(draw(401),15)
walk(15.5,4)
await sync()
client.draw(frame)
assert.equal(frame.actors[4],10000)
frame.room=4
assert.equal(draw(402),15.5)
now=500
walk(15.5,4)
peer.pose[2]=Math.PI
for(let j=4;j<100;j+=16) peer.pose[j]=peer.pose[j+10]=-1
await sync()
draw(549)
assert.ok(Math.abs(frame.instances[162]+1)<.001,'a half turn should preserve body width')

// The hall has no walker shadow slots. Both clients still send a full pose.
const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
let sent
globalThis.fetch=async(_,request)=>{
  sent=JSON.parse(request.body)
  return {ok:true,json:()=>({save:{},peer})}
}
for(const [id,name] of ['kevin','helen'].entries()){
  location.pathname='/'+name
  const visitor=await connect()
  game.select(id)
  visitor.start({},()=>game.position(),()=>false,()=>{})
  await new Promise(resolve=>setImmediate(resolve))
  for(const room of [2,11,2]){
    game.arrange(room,[])
    visitor.draw(game.frame([0,0,0,0,1.6,1.27,1],1,1))
    await sync()
    assert.equal(sent.pose.length,116,name+' in room '+room)
    assert.equal(sent.pose[115],room===11?1:0)
  }
}
console.log('Remote motion, U-turn, stop, teleport and room transition passed')
