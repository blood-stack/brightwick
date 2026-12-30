import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {playtime} from '../web/adventures.js'
import * as card from '../web/daytime-play.js'
import {act,initAdventures,travel} from '../scripts/adventure-host.mjs'

const choices=ids=>Array.from({length:8},(_,i)=>card.chooseIdle(ids,()=>i/8))
assert.equal(card.chooseIdle([],()=>0),null)
for(const id of [2,3]){
  // Independent patrol pauses cannot guarantee a second free player.
  assert.deepEqual(new Set(choices([id])),new Set(['water','dance']))
}
assert.deepEqual(new Set(choices([2,3])),new Set(['water','dance','catch','basketball']))

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const frame=()=>({...game.frame([0,0,0,0,1.6,1.27,0],0,1),thoughts:[0,0,1,0]})
const positions=Array.from(frame().actors)
const joints=(f,id)=>{
  const start=f.scene[34]*16+96*id
  return f.instances.slice(start,start+96)
}
const ball=f=>f.parts.at(-1).matrix.slice(12,15)
const start=10000
function choose(random,fn){
  const original=Math.random
  try{Math.random=()=>random;return fn()}finally{Math.random=original}
}
function solo(random,leader=0,day=262.5){
  game.select(leader)
  const play=playtime(game)
  const draw=(t,reduced=false)=>{
    const f=frame()
    f.thoughts[leader===2?3:2]=1
    choose(random,()=>play.update(f,start+t,day,reduced))
    return f
  }
  return {draw,play}
}

for(const day of [112.5,262.49]){
  const {play,draw}=solo(.5,0,day)
  draw(0)
  assert.ok(!play.event)
}
for(const leader of [2,3]){
  const buddy=5-leader
  const {play,draw}=solo(0,leader)
  const watering=draw(0)
  assert.deepEqual(play.event.eligible,[buddy])
  assert.equal(watering.parts[0].mesh.indices.length,game.model('garden',0).indices.length)
  assert.equal(watering.parts.at(-1).mesh.indices.length,game.model('garden',1).indices.length)
  assert.deepEqual(draw(20,true).parts,draw(700,true).parts)
  assert.ok(card.canPass(watering,play.event,leader))
  play.pass(leader,start+800)
  assert.equal(ball(draw(800))[0],positions[leader*4])
  assert.equal(ball(draw(1700))[0],positions[buddy*4])
  assert.equal(ball(draw(2600))[0],positions[leader*4])
  assert.deepEqual(joints(draw(2800),leader),joints(frame(),leader))
  game.select(buddy)
  draw(2900)
  assert.equal(play.event,null)
  const dance=solo(.9,leader)
  assert.notDeepEqual(joints(dance.draw(0),buddy),joints(dance.draw(350),buddy))
  assert.deepEqual(joints(dance.draw(500,true),buddy),joints(dance.draw(900,true),buddy))
  dance.play.stop()
}

for(const leader of [0,1]){
  const {play,draw}=solo(.5,leader)
  const initial=draw(0)
  assert.equal(play.event.kind,'catch')
  assert.equal(ball(initial)[0],positions[8])
  assert.ok(ball(draw(450))[1]>1)
  assert.equal(ball(draw(900))[0],positions[12])
  assert.deepEqual(ball(draw(1800)),ball(initial))
  assert.deepEqual(ball(draw(100,true)),ball(draw(400,true)))
  assert.ok(card.canPass(initial,play.event,leader))
  initial.actors[leader*4]=12
  assert.ok(!card.canPass(initial,play.event,leader))
  play.pass(leader,start+2000)
  assert.equal(ball(draw(2000))[0],positions[leader*4])
  const cheer=draw(2400)
  for(const id of [0,1])assert.notDeepEqual(joints(cheer,id).slice(32,64),joints(frame(),id).slice(32,64))
  const carrying=frame()
  carrying.riders=[2,0]
  play.update(carrying,start+2450,0)
  assert.equal(play.event,null)
}
{
  const {play,draw}=solo(.9)
  const shot=draw(0)
  assert.equal(play.event.kind,'basketball')
  assert.equal(shot.scene.length,128)
  assert.ok(Math.abs(shot.parts[0].matrix[12])>3)
  assert.equal(ball(shot)[0],positions[8])
  assert.ok(ball(draw(600))[1]>1.6)
  assert.equal(ball(draw(1000))[0],shot.parts[0].matrix[12])
  assert.notDeepEqual(joints(draw(1100),2),joints(shot,2))
  assert.ok(ball(draw(1440))[1]<.2)
  assert.ok(ball(draw(1700))[1]>.6)
  assert.equal(ball(draw(2000))[0],positions[12])
  assert.equal(ball(draw(4000))[0],positions[8])
  for(const t of [0,600,1000,1440,2000,2600,3700]){
    game.turn(t/700,.3)
    const f=draw(t)
    const {mesh,matrix}=f.parts.at(-1)
    assert.equal(mesh.vertices[35],24,'use ball artwork')
    for(const axis of [0,1]){
      const row=[f.camera[axis],f.camera[axis+4],f.camera[axis+8]]
      const dot=row.reduce((n,x,i)=>n+x*matrix[4*axis+i],0)
      assert.ok(dot/Math.hypot(...row)>.999,'logo faces camera upright')
    }
  }
  game.home()
  draw(8000)
  assert.equal(play.event,null)
}

