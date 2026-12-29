import assert from 'node:assert/strict'
import {progress, groundCell, activityAt} from '../web/village-state.js'

const modules = {fishing:{restore: raw => ({caught: Number.isSafeInteger(raw?.caught) ? raw.caught : 0})}}
const storage = { getItem(key){ return this[key] }, setItem(key, value){ this[key] = value } }
const first = progress(storage,modules)
assert.equal(first.actor,0)
assert.deepEqual(first.bag,{flower:0,vegetable:0,fish:0,meal:0})
first.actor = 3
first.fishing.caught = 2
first.bag.fish = 2
assert.ok(first.save())
const again = progress(storage,modules)
assert.equal(again.actor,3)
assert.equal(again.fishing.caught,2)
assert.equal(again.bag.fish,2)
const key = 'brightwick.village'
for(const bad of ['{', 'false', 'null', '[]','{"version":1,"actor":-1,"bag":{"fish":3.5,"meal":-2},"fishing":"e"}']) {
  storage[key]=bad
  const clean=progress(storage,modules)
  assert.equal(clean.actor,0)
  assert.equal(clean.bag.meal,0)
  assert.equal(clean.bag.fish,0)
  assert.equal(clean.fishing.caught,0)
}
storage[key]='{"version":2,"actor":2}'
assert.equal(progress(storage,modules).save(),false)
assert.equal(storage[key],'{"version":2,"actor":2}')
const blocked=progress({getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}},modules)
blocked.bag.flower++
assert.equal(blocked.save(),false)
assert.equal(blocked.bag.flower,1)
const camera=[.2,.02,0,0,0,1,0,0,.1,-.3,1,0,.1,.1,0,1]
assert.deepEqual(groundCell(camera,.7,-.46),[2,2])
assert.equal(groundCell(Array(16).fill(0),0,0),null)
assert.equal(activityAt(0,-7,-4),'enter-greenhouse')
assert.equal(activityAt(0,0,-5),'enter-house')
assert.equal(activityAt(0,3.1,3),'fishing')
assert.equal(activityAt(0,0,3),null)
assert.equal(activityAt(1,-2,1),'greenhouse')
assert.equal(activityAt(2,-3,-2),'cooking')
assert.equal(activityAt(0,7,-4.4),'enter-boutique')
assert.equal(activityAt(3,0,.3),'boutique')
assert.equal(activityAt(3,3.05,-1),'boutique')
for(const room of [1,2,3]) assert.equal(activityAt(room,0,3),'exit')
console.log('Village saves, projection and activities passed')
