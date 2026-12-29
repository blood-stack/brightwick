import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {dance} from '../web/emotes.js'
import {respond} from '../web/emote-friends.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const idle=[0,0,0,0,1,1,0]
function rest(frame,id){
  const at=frame.scene[34]*16+id*96
  const [x,z,yaw]=frame.actors.subarray(id*4,id*4+3)
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(let j=0;j<6;j++) frame.instances.set([c,0,-s,0,0,1,0,0,s,0,c,0,x,0,z,1],at+j*16)
}

function check(frame,index,t,expected,reduced=false){
  dance(frame,index,t,reduced)
  const before=frame.instances.slice(), actors=frame.actors.slice()
  assert.equal(respond(frame,index,t,reduced),expected)
  assert.deepEqual(frame.actors,actors)
  const start=frame.scene[34]*16+expected*96
  assert.ok(frame.instances.every(Number.isFinite))
  const changed=[]
  frame.instances.forEach((value,j)=>{
    if(Math.abs(value-before[j])>1e-6) changed.push(j)
  })
  if(expected<0) assert.deepEqual(changed,[])
  else{
    assert.ok(changed.some(j=>j>=start+48 && j<start+64))
    assert.ok(changed.every(j=>j>=start+16 && j<start+64))
  }
}

// The initial plush walkers pause for 90 ticks. Respond before they leave.
for(let tick=0;tick<=120;tick++){
  const frame=game.frame(idle,tick?1:0,1)
  const t=tick*1000/60
  if(t<=400 || t>=1500) check(frame,5,t,-1)
  else if(t>=500 && t<=1300) check(frame,5,t,2)
  else respond(frame,5,t)
}

for(let friend=0;friend<4;friend++){
  game.select((friend+1)%4)
  const fresh=()=>{
    const f=game.frame(idle,0,1)
    // Use detached pose data to isolate each friend's range and yaw.
    const actors=f.actors.slice()
    for(let id=0;id<4;id++) actors.set([id===friend?1:10+id,0,.8,0],4*id)
    actors[f.player*4]=0
    const frame={...f,actors}
    rest(frame,friend)
    return frame
  }
  for(let i=0;i<6;i++){
    check(fresh(),i,0,-1)
    check(fresh(),i,860,friend)
    check(fresh(),i,1800,-1)
  }
  check(fresh(),5,800,-1,true)
  check({...fresh(),room:1},5,800,-1)
  const far=fresh()
  far.actors[friend*4]=2.8
  check(far,5,800,-1)
  check(fresh(),5,0,-1)
  const walking=fresh()
  walking.actors[friend*4+3]=.26
  check(walking,5,800,-1)
}

// Ignore a stride at zero swing. Do not switch responders if the first leaves.
function scene(x,z){
  const frame=game.frame(idle,0,1)
  const f={...frame,player:0,actors:new Float32Array([0,0,0,0,x,0,0,0,0,z,0,0,8,8,0,0])}
  rest(f,2)
  return f
}
check(scene(.8,2),5,0,-1)
check(scene(.9,2),5,600,2)
check(scene(.9,2.1),5,700,-1)
check(scene(.9,2.1),5,800,-1)
console.log('👋 Nearby idle friends reply once and leave the dancer untouched')
