import assert from 'node:assert/strict'
import {open,restore} from '../web/boutique.js'

for (const wear of [null,{},'012',[2.1,-1,19,'1']]) assert.deepEqual(restore({wear}).wear,[0,0,0,0])
assert.deepEqual(restore({wear:[1,2,0,2,1]}),{wear:[1,2,0,2]})
assert.deepEqual(restore({wear:[1]}).wear,[1,0,0,0])

assert.deepEqual(restore({wear:[5,4,3,2]}).wear,[5,4,3,2])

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
  assert.equal(all(root).filter(el=>el.className==="boutique-preview").length,19)
  assert.deepEqual(choices.map(el=>el.dataset.look),Array.from({length:19},(_,i)=>String(i)))
  assert.equal(root.dataset.walker,String(actor))
  assert.equal(all(root).find(el=>el.className==='boutique-wear').textContent,'Keep')
  assert.deepEqual(events,[1,'draw'])
  assert.equal(session.key({code:'ArrowRight'}),true)
  assert.equal(all(root).find(el=>el.className==='boutique-wear').focused,true)
  assert.equal(all(root).find(el=>el.className==='boutique-wear').textContent,'Wear')
  assert.equal(choices[2]['aria-pressed'],'true')
  for(const n of [4,5,6]) assert.equal(session.key({code:'Digit'+n}),true)
  for(const code of ['Digit7','Digit8','Digit9','Digit0','Minus','Equal','BracketLeft','BracketRight','KeyA','KeyS','KeyD','KeyF','KeyG']) assert.equal(session.key({code}),true)
  session.key({code:'ArrowRight'})
  assert.equal(choices[0]['aria-pressed'],'true')
  session.key({code:'Digit3'})
  choices[1].onclick()
  assert.deepEqual(events.slice(2),[2,'draw',3,'draw',4,'draw',5,'draw',6,'draw',7,'draw',8,'draw',9,'draw',10,'draw',11,'draw',12,'draw',13,'draw',14,'draw',15,'draw',16,'draw',17,'draw',18,'draw',0,'draw',2,'draw',1,'draw'])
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

const stageRoot=new Element(), camera=new Float32Array(16)
let mirrorYaw
const fitting=open({
  root:stageRoot,actor:0,state:restore(),
  tryOn(){},portrait(id,canvas,yaw){mirrorYaw=yaw}
})
assert.deepEqual(fitting.pose(),[0,0,0])
for(const [width,height] of [[320,568],[390,844],[568,320],[1440,900]]) {
  fitting.view({camera},width,height)
  const x=(1+camera[12])*width/2
  const feet=(1-camera[13])*height/2
  const head=feet-camera[5]*height*.9
  assert.ok(head>0 && feet<height && feet-head>105)
  if(width>height) assert.ok(x<width-218)
  else assert.ok(feet<height-174)
}
for(const name of ['boutique-stage','boutique-model']) {
  const area=all(stageRoot).find(el=>el.className===name)
  area.clientWidth=320
  area.setPointerCapture=id=>area.captured=id
  area.hasPointerCapture=id=>area.captured===id
  const event={button:0,isPrimary:true,pointerId:3,clientX:10}
  const before=mirrorYaw
  area.onpointerdown(event)
  area.onpointermove({...event,clientX:90})
  assert.notEqual(mirrorYaw,before)
  assert.deepEqual(fitting.pose(),[0,0,mirrorYaw])
}
fitting.key({code:'KeyQ'})
assert.equal(fitting.pose()[2],mirrorYaw)
console.log('Boutique fittings, wardrobe saves, staging and mirror rotation passed')
