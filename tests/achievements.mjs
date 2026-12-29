import assert from 'node:assert/strict'
import {progress} from '../web/village-state.js'
import * as achievements from '../web/achievements.js'
import * as greenhouse from '../web/greenhouse.js'
import * as cooking from '../web/cooking.js'
import * as fishing from '../web/fishing.js'
import * as decorating from '../web/decorating.js'
import * as paving from '../web/paving.js'
import * as characters from '../web/characters.js'
import * as boutique from '../web/boutique.js'

const modules={achievements,greenhouse,cooking,fishing,decorating,paving,characters,boutique}
const store={getItem(){return this.value},setItem(key,value){this.value=value}}
const read=()=>progress(store,modules)
const {update,book,mask}=achievements
let data=read()
const strip=(x,z)=>Array.from({length:4},(_,i)=>({x,z:z+i}))
data.paving.tiles=[...strip(12,-17),...strip(11,11)]
assert.equal(book(data)[4].goals[1].count,4,'opposite ends of the village stay disconnected')
data.paving.tiles=[]
assert.equal(book(data).length,7)
assert.ok(book(data).every(page=>page.goals.length===3))
assert.equal(mask(data),0)
assert.deepEqual(update(data),[])
data.bag={meal:4,fish:5,flower:6,vegetable:2}
assert.deepEqual(update(data),[],'supplies alone do not prove a completion')
data.characters.walks=[1,1,0,0]
data.boutique.wear=[1,1,0,0]
data.greenhouse.pots=Array.from({length:6},()=>({seed:'rose',stage:'grow',remaining:500}))
assert.deepEqual(update(data),[],'partial progress only')
data.greenhouse.picked=['rose']
assert.equal(update(data).length,1)
assert.deepEqual(update(data),[])
data.fishing.total=1
data.fishing.records[3]=123
data.cooking.meals=1
data.decorating.pieces=[{x:2,z:0,kind:'chair'}]
data.paving.tiles=[{x:4,z:7,color:0xd9a45f}]
assert.equal(update(data).length,5,'all five activities also unlock one village award')
assert.equal(data.achievements.earned.length,6)
const first=mask(data)
data.paving.tiles=[]
data.decorating.pieces=[]
data.bag.flower=0
assert.ok(data.save())
data=read()
assert.equal(mask(data),first)
assert.deepEqual(update(data),[],'spending, editing and reloading cannot revoke or reissue a star')
data.characters.walks=[1,1,1,1]
data.boutique.wear=[1,2,1,2]
data.greenhouse.picked=['frostbell','rose','aurora']
data.greenhouse.pots.forEach(p=>p.stage='ready')
data.cooking.best={pine:1,honey:2,snowberry:3}
data.fishing.total=8
data.fishing.records=[1,2,3,4,5,6]
data.decorating.pieces=['chair','table','lamp','vase'].map((kind,i)=>({kind,x:i+1,z:0,bouquet:kind==='vase'}))
data.paving.tiles=Array.from({length:8},(_,i)=>({x:i-4,z:7,turn:i%4,color:0xd9a45f}))
assert.equal(update(data).length,12)
assert.equal(mask(data),(1<<18)-1)
assert.ok(data.save())
assert.deepEqual(update(read()),[])
const old=JSON.parse(store.value)
delete old.achievements
store.value=JSON.stringify(old)
data=read()
assert.equal(update(data).length,18,'retroactive credit from existing feature saves')
assert.deepEqual(update(data),[])
store.value=JSON.stringify({version:1,achievements:{earned:['bad',null,42,'__proto__']}})
assert.equal(mask(read()),0)
const example=data.achievements.earned[0]
assert.deepEqual(achievements.restore({earned:[example,example,'bad']}),{earned:[example]})
store.value='{"version":2,"achievements":{}}'
data=read()
data.cooking.meals=1
update(data)
assert.equal(data.save(),false)
assert.equal(store.value,'{"version":2,"achievements":{}}')

const players=progress({getItem:()=>null},modules)
players.playground={scores:[1,0]}
assert.deepEqual(update(players).map(g=>g.id),['snowball'])
players.playground.scores=[3,0]
assert.deepEqual(update(players).map(g=>g.id),['rally'])
players.playground.scores=[3,2]
assert.deepEqual(update(players).map(g=>g.id),['twins'])
assert.equal(mask(players),0x1c0000)
assert.deepEqual(update(players),[])
console.log('21 village and minigame stars, retroactive progress, no duplicate awards and safe saves passed')
