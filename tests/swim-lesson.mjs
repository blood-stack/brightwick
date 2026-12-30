import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {route,localActions,features} from '../web/adventures.js'
import {act,initAdventures} from '../scripts/adventure-host.mjs'
import {progress} from '../web/village-state.js'
import * as swim from '../web/swim-lesson.js'

assert.equal(route(2,-.75,-3)?.room,6,'Interior slider opens the hidden backyard')
assert.equal(route(0,-.75,-3),null)
assert.equal(route(6,0,2.85).room,2)
assert.equal(route(6,0,0)?.action,'swim')
assert.equal(swim.nearby(0,-3),null)
assert.equal(swim.nearby(7,5),null)
assert.equal(swim.restore({done:'yes'}).done,false)
assert.equal(swim.restore({version:1,future:42}).future,42)

const load=swimState=>progress({getItem:()=>JSON.stringify({version:1,layout:4,swim:swimState})},{swim})
assert.deepEqual(load().swim,{version:1,done:false})
assert.equal(load({version:2}).save(),false)
for(const action of [{kind:'leave',elapsed:15000,leader:0},{kind:'finish',elapsed:14999,leader:1},
  {kind:'finish',elapsed:NaN,leader:3},{kind:'finish',elapsed:15000,leader:4}]){
  assert.equal(swim.apply(swim.restore(),action),false)
}

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const frame=(stage=0)=>game.frame([0,0,0,0,1.6,1.27,0,stage],0,1)
frame()
game.arrange(2,[])
game.arrange(6,[])
const {vertices}=frame()
const positions=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
for(const z of [-5.88,-1.12]){
  const inlays=new Set()
  for(let i=0;i<positions.length;i+=9){
    if(Math.abs(positions[i+2]-z)<.1 && positions[i+1]>.14 && positions[i+1]<.15)
      inlays.add(Math.round(positions[i]))
  }
  assert.equal(inlays.size,7,'seven ceramic diamonds along each long pool edge')
}
const resume=(x,z)=>game.resume({room:6,x,z,yaw:0})
assert.ok(!resume(0,-3),'solid pool')
for(let i=-8;i<=8;i++){
  assert.ok(resume(i,-8)&&resume(i,1))
  assert.ok(resume(-5,i)&&resume(5,i))
}
assert.ok(resume(7,5),'empty garden')
assert.ok(resume(0,0))
for(const [x,z] of [[5,0],[5,-8],[-5,-8],[-5,0],[0,0]]){
  for(let i=0;i<80;i++){
    const p=game.position()
    if(Math.hypot(x-p.x,z-p.z)<.22)break
    game.frame([x-p.x,z-p.z,1,0,1.6,1.27,0],6,1)
  }
  const p=game.position()
  assert.ok(Math.hypot(x-p.x,z-p.z)<.22,'run around pool to '+[x,z])
}

