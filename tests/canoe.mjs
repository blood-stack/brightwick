import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {owner} from '../web/runtime.js'
import {visibility} from '../web/visibility.js'
import {route,features} from '../web/adventures.js'
import * as lake from '../web/star-lake.js'
import * as canoe from '../web/canoe.js'
import {sit} from '../web/bench.js'
import {progress} from '../web/village-state.js'
import {act,initAdventures} from '../scripts/adventure-host.mjs'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)),null,
  readFileSync(new URL('../web/wardrobe.bin',import.meta.url)))

function bounds({vertices,indices}){
  const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.length)
  const box={x:[Infinity,-Infinity],y:[Infinity,-Infinity],z:[Infinity,-Infinity]}
  for(let i=0;i<vertices.length;i+=36){
    for(const [axis,at] of [['x',0],['y',4],['z',8]]){
      const value=data.getFloat32(i+at,true)
      if(value<box[axis][0])box[axis][0]=value
      if(value>box[axis][1])box[axis][1]=value
    }
  }
  assert.ok(indices.length%3===0,'Triangles come in threes')
  assert.ok(Array.from(indices).every(index=>index*36<vertices.length),'Indices stay inside the mesh')
  return box
}

const kinds=[0,1,2,3,4]
for(const kind of kinds)assert.ok(game.model('canoe',kind).indices.length,`Canoe kind ${kind} needs a mesh`)
assert.throws(()=>game.model('canoe',5),/Unknown model/,'Family 14 stops after kind 4')

const hull=bounds(game.model('canoe',0))
assert.ok(hull.x[0]>=-0.38&&hull.x[1]<=0.38,'Hull stays 0.75 wide')
assert.ok(hull.y[0]>=-0.17&&hull.y[1]<=0.5,'Hull stays 0.32 deep with its rim inside 0.5')
assert.ok(hull.z[0]>=-1.0&&hull.z[1]<=1.0,'Hull stays 2.0 long with the bow at +z')

const paddle=bounds(game.model('canoe',1))
assert.ok(paddle.z[0]>=-0.001&&paddle.z[1]<=0.96,'The paddle runs from the grip at the origin to its blade')
assert.ok(paddle.x[1]-paddle.x[0]<=.16,"Canoe blade stays narrow")
const wood=game.model("canoe",1).vertices
const profile=new DataView(wood.buffer,wood.byteOffset,wood.length)
let shoulder=false,grip=false
for(let i=0;i<wood.length;i+=36){
  const x=Math.abs(profile.getFloat32(i,true)),z=profile.getFloat32(i+8,true)
  if(z>.58 && z<.74 && x>.045)shoulder=true
  if(z<.06 && x>.04)grip=true
}
assert.ok(shoulder && grip,"The blade widens early and the handle has a palm grip")

for(const kind of [2,3]){
  const jacket=bounds(game.model('canoe',kind))
  assert.ok(Math.max(Math.abs(jacket.x[0]),Math.abs(jacket.x[1]))<=0.26,'Jacket stays 0.26 across the torso')
  assert.ok(Math.max(Math.abs(jacket.z[0]),Math.abs(jacket.z[1]))<=0.26,'Jacket stays 0.26 along the torso')
  assert.ok(jacket.y[1]>jacket.y[0],'Jacket sits above the waist')
}

console.log('🛶 Canoe models passed')

// Card canoe-scene: the loop, the staged paddle, the water and the host.
assert.equal(route(8,-3,-1).action,'canoe')
assert.equal(route(8,-3,-1).verb,'Paddle the canoe')
assert.equal(lake.nearby(-6,-4.4),'fish')
assert.equal(lake.nearby(0,0),'sit')
assert.equal(lake.nearby(-1.6,-1),null)
assert.equal(lake.nearby(-5,-1),null)

