import assert from 'node:assert/strict'
import {progress} from '../web/village-state.js'
import * as story from '../web/snow-ball.js'

const modules={story}
for(const id of ['greenhouse','cooking','fishing','decorating','paving','boutique','achievements','market'])
  modules[id]=await import('../web/'+id+'.js')
function load(raw) {
  const data=progress({getItem:()=>JSON.stringify({version:1,...raw})},modules)
  story.update(data)
  return data
}

const ids=['kevin','helen','filippe','harry']
const features=['paving','greenhouse','fishing','cooking']
const help=[
  d=>d.paving.tiles.push({x:1,z:1,turn:0}),
  d=>d.greenhouse.picked.push('rose'),
  d=>d.fishing.total++,
  d=>d.cooking.meals++
]
for(let actor=0;actor<4;actor++) {
  let d=load({actor})
  assert.equal(story.next(d).speaker,-1)
  assert.equal(story.mark(d,'intro'),true)
  assert.equal(story.next(d),null)
  assert.equal(story.favor(d,0,'decorating').feature,'decorating')
  const order=[]
  for(let i=0;i<4;i++) {
    const speaker=(actor+i)%4, id=ids[speaker], feature=features[speaker]
    const request=story.favor(d,speaker)
    assert.equal(request.feature,feature)
    assert.ok(request.label.length<=22 && request.text.length<90)
    assert.equal(story.ready(d),false)
    assert.equal(story.scene(d,'party'),null)
    assert.equal(story.mark(d,id),false)
    help[speaker](d)
    const {story:old,...before}=d
    const snapshot=JSON.stringify(before)
    story.update(d)
    const {story:current,...after}=d
    assert.equal(JSON.stringify(after),snapshot)
    order.push(id)
    assert.deepEqual(current.done,order)
    assert.equal(story.favor(d,speaker),null)
    const beat=story.next(d,feature)
    assert.deepEqual([beat.id,beat.speaker,beat.feature],[id,speaker,feature])
    assert.ok(beat.text.length<100)
    d.paving.tiles=[]
    d=load(d)
    assert.deepEqual(d.story.done,order)
  }
  assert.equal(story.ready(d),true)
  assert.equal(story.scene(d,'party').speaker,-1)
  for(const id of [...order,'party']) {
    assert.equal(story.next(d).id,id)
    assert.equal(story.mark(d,id),true)
    assert.equal(story.mark(d,id),false)
    d=load(d)
    assert.equal(story.scene(d,id).id,id)
  }
  assert.equal(story.next(d),null)
}

const legacy=load({achievements:{earned:['nest','petal','bite','supper']}})
assert.ok(story.ready(legacy))
assert.equal(story.scene(legacy,'kevin').feature,'decorating')
const pantry=load({bag:{fish:2,meal:1,flower:1}})
assert.deepEqual(pantry.story.done,ids.slice(1))
pantry.decorating.pieces.push({kind:'chair'})
story.update(pantry)
assert.equal(story.ready(pantry),true)
const plain=story.scene(pantry,'party').text
pantry.boutique.wear[1]=1
assert.notEqual(story.scene(pantry,'party').text,plain)
assert.deepEqual(story.restore({done:['helen','helen','party',{}],seen:['intro','party','harry','<b>']}),{done:['helen'],seen:['intro']})
for(const raw of [null,123,[],{done:'kevin',seen:{}}])
  assert.deepEqual(story.restore(raw),{done:[],seen:[]})
assert.equal(story.scene(load(),'__proto__'),null)
assert.equal(story.favor(load(),-1),null)
assert.equal(story.ready(load({bag:{vegetable:1}})),false)

// Minimal controls for the house activities. Drive the same keys and points as the host.
function open(d,feature) {
  const doc={createElement:()=>({
    ownerDocument:doc,children:[],style:{},dataset:{},classList:{add(){},toggle(){}},
    setAttribute(){},addEventListener(){},append(){},replaceChildren(){},
    appendChild(child){this.children.push(child)}
  })}
  return modules[feature].open({
    actor:d.actor,state:d[feature],bag:d.bag,root:feature==='paving'?null:doc.createElement(),
    save:()=>story.update(d)
  })
}

