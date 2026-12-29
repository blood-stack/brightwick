import assert from 'node:assert/strict'
import {progress} from '../web/village-state.js'
import * as story from '../web/snow-ball.js'

const modules={story}
for(const id of ['greenhouse','cooking','fishing','decorating','paving','boutique','achievements'])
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
console.log('Snow Ball favors, old saves, skip and replay passed')