const floats=[{x:[-7.25,-4.75],z:[-5.49,-1.65]},{x:[3.75,6.25],z:[-5.6,-1.5]}]
const bobbers=[[-3.5,-4.4],[7.5,-4.4]]
function corners(ms){
  const [x,z]=canoe.position(ms),h=canoe.heading(ms)
  const dx=Math.sin(h),dz=Math.cos(h),px=Math.cos(h),pz=-Math.sin(h)
  const out=[]
  for(const a of [-1,1])for(const b of [-.375,.375])out.push([x+dx*a+px*b,z+dz*a+pz*b])
  return out
}
for(let ms=0;ms<=20000;ms+=100){
  for(const [x,z] of corners(ms)){
    assert.ok(z<=-1.9,'canoe corners stay south of the shore at '+ms)
    assert.ok(Math.abs(x)<=9.5&&z>=-10.3,'canoe corners stay in the lake at '+ms)
    for(const f of floats)
      assert.ok(x<=f.x[0]||x>=f.x[1]||z<=f.z[0]||z>=f.z[1],'canoe clears the float at '+ms)
    for(const [bx,bz] of bobbers)
      assert.ok(Math.hypot(x-bx,z-bz)>0.3,'canoe clears the bobber at '+ms)
  }
}
assert.deepEqual(canoe.position(0),canoe.mooring)
assert.deepEqual(canoe.position(20000),canoe.mooring)
assert.equal(canoe.heading(0),0)
assert.ok(Math.abs(canoe.heading(20000))<1e-6)
assert.equal(canoe.duration,20000)
assert.deepEqual(canoe.restore({done:'yes'}),{version:1,done:false})
assert.deepEqual(canoe.restore({version:1,future:3}),{version:1,future:3,done:false})
assert.equal(canoe.nearby(-3.5,-1),'canoe')
assert.equal(canoe.nearby(-1.6,-1),null)

function panel(){
  const nodes=new Map()
  return {querySelector(selector){
    if(!nodes.has(selector))nodes.set(selector,{getBoundingClientRect:()=>({top:500,height:100})})
    return nodes.get(selector)
  }}
}
const row=(f,id,joint=0)=>(f.scene[34]+id*6+joint)*16
const tip=part=>part.matrix[13]+.9*part.matrix[9]
const point=(m,x=0,y=0,z=0)=>[0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12])
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const joint=(f,id,j)=>f.instances.subarray(row(f,id,j),row(f,id,j)+16)
const paddles=f=>f.parts.filter(p=>p.kind===1).map(p=>p.matrix)
// Dressed mesh centres from character_pets.blood. Harry's right sleeve starts raised.
const hand=(f,id,side)=>point(joint(f,id,side<0?2:3),
  side*(id===2?.307:.301),id===2?.193:.402+side*.151)

// The bench pose extends Harry's shoes into the stroke. Check the actual
// clothed leg vertices against the shaft, including the pull past his knee.
function checkFeet(f,p){
  const data=new DataView(f.vertices.buffer,f.vertices.byteOffset)
  for(const j of [4,5]){
    const at=32+3*24+j*4,m=joint(f,3,j)
    const indices=f.indices.subarray(f.scene[at],f.scene[at]+f.scene[at+1])
    for(const i of new Set(indices)){
      const foot=point(m,...[0,4,8].map(k=>data.getFloat32(i*36+k,true)))
      const along=foot.reduce((sum,x,k)=>sum+(x-p[12+k])*p[8+k],0)
      if(along>=0 && along<=.78)
        assert.ok(dist(foot,point(p,0,0,along))>.015,'shoe clears the shaft')
    }
  }
}