for(let actor=0;actor<4;actor++) {
  const d=load({actor})
  const gh=modules.greenhouse
  for(const seed of ['turnip','frostbell','rose','aurora']) {
    assert.ok(gh.plant(d.greenhouse,0,seed))
    assert.ok(gh.water(d.greenhouse,0))
    if(seed==='aurora') {
      gh.plant(d.greenhouse,1,'rose')
      gh.water(d.greenhouse,1)
    }
    gh.advance(d.greenhouse,gh.GROW_MS)
    if(!d.bag.flower) assert.deepEqual(story.update(d).done,[])
    assert.ok(gh.harvest(d.greenhouse,0,d.bag))
    assert.deepEqual(story.update(d).done,seed==='turnip'?[]:['helen'])
  }
  const pond=modules.fishing.game(d.fishing,()=>d.bag.fish++,actor)
  pond.press(0)
  assert.deepEqual(story.update(d).done,['helen'])
  for(let t=50;t<=40000 && pond.phase!=='landed';t+=50) {
    pond.step(t)
    if(pond.phase==='bite') pond.press(t)
    if(pond.phase==='reel') {
      const {tension,reeling}=pond.view()
      if(tension>76 && reeling) pond.release(t)
      if(tension<40 && !reeling) pond.press(t)
    }
  }
  assert.equal(pond.phase,'landed')
  assert.deepEqual(story.update(d).done,['helen','filippe'])
  d.bag.fish=d.bag.flower=0
  const stove=open(d,'cooking')
  stove.key({code:'Space'})
  for(let t=0;t<5000;t+=20) {
    const {pos,target}=stove.frame(t)
    if(Math.abs(pos-target)<.02) break
  }
  stove.key({code:'Space'})
  assert.equal(d.bag.meal,1)
  assert.deepEqual(d.story.done,['helen','filippe','harry'])
  const path=open(d,'paving')
  path.point(1,3,false)
  assert.equal(story.ready(d),false)
  path.point(1,3,true)
  assert.equal(d.paving.tiles.length,1)
  path.key({code:'KeyZ'})
  assert.equal(d.paving.tiles.length,0)
  assert.deepEqual(load(d).story.done,['helen','filippe','harry','kevin'])
  const home=load({actor})
  const editor=open(home,'decorating')
  editor.point(-2,0,false)
  assert.deepEqual(story.update(home).done,[])
  editor.point(-2,0,true)
  assert.deepEqual(home.story.done,['kevin'])
}

const bad=load({greenhouse:{picked:['turnip','aurora',null],pots:[]},bag:{vegetable:2},
  fishing:{catches:[{kind:99,grams:10}]},cooking:{recipes:[{}]},paving:{tiles:[null]},
  decorating:{pieces:[{}]},story:{done:['party',1,null],seen:ids}})
assert.deepEqual(bad.story,{done:[],seen:[]})
for(const actorId of [0,1,2,3]) {
  const snapshot=JSON.stringify(bad)
  assert.deepEqual(story.recommendFavor(bad,actorId),{actorId,...story.favor(bad,actorId)})
  assert.equal(JSON.stringify(bad),snapshot)
}
assert.equal(story.recommendFavor(bad).actorId,0)
assert.equal(story.recommendFavor(bad,99).actorId,0)
help[0](bad)
story.update(bad)
assert.equal(story.recommendFavor(bad,0).actorId,1)
assert.equal(story.recommendFavor(legacy,0),null)
console.log('Snow Ball actions, recommendations, old saves, skip and replay passed')

const yard=load({market:{version:1,pieces:[{kind:'lantern',x:-13,z:-13}]}})
assert.deepEqual(yard.story.done,['kevin'])
assert.equal(story.scene(yard,'kevin').feature,'market')
yard.market.pieces=[]
assert.deepEqual(load(yard).story.done,['kevin'])

const family=load()
assert.match(story.scene(family,'intro').text,/Harry.*Snowball/)
assert.match(story.scene(family,'intro').pages.join(' '),/feet.*roll/)
for(const actor of [0,1,2,3]){
  family.actor=actor
  assert.match(story.favor(family,2).text,new RegExp(['Dad','Mom','I’m four','Harry'][actor]))
}
assert.match(story.scene(legacy,'party').pages.join(' '),/family.*fish/)
assert.equal(story.restore({...legacy.story,photo:'invalid'}).photo,undefined)
const photo='data:image/jpeg;base64,/9j/AA=='
assert.equal(story.restore({...legacy.story,photo}).photo,photo)
assert.equal(story.restore({photo}).photo,undefined)
