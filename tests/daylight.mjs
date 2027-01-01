import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {daylight,menuTime,advanceDay,bulbs} from '../web/daylight.js'

assert.deepEqual(daylight(0),daylight(300))
assert.deepEqual(daylight(125),daylight(125+300*100))
assert.ok(Math.abs(advanceDay(299.99,20)-.01)<1e-9)
assert.equal(advanceDay(14,15000,true),14,'hold still for the photographer')
assert.equal(menuTime(0),'9:00 AM')
assert.equal(menuTime(37.5),'12:00 PM')
assert.equal(menuTime(187.5),'12:00 AM')
assert.equal(menuTime(300),'9:00 AM')
assert.equal(menuTime(88),'4:00 PM')
const morning=daylight(0),gold=daylight(100),night=daylight(160)
assert.ok(morning.night===0 && morning.sunset===0)
assert.ok(gold.sunset>.95 && gold.night<.1)
assert.ok(night.night>.99 && night.sunset===0)
let prev=morning
for(let i=1;i<=3000;i++) {
  const light=daylight(i*.1)
  for(const k of ['night','sunset']) {
    assert.ok(light[k]>=0 && light[k]<=1)
    assert.ok(Math.abs(light[k]-prev[k])<.01,'no jumps at sunrise, sunset or midnight')
  }
  prev=light
}
const game=await owner(readFileSync('web/brightwick.wasm'))
const input=[0,0,0,0,1.6,1.27,0]
const village=game.frame(input,0,1)
const points=bulbs(village)
const flue=(village.scene[30]+1)*16
assert.ok(Math.abs(village.instances[flue+13]-8.75)<.05,'smoke starts at the estate chimney pot')
assert.ok(points.length%7===0 && points.length>=90*7 && points.every(Number.isFinite))
const near=(x,y,z,r)=>Array.from({length:points.length/7},(_,i)=>points.slice(i*7,i*7+3))
  .filter(([a,b,c])=>Math.hypot(a-x,b-y,c-z)<r).length
assert.ok(near(0,2.6,10,3)>=49,'tree lights and star')
assert.ok(near(0,4,-5.72,5)>=20,'lights on the estate')
console.log('Five-minute sun, dusk, night, menu clock and actual light sources passed')

// A saved trip or a burning fire must not decide which sky follows a nap.
const {expedition}=await import('../web/camp-trail.js')
globalThis.document={querySelector:()=>({})}
globalThis.matchMedia=()=>({matches:false})
for(const [time,phase,wake] of [[0,'night',151],[160,'day',290]]){
  const data={daySeconds:time,camping:{trip:{site:'ridge',phase,lit:true}},campJournal:{seen:[]}}
  const root={querySelector:()=>({})}
  const trail=expedition({data,root,save(){},moveTo(room){assert.equal(room,4)}})
  const nap=trail.panel('sleep')
  nap.frame(performance.now()+5000)
  assert.equal(data.daySeconds,time)
  nap.frame(performance.now()+15001)
  trail.leave()
  assert.equal(data.daySeconds,wake,'waking changes the clock even after leaving camp')
}