function checkStroke(session,leader){
  const run=session()
  let grip=0,jump=0,shoulder=0,clearance=Infinity,armStep=0,entries=0
  let railHeight=Infinity
  let waveHeight
  const previous=[],hands=[],pulls=[[],[]]
  for(let ms=0;ms<=20000;ms+=10){
    const f=run.sample(ms)
    if(ms===5000)assert.ok(run.live.key({code:'KeyF'}))
    const hull=f.parts.find(p=>p.kind===0).matrix
    for(const [i,p] of paddles(f).entries()){
      const id=i+2,side=i?1:-1,blade=point(p,0,0,.9)
      if(id===3 && leader===0 && ms%80===0)checkFeet(f,p)
      const local=(axis,pos=blade)=>pos.reduce((n,v,j)=>n+(v-hull[12+j])*hull[axis+j],0)
      const top=point(p),across=side*local(0),start=side*local(0,top)
      clearance=Math.min(clearance,across)
      // At the outside face of the rail, the entire shaft must clear its top.
      const u=(.37-start)/(across-start)
      railHeight=Math.min(railHeight,local(4,top)*(1-u)+u*local(4))
      assert.ok(Math.abs(dist(top,blade)-.9)<1e-5,'rigid paddle')
      if(ms===20000)assert.ok(blade[1]>top[1]+.2,'both blades point up in the final photo')
      for(const s of [-1,1]){
        const j=s===-1?2:3,anchor=[s*.18,.38]
        shoulder=Math.max(shoulder,dist(point(joint(f,id,0),...anchor),point(joint(f,id,j),...anchor)))
        const paw=hand(f,id,s),k=2*i+(j-2)
        if(hands[k])armStep=Math.max(armStep,dist(paw,hands[k]))
        hands[k]=paw
        if(id===3 && s===-1 && ms>5000 && ms<6800)continue
        grip=Math.max(grip,dist(paw,point(p,0,0,s===side?.30:0)))
      }
      if(previous[i]){
        jump=Math.max(jump,dist(blade,previous[i]))
        if(previous[i][1]>=-.06 && blade[1]<-.06){
          entries++
          const hit=f.lakeWater.impacts.find(h=>h.power===.5&&Math.abs(h.at-ms/1000)<.011)
          assert.ok(hit && Math.hypot(hit.x-blade[0],hit.z-blade[2])<.05,'ring at blade entry')
        }
      }
      previous[i]=blade
      if(ms>=5700+i*800 && ms<=6500+i*800 && blade[1]<-.06)pulls[i].push(local(8))
    }
    if(ms===6000)waveHeight=hand(f,3,-1)[1]
    if(ms===11320){
      const joined=session().sample(ms)
      assert.deepEqual(joined.instances,f.instances,'same pose on late join')
      assert.deepEqual(joined.parts,f.parts)
    }
  }
  const metrics={leader,grip,jump,armStep,shoulder,clearance,finish:previous.map(v=>v[1])}
  assert.ok(grip<=.02,'fixed shaft contact '+JSON.stringify(metrics))
  assert.ok(waveHeight>.57,'Harry raises his free paw to wave')
  assert.ok(shoulder<1e-5 && armStep<.04,'connected and smooth arms')
  assert.ok(jump<.05 && clearance>.375,'smooth blade outside its own rail')
  assert.ok(railHeight>.185+.015,'shaft clears the hull')
  assert.ok(previous.every(v=>v[1]>.25),'both blades raised for the photo')
  for(const pull of pulls)assert.ok(pull[0]-pull.at(-1)>.2,'blade draws aft through the water')
  assert.ok(entries>=16 && entries<=19,'alternating strokes')
  assert.deepEqual(run.sounds,Array.from({length:entries},(_,i)=>'paddle'+(i%3+1)),'one varied water stroke per entry')
}