function panel(){
  const nodes=new Map()
  return {querySelector(key){
    if(!nodes.has(key))nodes.set(key,{getBoundingClientRect:()=>({top:500,height:100})})
    return nodes.get(key)
  }}
}
for(let leader=0;leader<4;leader++){
  game.select(leader)
  assert.ok(resume(0,0))
  let ms=0,saves=0,finishes=0,photo,replays=0,closed=0
  const data={actor:leader,swim:swim.restore()}
  const solo=localActions(data,()=>saves++,features,()=>ms)
  const start=()=>solo.send('start',{kind:'swim',leader})
  const send=kind=>solo.send(kind,{sceneId:solo.scene.id})
  const ctx={leader,root:panel(),elapsed:()=>solo.elapsed(),async send(kind){
    assert.equal(kind,'finish')
    finishes++
    return send(kind)
  },groupPhoto(view,stage){assert.equal(stage,8);photo=view},replay(){replays++;send('leave');start()},close(){closed++}}
  start()
  const cancelled=swim.open(ctx)
  ms=5000
  cancelled.frame()
  assert.equal(cancelled.key({code:'KeyV'}),false)
  assert.ok(send('leave'))
  assert.equal(saves,0)
  ms=0
  start()
  const lesson=swim.open(ctx)
  const original=game.position()
  function sample(time,session=lesson){
    ms=time
    session.frame()
    const f=frame(8), walking=f.actors, before=walking.slice(), matrices=f.instances, copy=matrices.slice()
    session.view(f,390,660)
    assert.deepEqual(walking,before)
    assert.deepEqual(matrices,copy)
    assert.deepEqual(game.position(),original)
    for(let i=0;i<4;i++){
      const [x,z]=f.actors.slice(i*4,i*4+2)
      assert.ok(i<2?z<-6:z>-6&&z<-1&&Math.abs(x)<3.5)
      const shadow=(f.scene[26]+i)*16
      assert.equal(f.instances[shadow+12],x)
      assert.equal(f.instances[shadow+14],z)
    }
    return f
  }
  const prompt=ctx.root.querySelector('.swim-cheer')
  assert.match(ctx.root.innerHTML,/Cheer Harry on<kbd> · F<\/kbd>/)
  sample(3999)
  assert.equal(prompt.hidden,true)
  assert.equal(lesson.key({code:'KeyF'}),false)
  const demo=sample(500), wait=sample(2500), glance=sample(5000), stroke=sample(8000), lap=sample(12000)
  assert.notEqual(demo.actors[8],wait.actors[8])
  assert.equal(demo.actors[12],wait.actors[12])
  assert.ok(Math.cos(glance.actors[14])<0,'Harry turns toward deck')
  for(const joint of [2,9]){
    const at=(demo.scene[34]+joint)*16
    assert.notDeepEqual(demo.instances.slice(at,at+16),glance.instances.slice(at,at+16))
  }
  assert.ok(stroke.actors[12]>wait.actors[12])
  assert.ok(Math.hypot(stroke.actors[8]-stroke.actors[12],stroke.actors[9]-stroke.actors[13])<2)
  assert.notEqual(stroke.actors[12],lap.actors[12])
  const cheering=swim.open({...ctx,root:panel()})
  const before=sample(5000,cheering)
  assert.equal(cheering.key({code:'KeyF',repeat:true}),false)
  assert.equal(cheering.key({code:'KeyF',ctrlKey:true}),false)
  assert.equal(cheering.key({code:'KeyF'}),true)
  assert.equal(cheering.key({code:'KeyF'}),false)
  const response=sample(5300,cheering)
  assert.ok(response.smiling && !before.smiling)
  const normal=sample(5300)
  for(const joint of [2,9,19]){
    const at=(normal.scene[34]+joint)*16
    assert.notDeepEqual(normal.instances.slice(at,at+16),response.instances.slice(at,at+16))
  }
  assert.deepEqual(response.actors.slice(0,14),normal.actors.slice(0,14))
  const turn=sample(5580,cheering)
  const head=(turn.scene[34]+19)*16
  assert.ok(turn.instances[head+10]>.78,'Harry turns his smile toward Filippe and the viewer')
  assert.ok(turn.instances[head+8]*Math.sin(turn.actors[14])+turn.instances[head+10]*Math.cos(turn.actors[14])>.65,'neck follows shoulders')
  let yaw=before.actors[14]
  for(let t=5010;t<=6800;t+=10){
    const pose=sample(t,cheering)
    assert.ok(Math.abs(pose.actors[14]-yaw)<.08,'smooth turn into paddle')
    yaw=pose.actors[14]
  }
  assert.deepEqual(sample(7200,cheering).instances,sample(7200).instances)
  const nod=swim.open({...ctx,root:panel()})
  sample(7600,nod)
  nod.key({code:'KeyF'})
  const thanks=sample(8200,nod), plain=sample(8200)
  assert.deepEqual(thanks.swimWater,plain.swimWater)
  assert.ok(thanks.instances[head+9]<plain.instances[head+9]-.15,'Harry nods during paddle')
  assert.equal(closed,0)
  sample(14999)
  assert.equal(finishes,0)
  const end=sample(15000)
  assert.deepEqual(sample(19000).instances,end.instances)
  assert.equal(lesson.key({code:'KeyF',repeat:true}),false)
  assert.equal(closed,0)
  assert.equal(finishes,1)
  assert.equal(saves,1)
  assert.ok(swim.restore(data.swim).done)
  if(leader%2)ctx.root.querySelector('.swim-end [aria-keyshortcuts="V"]').onclick()
  else lesson.key({code:'KeyV'})
  const shot=frame(8)
  photo(shot,800,600)
  assert.deepEqual(shot.instances,end.instances)
  lesson.key({code:'KeyR'})
  assert.equal(replays,1)
  const repeat=swim.open({...ctx,reducedMotion:true})
  assert.deepEqual(sample(19500,repeat).instances,sample(21500,repeat).instances)
  sample(26500,repeat)
  assert.equal(prompt.hidden,false)
  prompt.onclick()
  assert.deepEqual(sample(26600,repeat).instances,sample(27000,repeat).instances)
  assert.match(ctx.root.querySelector('.ball-caption').textContent,/Harry nods/)
  assert.equal(prompt.hidden,true)
  sample(34000,repeat)
  repeat.key({code:'KeyF'})
  assert.equal(closed,1)
  assert.equal(saves,1)

  const state={places:[0,1].map(()=>({room:6,x:0,z:0,yaw:0})),save:{swim:swim.restore()}}
  const live=initAdventures(state)
  const host=(id,kind,time,payload={sceneId:live.scene.id})=>act(state,live,id,features,null,time,{kind,payload})
  assert.ok(host(0,'start',0,{kind:'swim',leader}))
  assert.ok(host(0,'leave',5000))
  assert.equal(state.save.swim.done,false)
  assert.ok(host(1,'start',6000,{kind:'swim',leader}))
  assert.ok(host(0,'join',11000))
  assert.equal(live.scene.leader,leader)
  assert.equal(host(1,'finish',20999),false)
  const shared=(id,now)=>swim.open({root:panel(),leader:live.scene.leader,
    elapsed:()=>now-live.scene.start,participants:()=>live.scene.participants,
    send:async kind=>host(id,kind,now),replay:()=>replays++,close:()=>closed++})
  const late=shared(0,11000)
  late.frame()
  const joined=frame(8)
  late.view(joined,390,660)
  assert.deepEqual(joined.instances,glance.instances)
  const held=shared(0,21000)
  held.frame()
  assert.equal(held.key({code:'KeyR'}),true)
  assert.equal(replays,1,'do not rejoin an expired scene while a peer holds it')
  assert.equal(host(1,'finish',21000),false)
  assert.ok(state.save.swim.done)
  assert.ok(host(1,'leave',22000))
  held.frame()
  held.key({code:'KeyR'})
  assert.equal(replays,2)
}