{
  const {play,draw}=solo(.5)
  draw(0)
  play.pass(0,start+200)
  const walking=frame()
  walking.actors=walking.actors.slice()
  walking.actors[3]=.8
  const original=joints(walking,0)
  play.update(walking,start+600,112.49)
  assert.deepEqual(joints(walking,0),original)
  assert.ok(play.event)
  play.update(frame(),start+610,112.5)
  assert.equal(play.event,null)
}

// Two independent walking frames consume the same transient host event.
const state={places:[0,1].map(id=>({room:0,x:positions[4*id],z:3,yaw:0})),save:{layout:4,garden:{pots:[{stage:'dry'}]}}}
const saved=structuredClone(state.save)
const live=initAdventures(state)
let now=start
const clients=[0,1].map(id=>playtime(game,{
  get idle(){return live.idle},
  elapsed:event=>now-event.start,
  send(kind,payload){return act(state,live,id,{},card,now,{kind,payload})}
}))
function screen(id,offset=0){
  game.select(id)
  const f=frame()
  f.actors=f.actors.slice()
  if(id===1)f.thoughts.fill(0)
  f.actors[8]+=offset
  f.actors[(1-id)*4]+=offset
  clients[id].update(f,now,0)
  return f
}
for(const random of [0,.25,.5,.75]){
  now+=10000
  choose(random,()=>screen(0))
  assert.ok(live.idle)
  now+=450
  const left=screen(0),right=screen(1,4)
  assert.deepEqual(left.parts,right.parts)
  assert.deepEqual(joints(left,2),joints(right,2))
  assert.equal(right.actors[8],positions[8])
  if(random>=.5){
    for(const id of [0,1]){
      clients[id].pass(id,now)
      assert.equal(live.idle.pass,id)
      assert.equal(ball(screen(id))[0],positions[id*4])
      now+=350
      assert.deepEqual(ball(screen(0,3)),ball(screen(1,4)))
    }
  }
  clients[0].stop()
  assert.equal(live.idle,null)
  assert.equal(screen(1).parts,undefined)
}
// Helen walks into an existing game, moves during the return and leaves before Kevin.
now+=10000
choose(.5,()=>screen(0))
const pass=actor=>act(state,live,1,{},card,now,{kind:'pass',payload:{actor}})
const helen=state.places[1]
helen.x=2
helen.z=2
assert.ok(pass(1))
assert.equal(ball(screen(0))[0],2)
assert.deepEqual(ball(screen(0)),ball(screen(1)))
assert.equal(pass(0),false)
assert.equal(pass(2),false)
assert.equal(pass(3),false)
now+=1800
helen.x=1
helen.z=1
travel(state,live,1,{},now)
assert.equal(ball(screen(1))[0],1)
assert.equal(ball(screen(1))[2],Math.fround(1.32))
assert.deepEqual(ball(screen(0)),ball(screen(1)))
helen.x=15
assert.equal(pass(1),false)
helen.room=2
travel(state,live,1,{},now)
assert.equal(live.idle,null)
assert.deepEqual(state.save,saved)
assert.deepEqual(Array.from(frame().actors),positions)
console.log('☀️ Daytime games, four leaders, shared passes and interruptions passed')
