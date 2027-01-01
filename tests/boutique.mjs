import assert from 'node:assert/strict'
import {isRetired,looks,open,resolveWear,restore} from '../web/boutique.js'
import {retired} from '../web/looks-retired.js'

for (const wear of [null,{},'012',[2.1,-1,19,'1']]) assert.deepEqual(restore({wear}).wear,[0,0,0,0])
assert.deepEqual(restore({wear:[1,2,0,2,1]}),{wear:[1,2,0,2],archived:[[],[],[],[]]})
assert.deepEqual(restore({wear:[1]}).wear,[1,0,0,0])

assert.deepEqual(restore({wear:[5,4,3,2]}).wear,[5,4,3,2])
assert.deepEqual(restore({archived:[[1,-1,1,2.2,'3'],[19],null,[0]]}).archived,[[1],[],[],[0]])
assert.deepEqual(restore().archived,[[],[],[],[]])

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


// Archiving hides a look from the live rail while its slot and thumbnail stay.
const archiveState=restore({wear:[1,1,1,1],archived:[[1,2]]})
const archiveEvents=[]
let saves=0
const archiveRoot=new Element()
const archiveSession=open({
  root:archiveRoot,actor:0,state:archiveState,
  tryOn(id){archiveEvents.push(id)},portrait(){},
  save(){saves++},close(){archiveEvents.push('close')}
})
const tile=id=>all(archiveRoot).filter(el=>el.dataset.look!==undefined)[id]
const archiveButton=()=>all(archiveRoot).find(el=>el.className==='boutique-archive')
const wearButton=()=>all(archiveRoot).find(el=>el.className==='boutique-wear')
const filterButton=()=>all(archiveRoot).find(el=>el.className==='boutique-filter')
assert.equal(tile(0).hidden,true)
assert.equal(tile(1).hidden,false)
assert.equal(tile(2).hidden,false)
assert.equal(tile(3).hidden,true)
assert.equal(filterButton().textContent,'Back to wardrobe')
assert.equal(archiveButton().textContent,'Unarchive')
tile(2).onclick()
assert.equal(archiveButton().textContent,'Unarchive')
archiveButton().onclick()
assert.deepEqual(archiveState.archived[0],[1])
assert.equal(saves,1)
assert.equal(tile(2).hidden,true)
assert.equal(archiveEvents.at(-1),1)
assert.equal(archiveButton().textContent,'Unarchive')
filterButton().onclick()
assert.equal(filterButton().textContent,'Archived (1)')
assert.equal(tile(1).hidden,true)
assert.equal(tile(0).hidden,false)
tile(3).onclick()
archiveButton().onclick()
assert.deepEqual(archiveState.archived[0],[1,3])
assert.equal(saves,2)
assert.equal(tile(3).hidden,true)
assert.equal(tile(0)['aria-pressed'],'true')
// Keyboard navigation skips archived slots.
archiveSession.key({code:'ArrowRight'})
assert.equal(tile(2)['aria-pressed'],'true')
archiveSession.key({code:'ArrowLeft'})
assert.equal(tile(0)['aria-pressed'],'true')
// A cleanup pass retires the model but keeps its slot, thumbnail and tombstone.
retired[0].push(looks[0][4])
assert.equal(isRetired(0,4),true)
assert.deepEqual(resolveWear([4,0,0,0]),[0,0,0,0])
const goneRoot=new Element(), goneEvents=[]
const goneSession=open({
  root:goneRoot,actor:0,state:restore({wear:[4,0,0,0],archived:[[0]]}),
  tryOn(id){goneEvents.push(id)},portrait(){},save(){},close(){}
})
const goneTile=id=>all(goneRoot).filter(el=>el.dataset.look!==undefined)[id]
assert.equal(goneTile(4).hidden,false)
assert.equal(goneTile(4).dataset.deleted,'true')
assert.equal(all(goneRoot).find(el=>el.className==='boutique-badge'&&el.textContent==='Deleted').textContent,'Deleted')
assert.equal(all(goneRoot).find(el=>el.className==='boutique-wear').disabled,true)
assert.equal(all(goneRoot).find(el=>el.className==='boutique-archive').disabled,true)
assert.equal(goneEvents.length,0)
goneSession.key({code:'ArrowRight'})
assert.deepEqual(goneEvents,[0])
retired[0].pop()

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
