import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {dance,emotes} from '../web/emotes.js'
import {estateSpace} from '../web/estate.js'
import {respond} from '../web/emote-friends.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const fresh=(stage=7)=>game.frame([0,0,0,0,1,1,0,stage],0,1)
function shadow(f,id){
  const at=(f.scene[26]+f.scene[27]-5+id)*16
  return [f.instances[at+12],f.instances[at+14]]
}
for(let player=0;player<4;player++){
  game.select(player)
  game.reset()
  const original=fresh().actors.slice()
  for(const [index,move] of emotes.entries()){
    function pose(t,stage=7){
      const f=fresh(stage)
      dance(f,index,t)
      assert.equal(respond(f,index,t,false,390,844),true)
      assert.deepEqual(f.actors,original)
      return f
    }
    const start=pose(0)
    const from=Array.from({length:4},(_,i)=>shadow(start,i))
    const midway=pose(350)
    const during=from.map((_,i)=>shadow(midway,i))
    const frozen=midway.instances.slice(midway.scene[34]*16)
    const photo=pose(350,9)
    assert.deepEqual(photo.instances.slice(photo.scene[34]*16),frozen)
    for(const time of [2800,move.duration+431]){
      const f=pose(time), actors=original.slice()
      for(let id=0;id<4;id++){
        const [x,z]=shadow(f,id)
        if(id===player) assert.deepEqual([x,z],from[id])
        else {
          assert.notDeepEqual(during[id],from[id])
          assert.notDeepEqual(during[id],[x,z])
        }
        for(let j=0;j<id;j++){
          const [u,v]=shadow(f,j)
          assert.ok(Math.hypot(x-u,z-v)>1.1)
        }
        assert.ok(Math.abs(f.camera[0]*x+f.camera[8]*z+f.camera[12])<.8)
        actors.set([x,z,original[player*4+2],0],id*4)
        const instances=f.instances.slice(),at=f.scene[34]*16+id*96
        instances.fill(0,at,at+96)
        for(let j=0;j<6;j++) instances[at+16*j+15]=1 // Native affine bottom row
        dance({...f,actors,instances,player:id},index,time)
        assert.deepEqual(f.instances.slice(at,at+96),instances.slice(at,at+96))
      }
    }
  }
  for(const reduced of [true,false]){
    const f=fresh(),before=f.instances.slice()
    assert.equal(respond({...f,room:reduced?0:1},2,900,reduced,800,600),false)
    assert.deepEqual(f.instances,before)
  }
}
console.log('All four leaders gather friends for seven synchronized dances and frozen photos')

// Check the actual plaza geometry with every leader at their starting spot.
const {sightlines}=await import('./sightlines.js')
const {gather}=await import('../web/emote-friends.js')
for(let id=0;id<4;id++){
  game.select(id)
  game.reset()
  for(const index of [undefined,0,6]){
    const shot=fresh(9)
    gather(shot,3000,960,640,index)
    assert.deepEqual(sightlines(shot)(shot),[],'default group view clears the solid scenery')
  }
}

// The pier starts at x=3.445. Leave room for the widest turn on the bank.
for(let lead=0;lead<4;lead++){
  game.select(lead)
  game.reset()
  const f=fresh()
  dance(f,6,12825)
  respond(f,6,12825,false,800,390)
  for(let id=0;id<4;id++){
    const [x,z]=shadow(f,id)
    assert.ok(x+1.2<3.445,'Break near the pier with lead '+lead)
    assert.ok(Math.abs(f.camera[0]*x+f.camera[8]*z+f.camera[12])<.8)
  }
}

for(let lead=0;lead<4;lead++){
  game.select(lead)
  game.reset()
  game.arrange(2,[])
  game.arrange(11,[],[0,0,0,0])
  assert.ok(game.resume({room:11,x:-3,z:1,yaw:1}))
  for(const group of [false,true])for(const index of emotes.keys())for(const reduced of [false,true]){
    const f=fresh(),original=f.actors.slice()
    assert.ok(respond(f,index,emotes[index].cue,reduced,390,844,group))
    assert.equal(f.camera[12],0)
    assert.ok(f.camera[8]===0)
    assert.equal(f.focusMask,group?15:1<<lead)
    assert.deepEqual(f.actors,original)
    for(let id=0;id<4;id++)if(group||id===lead){
      const [x,z,yaw]=f.groupActors.slice(4*id,4*id+3)
      const at=(f.scene[26]+id)*16
      assert.equal(f.instances[at+12],x)
      assert.equal(f.instances[at+14],z)
      assert.ok(estateSpace(11,x,z))
      assert.equal(yaw,0)
      assert.ok(Math.abs(x*f.camera[0])<.75 && z> -1)
      if(!group)assert.equal(x,0)
    }
  }
}
