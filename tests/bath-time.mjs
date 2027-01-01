import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {progress} from '../web/village-state.js'
import {owner} from '../web/runtime.js'
import {features,route} from '../web/adventures.js'
import {act,initAdventures} from '../scripts/adventure-host.mjs'

const {bath}=features
assert.equal(route(7,4.3,1,0).room,17)
assert.equal(route(17,-4.3,1,0).room,7)
assert.equal(route(17,0,1,0)?.action,'bath')
assert.equal(route(17,-3,1,0),null)
assert.deepEqual(bath.restore(),{version:1,done:false})
const old=progress({getItem:()=>JSON.stringify({version:1,layout:4,bag:{fish:8},bedtime:{version:1,done:true}})},features)
assert.equal(old.bag.fish,8)
assert.equal(old.bedtime.done,true)
assert.equal(old.bath.done,false)
const finish={kind:'finish',elapsed:22000,leader:0}
for(const change of [{elapsed:21999},{elapsed:Infinity},{kind:'start'},{leader:4}]){
  assert.equal(bath.apply(bath.restore(),{...finish,...change}),false)
}
const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
function walk(x,z){
  for(let i=0;i<100;i++){
    const p=game.position()
    const d=Math.hypot(x-p.x,z-p.z)
    if(d<.12)return
    game.frame([(x-p.x)/d,(z-p.z)/d,0,0,1.6,1.27,5],d<.5?1:4,1)
  }
  assert.fail(JSON.stringify([game.position(),x,z]))
}
for(const room of [2,12,7])game.arrange(room,[])
const beats=[
  [0,/Kevin.*Helen.*climb/],[3000,/bubbles/],[8000,/Filippe.*Harry/],
  [10000,/Harry.*laugh/],[13000,/Kevin.*towel/],[16000,/Helen.*dry/],[21000,/fluffy/i]
]
for(let leader=0;leader<4;leader++){
  game.select(leader)
  walk(4.3,1)
  game.arrange(17,[])
  assert.equal(game.position().x,-3)
  walk(-2.78,1)
  walk(-2.78,-2.7)
  walk(-3.5,-2.7)
  walk(-2.78,-2.7)
  walk(-2.78,1)
  walk(0,1)
  const before=game.position()
  const frame=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
  const actors=frame.actors.slice(),instances=frame.instances.slice()
  const state={places:[before,before],save:{bath:bath.restore({version:1,extra:7})}}
  const live=initAdventures(state)
  let ms=0,closed=false,requests=0
  const send=(id,kind,payload={sceneId:live.scene.id})=>act(state,live,id,features,null,ms,{kind,payload})
  assert.ok(send(0,'start',{kind:'bath',area:17,floor:0,leader}))
  const caption={style:{}},replay={style:{}},done={style:{}}
  const kinds=new Map()
  const ctx={leader,reducedMotion:leader%2===1,root:{children:[caption,replay,done]},
    model:(family,kind)=>{assert.equal(family,'bath');const mesh=game.model(family,kind);kinds.set(mesh,kind);return mesh},
    elapsed:()=>ms,participants:()=>live.scene.participants,
    send:kind=>{requests++;return send(0,kind)},replay:()=>send(0,'replay'),close:()=>{closed=send(0,'leave')}}
  const session=bath.open(ctx)
  function sample(time,s=session){
    ms=time
    s.frame()
    const view={...frame,camera:frame.camera.slice()}
    s.view(view,390,844)
    assert.ok(view.staged && view.instances.every(Number.isFinite))
    return view
  }
  // Sample the real shared clock, including the frames on either side of
  // the laugh and dryer. A late join must need no previous motion history.
  const motion=bath.open({...ctx,reducedMotion:false})
  const slot=(f,j)=>{const k=(f.scene[34]+18+j)*16;return f.instances.subarray(k,k+16)}
  const pivot=(m,x,y)=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+12])
  let previous,forward=0,back=0,low=Infinity,high=-Infinity
  for(let t=0;t<22000;t+=10){
    ms=t
    const f={...frame,camera:frame.camera.slice()}
    motion.view(f,390,844)
    const body=slot(f,0)
    if(previous){
      const last=slot(previous,0)
      assert.ok(Math.hypot(body[13]-last[13],body[14]-last[14])<.04,'Harry jumps at '+t)
      for(const i of [0,5,13])assert.ok(Math.abs(f.camera[i]-previous.camera[i])<.03,'Camera cuts at '+t)
      for(const i of [1,5,6,8,9])assert.ok(Math.abs(slot(f,1)[i]-slot(previous,1)[i])<.02,'Head snaps at '+t)
    }
    for(const j of [2,3,4,5]){
      const x=(j%2?1:-1)*(j<4 ? .18 : .097),y=j<4 ? .38 : .245
      const anchor=pivot(body,x,y),limb=pivot(slot(f,j),x,y)
      assert.ok(anchor.every((v,i)=>Math.abs(v-limb[i])<1e-5),'Detached shoulder or hip at '+t)
    }
    if(t<3000){
      const stride=slot(f,4)[6]-slot(f,5)[6]
      forward=Math.max(forward,stride)
      back=Math.min(back,stride)
    }
    if(t>=10000 && t<13000){
      low=Math.min(low,body[13])
      high=Math.max(high,body[13])
      const crown=f.parts.find(p=>kinds.get(p.mesh)===1)
      const top=pivot(slot(f,1),0,.91)
      assert.ok(top.every((v,i)=>Math.abs(v-crown.matrix[12+i])<.015),'Crown slipped at '+t)
    }
    previous=f
  }
  assert.ok(forward>.2 && back<-.2,'Harry alternates his feet while climbing')
  assert.ok(high-low>.03 && high-low<.075,'Harry laughs with a gentle bounce')
  const quiet=bath.open({...ctx,reducedMotion:true})
  for(const [a,b] of [[4500,7000],[10500,12000],[16500,17800]]){
    const first=sample(a,quiet),last=sample(b,quiet)
    assert.deepEqual(first.instances,last.instances)
    assert.deepEqual(first.camera,last.camera)
  }
  for(const [i,[time,line]] of beats.entries()){
    if(i){sample(time-1);assert.match(caption.textContent,beats[i-1][1])}
    sample(time)
    assert.match(caption.textContent,line)
  }
  const props=t=>sample(t).parts.map(p=>kinds.get(p.mesh))
  assert.ok(props(4500).includes(0))
  assert.ok(props(9200).includes(1))
  const joy=sample(11000)
  assert.ok(joy.smiling)
  const crown=joy.parts.find(p=>kinds.get(p.mesh)===1)
  const feet=joy.instances[(joy.scene[34]+18)*16+13]
  assert.ok(Math.abs(crown.matrix[13]-feet-.87)<.055,'Crown rests between the ears')
  const dryer=sample(17500).parts.find(p=>kinds.get(p.mesh)===3)
  assert.ok(dryer.matrix[13]>1.21,'Dryer clears Harry’s ears')
  assert.equal(props(15500).filter(k=>k===2).length,2)
  for(const k of [3,4])assert.ok(props(18000).includes(k))
  ms=11000
  assert.ok(send(1,'join'))
  const joined=sample(ms,bath.open(ctx)),playing=sample(ms)
  assert.deepEqual(joined.instances,playing.instances)
  assert.deepEqual(joined.camera,playing.camera)
  assert.deepEqual(joined.parts,playing.parts)
  sample(21999)
  assert.equal(requests,0)
  assert.equal(session.key({code:'KeyF'}),false)
  assert.equal(send(1,'finish'),false)
  sample(22000)
  assert.deepEqual(state.save.bath,{version:1,done:true,extra:7})
  assert.equal(session.key({code:'KeyR'}),false)
  assert.ok(send(1,'leave'))
  session.frame()
  assert.equal(requests,1)
  assert.equal(replay.style.display,'grid')
  const id=live.scene.id
  assert.ok(session.key({code:'KeyR'}))
  assert.notEqual(live.scene.id,id)
  assert.equal(live.scene.leader,leader)
  assert.equal(live.scene.start,22000)
  assert.ok(session.key({code:'KeyF'}))
  assert.ok(closed)
  assert.deepEqual(frame.actors,actors)
  assert.deepEqual(frame.instances,instances)
  assert.deepEqual(game.position(),before)
  walk(-4.3,1)
  game.arrange(7,[])
  assert.equal(game.position().x,3)
}
console.log('Bath motion, shared replay and walking positions passed for four leaders')
