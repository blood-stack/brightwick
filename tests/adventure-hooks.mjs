import assert from 'node:assert/strict'
import {features,route,parent,localActions,invitation,playtime} from '../web/adventures.js'
import {progress} from '../web/village-state.js'
import {game,restore,FISH} from '../web/fishing.js'
import {pond} from '../web/pond.js'

// The village trail works before any adventure or story is enabled.
for(const x of [9.9,11,12.1])for(const z of [-3.7,-5,-8])
  assert.equal(route(0,x,z,0,{})?.action,'camp')
for(const [x,z] of [[9.8,-6],[12.2,-6],[1.8,-6],[5.2,-5],[6,-1],[0,7.4]])
  assert.equal(route(0,x,z,0,{}),null)

const cards={}
for(const [name,feature] of Object.entries(features)){
  assert.equal(typeof feature.restore,'function')
  cards[name]={enabled:true,nearby:(x,z,floor)=>floor?'lift':name,apply(state,a){
    if(state.done || !['finish','catch'].includes(a.kind))return false
    return state.done=true
  }}
}
for(const [room,key,x,z] of [[6,'swim',-.75,-3],[7,'bedtime',4.4,1],[8,'lake',10,0],[9,'mine',2,-9]]){
  const from=room===7?12:room<8?2:4
  assert.equal(parent(room),from)
  assert.equal(route(from,x,z,0,{}),null)
  assert.equal(route(from,x,z,0,cards).room,room)
  assert.equal(route(room,room===7?-4.3:0,room===7?1:2.85,0,cards).room,from)
  assert.equal(route(room,0,0,0,cards).action,key)
}
assert.equal(route(9,0,0,2,cards).action,'lift')
assert.equal(route(2,-3,-3,0,cards),null)
assert.equal(route(4,0,-6,0,cards),null)
const read=(place,trail)=>progress({getItem:()=>JSON.stringify({version:1,layout:4,place,trail})},{})
const home={room:2,x:0,z:1,yaw:0}
const mine={room:9,x:4,z:1,yaw:0,variant:2}
assert.deepEqual(read(home,mine).place,home)
assert.deepEqual(read(home,mine).trail,mine)
assert.equal(read(home,{...mine,variant:4}).trail.room,4)
assert.equal(read({...home,room:7,z:30}).place.room,12)
assert.equal(read({...home,room:6}).place.room,6)

let now=0,saves=0
const data={swim:{},lake:{},bag:{fish:9999}}
const solo=localActions(data,()=>saves++,cards,()=>now)
assert.ok(solo.send('start',{kind:'swim',leader:3}))
const id=solo.scene.id
assert.equal(solo.scene.leader,3)
now=14999
assert.equal(solo.send('finish',{sceneId:id}),false)
now++
assert.equal(solo.elapsed(),15000)
assert.ok(solo.send('finish',{sceneId:id}))
assert.equal(solo.send('finish',{sceneId:id}),false)
assert.equal(saves,1)
assert.ok(solo.send('leave',{sceneId:id}))
assert.equal(solo.scene,null)
const cast={castId:1,bank:0}
assert.equal(solo.send('catch',cast),false)
for(const phase of ['cast','wait','bite','reel'])assert.ok(solo.send('cast',{...cast,phase}))
assert.ok(solo.send('catch',{...cast,species:0,grams:350}))
assert.equal(solo.send('catch',{...cast,species:0,grams:350}),false)
assert.equal(data.bag.fish,10000)
const scene={id:1,kind:'swim',area:6,floor:0,participants:[1]}
assert.ok(invitation(scene,0,6,0))
assert.ok(!invitation(scene,0,6,0,1))
assert.ok(!invitation(scene,0,6,1))
assert.ok(!invitation(scene,1,6,0))

const pauses=[]
const play=playtime({pauseIdle:mask=>pauses.push(mask),model:()=>({})},null,
 {chooseIdle:()=> 'dance',drawIdle(){}})
