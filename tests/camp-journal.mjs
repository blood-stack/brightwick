import assert from 'node:assert/strict'
import {restore,remember,memories,journal} from '../web/camp-journal.js'
import {sitTogether,conversation,eatTogether} from '../web/camp-family.js'
import {expedition} from '../web/camp-trail.js'
import {start,act} from '../web/camping.js'

const ids=['tracks','ice','pine','tent','supper','stars','sunrise']
assert.deepEqual(memories.map(m=>m.id),ids)
for(const raw of [null,{},42,{seen:'ice'},{seen:[null,{},2,'fake']}])
  assert.deepEqual(restore(raw),{version:1,seen:[]})
const state=restore({seen:['ice','fake','ice']})
assert.deepEqual(state.seen,['ice'])
assert.equal(remember(state,'fake'),false)
for(const id of ids){
  assert.equal(remember(state,id),id!=='ice')
  assert.equal(remember(state,id),false)
}
assert.equal(state.seen.length,7)
assert.deepEqual(restore(JSON.parse(JSON.stringify(state))),state)

function panel(count){
  const buttons=Array.from({length:count},()=>({setAttribute(k,v){this[k]=v}}))
  const page={}
  const nodes={}
  const root={querySelectorAll:()=>buttons,querySelector:key=>key==='.camp-page'?page:(nodes[key]??={})}
  return {buttons,page,root}
}
const book=panel(7)
journal(book.root,state)
const pages=new Set()
for(const [i,button] of book.buttons.entries()){
  button.onclick()
  assert.ok(book.page.innerHTML.includes(memories[i].title))
  assert.match(book.page.innerHTML,/<svg/)
  const signed=['Filippe','Kevin','Helen','Kevin','Harry','Harry','Helen']
  assert.ok(book.page.innerHTML.includes('— '+signed[i]))
  pages.add(book.page.innerHTML.match(/<svg.*?<\/svg>/s)[0])
}
assert.equal(pages.size,7)
journal(book.root,restore())
for(const [i,button] of book.buttons.entries()){
  button.onclick()
  assert.match(book.page.innerHTML,/Clue/)
  assert.ok(book.page.innerHTML.includes(memories[i].hint))
  assert.ok(!book.page.innerHTML.includes(memories[i].note))
}
// Old memories must never mark a fresh trip as pitched or fed.
globalThis.document={querySelector:()=>({})}
globalThis.matchMedia=()=>({matches:true})
const camping={trip:null}
const trail=expedition({data:{camping,campJournal:state},root:book.root})
function checkMap(tent,sleep,supper){
  const before=structuredClone(camping)
  trail.panel('journal')
  assert.deepEqual(camping,before)
  const map=book.root.innerHTML.split('class="camp-page"')[0]
  for(const label of [tent,sleep,supper]) assert.ok(map.includes(label),label)
}
trail.panel('journal')
assert.doesNotMatch(book.root.innerHTML,/camp-map/)
assert.ok(start(camping,'tofu'))
checkMap('Pitch tent','After pitching','Find firewood')
assert.ok(act(camping,'pitch','ridge'))
checkMap('Starlight Ridge','Ready · Pick a bag','Find firewood')
assert.ok(act(camping,'gather','wood-east'))
checkMap('Starlight Ridge','Ready · Pick a bag','Chop firewood')
assert.ok(act(camping,'split'))
checkMap('Starlight Ridge','Ready · Pick a bag','Light the fire')
assert.ok(act(camping,'light'))
checkMap('Starlight Ridge','Ready · Pick a bag','Cook supper')
assert.ok(act(camping,'serve','skewers'))
checkMap('Starlight Ridge','Ready · Pick a bag','Served')
assert.ok(act(camping,'sleep'))
checkMap('Starlight Ridge','Pick a bag again','Served')
assert.ok(act(camping,'leave'))
assert.ok(start(camping,'sausage'))
assert.ok(act(camping,'gather','wood-west'))
checkMap('Pitch tent','After pitching','Wood gathered')
assert.ok(act(camping,'pitch','hollow'))
assert.ok(act(camping,'sleep'))
checkMap('Lantern Hollow','Pick a bag again','Chop firewood')
assert.doesNotMatch(memories.find(m=>m.id==='sunrise').hint,/supper|fire/i)

