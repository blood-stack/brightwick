import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {dance,emotes} from '../web/emotes.js'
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
console.log('All four leaders gather friends for six synchronized dances and frozen photos')

// The tree lies between the default group portrait and the lens.
const {sightlines}=await import('../web/sightlines.js')
const {gather}=await import('../web/emote-friends.js')
game.select(0)
game.reset()
const shot=fresh(9)
const visibility=sightlines(shot,new Uint8Array(shot.vertices.length/36))
gather(shot,3000,960,640)
assert.equal(visibility(shot).fades[3],1)
assert.equal(shot.instances[shot.scene[22]*16+3],1)