const frame={actors:new Float32Array(16),riders:[0,0],player:0,thoughts:[0,0,1,1]}
play.update(frame,0,0)
play.update(frame,1000,0)
assert.equal(pauses.at(-1),12)
play.update(frame,1001,112.5)
assert.equal(pauses.at(-1),0)
play.update(frame,20000,0)
play.update(frame,21000,0)
play.stop()
assert.equal(pauses.at(-1),0)

const catalog=FISH.map(f=>({...f,name:'Lake '+f.name}))
const journal=restore(null,catalog),phases=[]
let landed
const rod=game(journal,result=>landed=result,0,catalog,phase=>phases.push(phase))
rod.press(0)
for(let t=0;t<20000&&!landed;t+=100){
  rod.step(t)
  if(rod.phase==='bite'||rod.phase==='reel'&&rod.view().tension<40)rod.press(t)
  if(rod.view().tension>76)rod.release()
}
assert.equal(landed.name,catalog[0].name)
assert.deepEqual(phases,['cast','wait','bite','reel'])
const gear=pond({root:{querySelector(){}},state:journal,model:(family,id)=>[family,id],
 geometry:{x:-2,z:0,deck:0,water:.1},fishModel:'lake'})
const [x,z,yaw]=gear.pose(true)
assert.ok(Math.hypot(x+3.97,z+.04,yaw-.68)<1e-10)
console.log('Adventure routes, checkpoints, reducers, invitations, idle pauses and lake rod passed')

// Drive the same controller as the village, with an independent delayed host.
const {activities}=await import('../web/adventure-activities.js')
const join={},decline={},buttons=[]
const invite={querySelector:s=>s==='button'?join:decline}
const picker={dataset:{},append:button=>buttons.push(button),open:false,
  showModal(){this.open=true},close(){this.open=false}}
globalThis.document={querySelector:s=>s==='#adventure-invite'?invite:picker,createElement:()=>({})}
const role={actor:0},calls=[]
let age=7400
const host={scene:null,elapsed:()=>age,async send(kind,payload){
  calls.push([kind,payload])
  if(kind==='join')this.scene.participants.push(role.actor)
  if(kind==='leave')this.scene=null
  if(kind==='start')this.scene={...payload,id:2,participants:[role.actor]}
  return true
}}
let panel
const controller=activities({network:host,data:role,names:['K','H','F','H'],
  open:(id,ctx)=>panel=ctx,close:()=>{controller.dispose();panel=null},position:()=>({room:7})})
for(const [kind,end] of [['bedtime',10000],['swim',15000]]){
  host.scene={id:3,area:7,floor:0,kind,leader:1,participants:[1]}
  age=end-1
  controller.update(false)
  assert.equal(invite.hidden,false)
  age=end
  join.onclick()
  assert.deepEqual(calls,[],'Do not send a join after the last frame')
  controller.update(false)
  assert.equal(invite.hidden,true)
}
host.scene={...host.scene,kind:'sit'}
controller.update(false)
assert.equal(invite.hidden,false)
age=7400
host.scene={id:1,area:7,floor:0,kind:'bedtime',leader:2,participants:[1]}
controller.update(false)
assert.equal(invite.hidden,false)
join.onclick()
await Promise.resolve()
assert.equal(panel.elapsed(),7400)
assert.equal(panel.leader,2)
assert.deepEqual(panel.participants(),[1,0])
assert.equal(role.actor,0)
assert.equal(controller.holdsClock,true)
host.scene=null
controller.update(true)
assert.equal(panel,null)
assert.equal(controller.holdsClock,false)
controller.begin('bedtime')
assert.ok(picker.open)
buttons[3].onclick()
await Promise.resolve()
assert.equal(panel.leader,3)
assert.equal(role.actor,0)
controller.dispose()
assert.deepEqual(calls.at(-1),['leave',{sceneId:2}])
delete globalThis.document
console.log('Host join timing, clock hold, leader choice and scene exit passed')