for(let leader=0;leader<4;leader++){
  game.select(leader)
  game.arrange(4,[])
  game.arrange(8,[])
  let elapsed=0
  const sends=[],counters={replays:0,closed:0},shot={}
  function session(reducedMotion=false){
    const root=panel(),sounds=[]
    const ctx={leader,actor:leader,root,model:game.model,reducedMotion,
      cue:name=>sounds.push(name),
      elapsed:()=>elapsed,now:0,participants:()=>[0],
      send(kind){sends.push(kind)},
      groupPhoto(view,stage){shot.view=view;shot.stage=stage},
      replay(){counters.replays++},close(){counters.closed++}}
    const live=canoe.open(ctx)
    const sample=(ms,width=390,height=844)=>{
      elapsed=ms
      ctx.now=ms
      live.frame()
      const f=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
      live.view(f,width,height)
      return f
    }
    return {ctx,root,live,sample,sounds}
  }
  checkStroke(session,leader)
  sends.length=0
  for(let look=leader;look<=10;look+=4){
    game.arrange(8,[],[look,10-look,look,10-look])
    const f=session().sample(6000)
    for(const [i,p] of paddles(f).entries())for(const s of [-1,1])
      assert.ok(dist(hand(f,2+i,s),point(p,0,0,s===(i?1:-1)?.30:0))<=.02,'wardrobe grip '+look)
  }
  game.arrange(8,[],[0,0,0,0])
  const run=session()
  run.sample(1000)
  assert.ok(run.sample(1000).parts.some(part=>part.kind===4),'the rope holds the canoe at the post')
  for(let ms=2500;ms<=6000;ms+=100)run.sample(ms)
  const f=run.sample(6000)
  const sightlines=visibility()
  const faded=sightlines({...f,activity:'canoe',focusMask:15},6,true)
  assert.ok(faded.every(item=>!item.part),'the hull, jackets and paddles stay solid')
  assert.ok(!f.parts.some(part=>part.kind===4),'the rope is aboard after the push off')
  const [cx,cz]=canoe.position(6000),h=canoe.heading(6000)
  for(const id of [2,3]){
    const ax=f.actors[id*4],az=f.actors[id*4+1]
    const along=(ax-cx)*Math.sin(h)+(az-cz)*Math.cos(h)
    const across=(ax-cx)*Math.cos(h)-(az-cz)*Math.sin(h)
    assert.ok(Math.abs(along)<=.6&&Math.abs(across)<=.2,'paddler '+id+' sits in the hull')
    assert.ok(f.instances[row(f,id)+13]>=.05&&f.instances[row(f,id)+13]<=.16,'paddler '+id+' rests on the thwart')
    // The plan's walking root is 0, so the drop is measured against the seat pose before the lift.
    const scratch=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
    scratch.instances=scratch.instances.slice()
    sit(scratch,id,0,-3,6000,false,0)
    const drop=scratch.instances[row(scratch,id)+13]-f.instances[row(f,id)+13]
    assert.ok(drop>=.3&&drop<=.6,'paddler '+id+' is lowered into the hull by '+drop)
  }
  for(const id of [0,1])assert.ok(f.actors[id*4+1]>=-1.26,'watcher '+id+' stands on the shore')
  assert.ok(Math.abs(f.actors[1]+.95)<.001,'Kevin watches at -.95')
  assert.ok(Math.abs(f.actors[5]+.8)<.001,'Helen watches at -.8')
  assert.equal(f.parts.filter(part=>part.kind===0).length,1)
  assert.equal(f.parts.filter(part=>part.kind===1).length,2)
  assert.equal(f.parts.filter(part=>part.kind===2).length,1)
  assert.equal(f.parts.filter(part=>part.kind===3).length,1)
  for(const part of f.parts)assert.ok(part.matrix.every(Number.isFinite),'part matrices stay finite')
  for(const [id,kind] of [[2,2],[3,3]]){
    const jacket=f.parts.find(part=>part.kind===kind).matrix
    assert.ok(Math.abs(jacket[12]-f.instances[row(f,id)+12])<=.02,'jacket '+kind+' covers the torso')
    assert.ok(Math.abs(jacket[14]-f.instances[row(f,id)+14])<=.02,'jacket '+kind+' sits on the torso')
  }
  assert.ok(f.lakeWater.impacts.length>=2,'blades and bow stir the lake')
  assert.equal(f.lakeWater.reduced,false)
  let below=0,above=0
  for(const k of [1,2,3,4,6,7,8,9]){
    // Phase after the push off: 5700 plus the stroke fraction of a 1.6 s period.
    const g=run.sample(5700+160*k)
    for(const paddle of g.parts.filter(part=>part.kind===1)){
      if(tip(paddle)<-.06)below++
      else above++
    }
  }
  assert.equal(below,8,'each blade dips on its power half')
  assert.equal(above,8,'each blade lifts on its recovery half')

  // One wave, 1800 ms long, and only after the push off.
  elapsed=2000
  const early=run.sample(2000)
  assert.ok(!early.smiling,'no smile before the push off')
  assert.equal(run.ctx.root.querySelector('.swim-cheer').hidden,true)
  assert.equal(run.live.key({code:'KeyF'}),false)
  elapsed=5000
  run.sample(5000)
  assert.equal(run.ctx.root.querySelector('.swim-cheer').hidden,false)
  assert.equal(run.live.key({code:'KeyF'}),true)
  assert.equal(run.ctx.root.querySelector('.swim-cheer').hidden,true)
  assert.equal(run.live.key({code:'KeyF'}),false)
  const responded=run.sample(5300)
  const plain=session().sample(5300)
  assert.match(run.ctx.root.querySelector('.ball-caption').textContent,
    /^Kevin and Helen wave from the shore. Harry waves back, grinning.$/)
  assert.ok(responded.smiling)
  for(const at of [row(responded,0,2),row(responded,1,2),row(responded,3,2)])
    assert.notDeepEqual(responded.instances.slice(at,at+16),plain.instances.slice(at,at+16),
      'the shore and Harry wave back')
  for(const [id,j] of [[2,2],[2,3],[3,3]])assert.deepEqual(joint(responded,id,j),joint(plain,id,j))
  assert.deepEqual(responded.actors.slice(0,8),plain.actors.slice(0,8),'a wave moves no one')
  assert.equal(run.sample(6900).smiling,true)

  // Finish once at 20 s, then Photo, Replay and Done.
  assert.equal(run.sample(19999).parts.some(part=>part.kind===0),true)
  assert.equal(sends.filter(kind=>kind==='finish').length,0)
  run.sample(20000)
  run.sample(20000)
  assert.equal(sends.filter(kind=>kind==='finish').length,1)
  assert.equal(run.live.key({code:'KeyV'}),true)
  assert.equal(shot.stage,8)
  assert.ok(shot.view)
  const still=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
  shot.view(still,1280,720)
  assert.deepEqual(sightlines({...still,photo:{},focusMask:15},20,true),[],'held canoe photo')
  assert.ok(still.parts.some(part=>part.kind===0),'the still keeps the hull')
  assert.equal(run.live.key({code:'KeyR'}),true)
  assert.equal(counters.replays,1)
  assert.equal(run.live.key({code:'KeyF'}),true)
  assert.equal(counters.closed,1)

  // With two participants Done hands the replay to the other player.
  const shared=session()
  shared.ctx.participants=()=>[0,1]
  shared.sample(20000)
  assert.equal(shared.root.querySelector('.swim-end [aria-keyshortcuts="R"]').disabled,true)
  assert.match(shared.root.querySelector('.ball-caption').textContent,
    /^Harry and Filippe are back! Choose Done so the other player can replay.$/)

  // Reduced motion holds one still per beat and stills the bob.
  const calm=session(true)
  const first=calm.sample(3000),second=calm.sample(6000)
  assert.deepEqual(first.instances,second.instances)
  assert.deepEqual(first.actors,second.actors)
  assert.deepEqual(paddles(first),paddles(second))
  assert.deepEqual(calm.sounds,[])
  const hull=first.parts.find(part=>part.kind===0).matrix
  assert.ok(Math.abs(hull[13]+.02)<.001,'reduced motion stills the bob')
}