let calls=0
for(let run=0;run<2;run++){
  const {buttons,root}=panel(4)
  conversation(root,()=>calls++)
  for(const i of [2,1,2,0]) buttons[i].onclick()
  const toggle=root.querySelector('[data-tale]'), next=root.querySelector('[data-next]')
  const caption=root.querySelector('[aria-live]'), previous=caption.textContent
  toggle.onclick()
  const tale=[]
  for(const name of ['Kevin','Helen','Filippe','Harry']){
    assert.ok(caption.textContent.startsWith(name))
    tale.push(caption.textContent)
    next.onclick()
  }
  assert.match(tale.join(' '),/snuggle/i)
  assert.equal(caption.textContent,tale[0])
  toggle.onclick()
  assert.equal(caption.textContent,previous)
  assert.equal(calls,run)
  buttons[3].onclick()
  buttons[3].onclick()
  assert.equal(calls,run+1)
}

for(const x of [-7,7]) for(const [w,h] of [[320,568],[568,320],[1280,720]]){
  const scene=new Uint32Array(128)
  scene.set([3,6],26)
  scene[34]=9
  const base={scene,instances:new Float32Array(33*16),actors:new Float32Array(16)}
  function pose(ms,reduced=true){
    const frame={...base,camera:new Float32Array(16)}
    sitTogether(frame,w,h,x,-6,ms,reduced)
    assert.ok(frame.staged)
    assert.ok(frame.camera.every(Number.isFinite))
    assert.equal(new Set([0,4,8,12].map(i=>frame.actors[i])).size,4)
    for(let id=0;id<4;id++){
      const [a,z,yaw]=frame.actors.slice(id*4,id*4+3)
      assert.ok(z < -6 && Math.abs(a-x)<2)
      assert.equal(yaw,0)
      assert.equal(frame.instances[(5+id)*16+12],a)
      assert.equal(frame.instances[(5+id)*16+14],z)
      assert.equal(frame.instances[(9+6*id)*16+12],a)
    }
    return frame.instances
  }
  assert.deepEqual(pose(1),pose(5000))
  assert.notDeepEqual(pose(1,false),pose(5000,false))
  assert.ok(base.instances.every(v=>!v) && base.actors.every(v=>!v))
}

function meal(ms,reduced=false){
  const frame={scene:new Uint32Array(128),instances:new Float32Array(28*16),
    actors:new Float32Array(16),camera:new Float32Array(16),parts:['fire']}
  frame.scene[27]=frame.scene[34]=4
  sitTogether(frame,320,568,7,-6,ms,reduced)
  const seated=frame.instances.slice()
  eatTogether(frame,7,-6,ms,reduced,'meal')
  assert.equal(frame.parts.length,5)
  assert.equal(frame.parts[0],'fire')
  for(let i=0;i<4;i++){
    const {mesh,matrix}=frame.parts[i+1]
    assert.equal(mesh,'meal')
    assert.equal(matrix[12],frame.actors[4*i])
    assert.ok(matrix[14]>frame.actors[4*i+1])
    const start=64+i*96
    assert.deepEqual(frame.instances.slice(start+64,start+96),seated.slice(start+64,start+96))
    for(let k=start+16;k<start+64;k+=16){
      const joint=frame.instances.slice(k,k+16)
      assert.ok(joint.every(Number.isFinite))
      for(const j of [0,4,8]) assert.ok(Math.abs(Math.hypot(...joint.slice(j,j+3))-1)<1e-6)
    }
  }
  return frame
}
assert.deepEqual(meal(0,true),meal(1760,true))
const rest=meal(0), bites=Array.from({length:81},(_,i)=>meal(i*100))
assert.deepEqual(rest.parts,meal(8000).parts)
const peaks=new Set()
for(let id=0;id<4;id++){
  const heights=bites.map(f=>f.parts[id+1].matrix[13])
  const peak=heights.indexOf(Math.max(...heights))
  assert.ok(heights[peak]-heights[0]>.1)
  peaks.add(peak)
  for(const joint of [1,2,3]){
    const k=(4+id*6+joint)*16
    assert.notDeepEqual(bites[peak].instances.slice(k,k+12),rest.instances.slice(k,k+12))
  }
}
assert.equal(peaks.size,4)
