import assert from 'node:assert/strict'
import {open,restore} from '../web/boutique.js'

for (const wear of [null,{},'012',[2.1,-1,3,'1']]) assert.deepEqual(restore({wear}).wear,[0,0,0,0])
assert.deepEqual(restore({wear:[1,2,0,2,1]}),{wear:[1,2,0,2]})
assert.deepEqual(restore({wear:[1]}).wear,[1,0,0,0])

class Element {
  ownerDocument={createElement:()=>new Element()}
  dataset={}
  children=[]
  append(...nodes){this.children.push(...nodes)}
  setAttribute(key,value){this[key]=String(value)}
  focus(){this.focused=true}
}
function all(node){return [node,...node.children.flatMap(all)]}

for (let actor=0;actor<4;actor++) {
  const state=restore({wear:[1,1,1,1]})
  const root=new Element(), events=[], turns=[]
  const ctx={actor,state,root,
    tryOn(id){events.push(id)},
    portrait(id,canvas,angle){
      turns.push(angle)
      assert.equal(id,actor)
      assert.deepEqual([canvas.width,canvas.height],[384,384])
      events.push('draw')
    },
    save(){events.push('save')},
    close(){events.push('close')}
  }
  const session=open(ctx)
  const choices=all(root).filter(el=>el.dataset.look!==undefined)
  assert.deepEqual(choices.map(el=>el.dataset.look),['0','1','2'])
  assert.equal(root.dataset.walker,String(actor))
  assert.equal(all(root).find(el=>el.className==='boutique-wear').textContent,'Keep')
  assert.deepEqual(events,[1,'draw'])
  assert.equal(session.key({code:'ArrowRight'}),true)
  assert.equal(all(root).find(el=>el.className==='boutique-wear').focused,true)
  assert.equal(all(root).find(el=>el.className==='boutique-wear').textContent,'Wear')
  assert.equal(choices[2]['aria-pressed'],'true')
  session.key({code:'ArrowRight'})
  assert.equal(choices[0]['aria-pressed'],'true')
  session.key({code:'Digit3'})
  choices[1].onclick()
  assert.deepEqual(events.slice(2),[2,'draw',0,'draw',2,'draw',1,'draw'])
  assert.equal(session.key({code:'KeyE'}),true)
  assert.ok(turns.at(-1)>0)
  assert.equal(session.key({code:'KeyQ'}),true)
  assert.equal(turns.at(-1),0)
  assert.equal(session.key({code:'Escape'}),false)
  assert.deepEqual(state.wear,[1,1,1,1])
  choices[2].onclick()
  all(root).find(el=>el.className==='boutique-wear').onclick()
  assert.deepEqual(state.wear,[0,1,2,3].map(id=>id===actor?2:1))
  assert.deepEqual(events.slice(-2),['save','close'])
  const next=open({...ctx,root:new Element()})
  assert.deepEqual(events.slice(-2),[2,'draw'])
  next.key({code:'Digit1'})
  assert.equal(state.wear[actor],2)
}
console.log('Boutique fittings, cancellation and saves passed for all walkers')