// Keep the photo controls above the adults' heads, including the Copy button.
let photo
const picture=swim.open({leader:0,root:panel(),elapsed:()=>15000,send(){},groupPhoto(view){photo=view}})
picture.frame()
picture.key({code:'KeyV'})
for(const [w,h] of [[850,540],[320,568],[568,320]]){
  let ms=4500, bottom=100
  const root=panel()
  root.querySelector('.ball-note').getBoundingClientRect=()=>({top:h-bottom})
  const live=swim.open({root,leader:3,elapsed:()=>ms})
  const camera=()=>{
    const f=frame(8)
    live.frame()
    live.view(f,w,h)
    return f.camera.slice()
  }
  const first=camera()
  live.key({code:'KeyF'})
  ms+=600
  bottom=58
  assert.deepEqual(camera(),first,'caption reflow keeps camera steady at '+w+' by '+h)
  assert.ok((1-(1.65*first[5]-6.64*first[9]+first[13]))*h/2>=50)
  assert.ok((1-(.55*first[5]-2.79*first[9]+first[13]))*h/2<h-100)
  const shot=frame(8)
  photo(shot,w,h)
  const m=shot.camera
  const top=(1-(1.65*m[5]-6.64*m[9]+m[13]))*h/2
  assert.ok(top>=55,'camera toolbar clears Kevin at '+w+' by '+h)
}
console.log('🏊 Backyard, four leaders, staged swim, replay and shared completion passed')