// The host starts, joins, finishes at 20 s, saves the canoe and leaves.
let saved=JSON.stringify({version:1,layout:5})
const load=()=>progress({getItem:()=>saved,setItem:(_,value)=>saved=value},{canoe})
const data=load()
assert.deepEqual(data.canoe,{version:1,done:false})
const host={places:[{room:8,x:-3,z:-1},{room:8,x:-3.2,z:-1}],save:data}
const live=initAdventures(host)
let clock=0
const send=(id,kind,payload={})=>act(host,live,id,features,null,clock,{kind,payload})
assert.ok(send(0,'start',{kind:'canoe',leader:0}))
assert.equal(live.scene.kind,'canoe')
assert.equal(live.scene.area,8)
assert.ok(send(1,'join',{sceneId:live.scene.id}))
assert.deepEqual(live.scene.participants,[0,1])
clock=19999
assert.equal(send(0,'finish',{sceneId:live.scene.id}),false)
clock=20000
assert.ok(send(0,'finish',{sceneId:live.scene.id}))
assert.equal(data.canoe.done,true)
assert.ok(data.save())
assert.deepEqual(load().canoe,data.canoe)
assert.ok(send(0,'leave',{sceneId:live.scene.id}))
assert.ok(send(1,'leave',{sceneId:live.scene.id}))
assert.equal(live.scene,null)

// A walking player sees the moored canoe; a staged frame never draws it.
const idle=game.frame([0,0,0,0,1.6,1.27,0],0,1)
assert.ok(!idle.staged)
lake.draw(idle,{actor:0,casts:[],now:2000,model:game.model})
assert.ok(idle.parts.some(part=>part.kind===0),'the moored hull is drawn')
assert.ok(idle.parts.some(part=>part.kind===4),'the moored rope is drawn')
const staged=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
staged.staged=true
lake.draw(staged,{actor:0,casts:[],now:2000,model:game.model})
assert.ok(!staged.parts?.some(part=>part.kind===0),'a staged frame draws no moored canoe')
assert.ok(!staged.parts?.some(part=>part.kind===4),'a staged frame draws no moored rope')

console.log('🛶 Canoe models, loop, scene, shared paddle and host passed')
