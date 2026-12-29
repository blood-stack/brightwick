import assert from 'node:assert/strict'
import * as camping from '../web/camping.js'
import {pack,cook} from '../web/camp-kitchen.js'
import {progress} from '../web/village-state.js'

const {restore,start,act,available,recipes,night}=camping
const empty={version:1,trip:null}
for(const raw of [null,{}, {version:1,trip:{protein:'fish'}}, {version:2,trip:{protein:'tofu'}}])
  assert.deepEqual(restore(raw),empty)
const state=restore()
assert.equal(start(state,'fish'),false)
assert.equal(act(state,'leave'),false)
assert.deepEqual(recipes.map(r=>r.id),['skewers','skillet','hash','oats','pockets'])
for(const protein of ['sausage','tofu']) for(const recipe of recipes) {
  assert.equal(start(state,protein),true)
  assert.equal(start(state,protein),false)
  const {trip}=state
  const step=(action,value,expected=true)=>assert.equal(act(state,action,value),expected,action)
  step('light',null,false)
  step('pitch','marsh',false)
  step('sleep',null,false)
  step('pitch',protein==='sausage'?'ridge':'hollow')
  step('pitch','ridge',false)
  if(protein==='tofu') {
    step('sleep')
    assert.equal(trip.phase,'night')
    assert.equal(night(restore(state).trip),true)
    step('sleep')
    assert.equal(trip.phase,'day')
  } else assert.equal(night(trip),false)
  step('split',null,false)
  step('gather','fish',false)
  const wood=protein==='sausage'?'wood-west':'wood-east'
  step('gather',wood)
  step('gather',wood,false)
  step('split')
  step('split',null,false)
  step('serve','skewers',false)
  step('light')
  step('light',null,false)
  assert.equal(night(restore(state).trip),protein==='sausage')
  step('sleep')
  assert.equal(night(trip),protein==='tofu')
  step('serve','unknown',false)
  assert.deepEqual(recipes.filter(r=>available(trip,r)).map(r=>r.id),['skewers'])
  for(const id of recipe.ingredients) {
    step('serve',recipe.id,false)
    step('gather',id)
  }
  assert.equal(available(trip,recipe),true)
  assert.deepEqual(restore(JSON.parse(JSON.stringify(state))),state)
  step('serve',recipe.id)
  step('serve',recipe.id,false)
  for(let i=0;i<8;i++) {
    const before=night(trip)
    step('sleep')
    assert.equal(night(restore(state).trip),!before)
  }
  assert.deepEqual(restore(state),state)
  step('leave')
  assert.deepEqual(state,empty)
}
start(state,'tofu')
const dirty={...state.trip,gathered:['berry','berry','junk'],site:'mars',phase:'night',split:true,lit:true,dish:'oats',morning:true}
assert.deepEqual(restore({version:1,trip:dirty}).trip,{...state.trip,gathered:['berry']})
const legacy={...dirty,site:'ridge',gathered:['wood-west'],dish:'skewers'}
delete legacy.phase
const load=trip=>restore({version:1,trip}).trip
assert.equal(load(legacy).phase,'day')
assert.equal(load({...legacy,phase:'night'}).phase,'night')
assert.equal(load({...legacy,dish:'oats'}).phase,undefined)
assert.equal(load({...legacy,phase:'dusk',morning:false}).phase,undefined)
assert.equal(night(load({...legacy,morning:false})),true)
act(state,'leave')
let snapshot=JSON.stringify({version:1,bag:{meal:3},cooking:{meals:3}})
const storage={getItem:()=>snapshot,setItem:(_,value)=>{snapshot=value}}
const data=progress(storage,{camping})
start(data.camping,'sausage')
act(data.camping,'pitch','ridge')
act(data.camping,'sleep')
assert.ok(data.save())
assert.deepEqual(progress(storage,{camping}).camping,data.camping)
act(data.camping,'leave')
assert.ok(data.save())
assert.deepEqual(progress(storage,{camping}).camping,empty)
assert.deepEqual(JSON.parse(snapshot).cooking,{meals:3})
assert.equal(JSON.parse(snapshot).bag.meal,3)
console.log('Camp saves, both proteins, five recipes, replay and early exit passed')

// Native buttons keep the same interaction for touch and keyboard activation.
const doc={createElement:()=>({
  ownerDocument:doc,children:[],dataset:{},focus(){},setAttribute(){},
  insertAdjacentHTML(_,markup){this.art=markup},
  append(child){this.children.push(child)},
  replaceChildren(child){this.children=[child]}
})}
const root=doc.createElement()
const controls=()=>root.children[0].children
for(const protein of ['sausage','tofu']) {
  pack(root,id=>start(state,id))
  const choice=controls().find(b=>b.dataset.protein===protein)
  assert.match(choice.art,/<svg aria-hidden="true"/)
  assert.notEqual(controls()[2].art,controls()[3].art)
  choice.onclick()
  assert.equal(state.trip.protein,protein)
  for(const id of ['wood-east','berry','nut','greens','mushroom']) act(state,'gather',id)
  act(state,'pitch','ridge')
  act(state,'split')
  act(state,'light')
  for(const recipe of recipes) {
    const before=JSON.stringify(state)
    const served=[]
    const open=()=>cook(root,state.trip,id=>served.push(id))
    open()
    const pick=()=>controls().find(b=>b.dataset.recipe===recipe.id).onclick()
    pick()
    controls()[1].onclick()
    open()
    assert.equal(JSON.stringify(state),before)
    assert.deepEqual(served,[])
    pick()
    const next=controls().find(b=>b.dataset.cook)
    const frames=new Set()
    for(const name of ['Kevin','Helen','Filippe','Harry']) {
      frames.add(next.art)
      if(recipe.id==='skewers') assert.ok(next.art.includes(choice.art))
      assert.ok(next.textContent.includes(name))
      assert.deepEqual(served,[])
      next.onclick()
    }
    assert.equal(frames.size,4)
    next.onclick()
    assert.deepEqual(served,[recipe.id])
  }
  act(state,'leave')
}
console.log('Packing, cancelled prep and four family cooking actions passed')
