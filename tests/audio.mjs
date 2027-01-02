import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {tracks,effects,mixer} from '../web/audio.js'

assert.equal(tracks.length,18)
assert.equal(new Set(tracks).size,18)
const recordings=new Set()
for(const song of [...tracks,'dance','break']){
  const file=readFileSync('web/audio/'+song+'.mp3')
  assert.ok(file.length>100000)
  recordings.add(createHash('sha256').update(file).digest('hex'))
}
assert.equal(recordings.size,20)
assert.equal(Object.keys(effects).length,40)
const wav=readFileSync('web/audio/effects.wav')
assert.equal(wav.toString('ascii',0,4),'RIFF')
for(const name of ['pickaxe','paddle1','paddle2','paddle3','snow','wood_floor','water_pour','bubbles','shutter','glass_tap','splash_small','gear_ratchet','metal_anvil','page_turn','ui_click']){
  assert.ok(effects[name])
}
for(const [start,length] of Object.values(effects)){
  assert.ok(start>=0 && length>0 && (start+length)*48000<=wav.length)
}

const sources=[],loads=new Map()
const param=()=>({value:1,cancelScheduledValues(){},setValueAtTime(v){this.value=v},linearRampToValueAtTime(v){this.value=v}})
const ctx={
  currentTime:1,state:'suspended',
  createGain(){return {connect(){},gain:param()}},
  createBufferSource(){
    return {playbackRate:param(),connect(){},start(...args){this.args=args;sources.push(this)},stop(){this.stopped=true}}
  },
  resume(){this.state='running'},suspend(){this.state='suspended'}
}
const sound=mixer(()=>ctx,name=>new Promise(resolve=>loads.set(name,()=>resolve({name,duration:48*60/124}))))
const flush=()=>new Promise(resolve=>setImmediate(resolve))
sound.scene(0)
assert.equal(loads.size,0)
sound.unlock()
sound.scene(8)
await flush()
loads.get('lake.mp3')()
loads.get('effects.wav')()
await flush()
loads.get('outside.mp3')()
await flush()
assert.deepEqual(sources.map(s=>s.buffer.name),['lake.mp3'])
assert.ok(sources[0].loop)
sound.scene(8)
sound.cue('shutter')
assert.equal(sources.length,2)
assert.deepEqual(sources[1].args,[0,...effects.shutter])
const snow=['snow','snow3','snow5','snow2','snow4'].map(name=>[0,...effects[name]])
for(let id=0;id<4;id++){
  const count=sources.length
  sound.walk(id,1,0)
  sound.walk(id,1,0)
  assert.equal(sources.length,count)
  sound.walk(id,2,0)
  assert.deepEqual(sources.at(-1).args,snow[id])
}
sound.scene(0)
const start=sources.length
for(let i=0;i<=60;i++)sound.walk(0,i*.52,0,i*100)
const steps=sources.slice(start)
assert.ok(steps.length>=12 && steps.length<=21)
assert.equal(new Set(steps.map(s=>s.args[1])).size,5)
const floors=['snow','stone_tile','wood_floor','wood_floor','snow','carpet','snow',
  'wood_floor','snow','gravel','wood_floor','wood_floor','wood_floor','wood_floor',
  'wood_floor','snow','sand','stone_tile']
for(const room of tracks.keys()){
  sound.scene(room)
  const before=sources.length
  for(let i=0;i<=5;i++)sound.walk(1,-5,4+i,7000+i*400)
  const surface=floors[room]
  const sounds=surface==='snow'?snow:surface==='sand'?['sand','sand2','sand3'].map(n=>[0,...effects[n]]):[[0,...effects[surface]]]
  assert.deepEqual(sources.slice(before).map(s=>s.args),snow.map((_,i)=>sounds[(4+steps.length+room*5+i)%sounds.length]),tracks[room])
}
const count=sources.length
sound.volume('effects',0)
sound.cue('shutter')
assert.equal(sources.length,count)
sound.scene(8,true)
await flush()
loads.get('dance.mp3')()
await flush()
assert.ok(sources[0].stopped)
assert.equal(sources.at(-1).buffer.name,'dance.mp3')
assert.equal(sound.scene(11),0)
ctx.currentTime+=.25
loads.get('break.mp3')()
await flush()
assert.deepEqual(sources.at(-1).args,[0,.25])
assert.equal(sound.scene(11,'break'),250)
ctx.currentTime+=1
assert.equal(sound.scene(11),1250)
assert.equal(sources.at(-1).buffer.name,'break.mp3')
assert.equal(sound.scene(8,true),undefined)
sound.hidden(true)
assert.equal(ctx.state,'suspended')
sound.hidden(false)
assert.equal(ctx.state,'running')
const muted=mixer(()=>{throw Error('Audio unavailable')})
assert.doesNotThrow(()=>{muted.unlock();muted.scene(7);muted.cue('snow')})
console.log('Audio assets, unlock, transitions, independent mute and suspension passed')
