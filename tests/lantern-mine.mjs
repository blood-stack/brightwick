import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {progress} from '../web/village-state.js'
import {act,initAdventures,travel} from '../scripts/adventure-host.mjs'
import assert from 'node:assert/strict'
import * as mine from '../web/lantern-mine.js'
import {localActions,route} from '../web/adventures.js'

const tripId=Date.now()
const data={mine:mine.restore({version:1}),camping:{trip:{id:tripId}}}
let saved
const solo=localActions(data,()=>{saved=JSON.stringify(data.mine)})
solo.send('trip',{tripId})
const hit=(seam,stage,leader,floor=0)=>solo.send('strike',{tripId,floor,seam,stage,leader})
assert.equal(hit(0,0,0),true,'First strike reveals copper')
assert.equal(hit(0,0,1),false)
assert.deepEqual(data.mine.totals,[0,0,0])
assert.equal(hit(0,1,1),true)
assert.deepEqual(data.mine.totals,[1,0,0])
assert.equal(hit(0,1,2),false)
assert.equal(hit(1,0,2),true)
data.mine=mine.restore(JSON.parse(saved))
assert.equal(hit(1,0,3),false)
assert.equal(hit(1,1,3),true)
assert.equal(solo.send('lift',{tripId,floor:0,to:1}),true)
assert.equal(solo.send('lift',{tripId,floor:1,to:2}),false)
assert.equal(hit(0,0,1,2),false)
assert.equal(solo.send('trip',{tripId}),false)
assert.deepEqual(data.mine.stages.slice(0,4),[2,2,0,0])
assert.deepEqual(mine.restore({version:1,totals:[-1,2,9],tripId:'bad',stages:[2]}),mine.restore())

let file=JSON.stringify({version:1,layout:4,mine:{...data.mine,future:42}})
const storage={getItem:()=>file,setItem:(_,v)=>{file=v}}
const village=progress(storage,{mine})
assert.ok(village.save())
assert.equal(JSON.parse(file).mine.future,42)
file=JSON.stringify({version:1,layout:4,mine:{version:2}})
assert.equal(progress(storage,{mine}).save(),false)

// Drive the real host transition functions with two disposable walkers.
const host={places:[null,null],save:{mine:mine.restore()}}
let live=initAdventures(host)
function move(id,x,z,variant=0,room=9){
  host.places[id]={room,x,z,variant,yaw:0}
  travel(host,live,id,{mine},0,false)
}
function send(id,kind,payload){
  return act(host,live,id,{mine},null,0,{kind,payload:{
    tripId:host.tripId,floor:host.places[id].variant,leader:id,...payload}})
}
const strike=(id,seam,stage)=>send(id,'strike',{seam,stage})
move(0,-4,-1.5)
move(1,-4,-1.5)
const shared=host.tripId
assert.equal(strike(0,0,0),true)
assert.equal(strike(1,0,0),false)
assert.equal(strike(1,1,0),false)
assert.equal(send(1,'strike',{seam:0,stage:1,floor:1}),false)
assert.equal(strike(1,0,1),true)
assert.equal(strike(0,0,1),false)
move(0,0,-4)
assert.equal(send(0,'lift',{to:1}),false)
move(0,4,-1.5)
move(1,-4,3.5)
assert.ok(strike(0,1,0)&&strike(1,2,0))
host.save.mine=mine.restore(JSON.parse(JSON.stringify(host.save.mine)))
live=initAdventures(host)
assert.ok(strike(0,1,1))
move(0,0,-4)
assert.ok(send(0,'lift',{to:1}))
move(0,-4,-1.5,1)
assert.equal(host.places[1].variant,0)
assert.ok(strike(1,2,1))
for(let seam=0;seam<2;seam++){
  move(0,seam?4:-4,-1.5,1)
  assert.ok(strike(0,seam,0)&&strike(0,seam,1))
}
move(0,0,-4,1)
assert.ok(send(0,'lift',{to:2}))
move(0,-4,-1.5,2)
assert.ok(strike(0,0,0))
move(1,0,0,0,0)
assert.equal(host.tripId,shared)
assert.ok(strike(0,0,1))
move(0,0,-4,2)
assert.ok(send(0,'lift',{to:0}))
move(0,-4,-1.5)
assert.equal(strike(0,0,0),false)
move(0,0,0,0,0)
assert.equal(host.tripId,null)
move(0,-4,-1.5)
assert.notEqual(host.tripId,shared)
assert.equal(send(0,'strike',{seam:0,stage:0,tripId:shared}),false)
assert.deepEqual(host.save.mine.stages,Array(12).fill(0))
assert.deepEqual(host.save.mine.totals,[3,2,1])
assert.ok(mine.unlocked(host.save.mine,2))
assert.ok(strike(0,0,0))

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const frame=()=>game.frame([0,0,0,0,1.6,1.27,0],0,1)
assert.equal(route(4,2,-9,0).room,9)
const shapes=[]
for(let leader=0;leader<4;leader++){
  game.select(leader)
  game.arrange(4,[])
  for(let floor=0;floor<3;floor++){
    game.arrange(9,[],undefined,0,floor)
    const entry=game.position()
    assert.equal(route(9,entry.x,entry.z,floor).room,4)
    for(const [seam,[x,z]] of [[-4,-3],[4,-3],[-4,2],[4,2]].entries()){
      assert.equal(game.resume({...entry,x,z}),false)
      assert.ok(game.resume({...entry,x,z:z+1.5}))
      assert.equal(mine.target(x,z+1.5,floor),seam)
      assert.equal(route(9,x,z+1.5,floor).action,'strike')
    }
    assert.ok(game.resume({...entry,x:0,z:-4}))
    assert.equal(route(9,0,-4,floor).action,'lift')
    const state=mine.restore(host.save.mine)
    const counts=[]
    for(const stage of [0,1,2]){
      state.stages[floor*4]=stage
      const f=frame()
      mine.draw(f,{state,variant:floor})
      if(stage===1){
        const halves=f.parts.filter(p=>p.obstacle==='rock0')
        assert.equal(halves.length,2)
        assert.ok(halves.every(p=>p.matrix[5]<.7),'first strike crushes the silhouette')
        assert.ok(halves[1].matrix[12]-halves[0].matrix[12]>.5,'fracture opens')
      }
      counts.push(f.parts.length)
      if(!stage&&!leader)shapes.push(f.parts[0].mesh.indices.length)
      assert.ok(f.parts.every(p=>p.mesh.indices.length&&p.matrix.every(Number.isFinite)))
    }
    assert.deepEqual(counts,[7,8,6])
  }
  game.arrange(4,[])
  assert.equal(game.position().z,-9)
  game.arrange(0,[])
}
assert.equal(new Set(shapes).size,3)

// Drive the activity adapter with real Wasm frames and disposable controls.
const {activities}=await import('../web/adventure-activities.js')
const names=['Kevin','Helen','Filippe','Harry Pawter']
const picker={dataset:{},append(){},querySelector:()=>({})}
globalThis.document={querySelector:()=>picker,createElement:()=>({
  style:{},setAttribute(){},click(){if(!this.disabled)return this.onclick()}
})}
game.arrange(4,[])
game.arrange(9,[])
const controls=[],cues=[]
const root={style:{},offsetHeight:128,append:el=>controls.push(el)}
// Project the face centres and tool silhouettes into the usable phone viewport.
function checkCrew(f,w,h,id,impact,tools){
  const m=f.camera
  const screen=(x,y,z)=>[(1+m[0]*x+m[12])*w/2,(1-m[5]*y-m[9]*z-m[13])*h/2]
  const pixels=m[0]*w/2
  const faces=[1.39,1.31,.56,.65].map((height,i)=>{
    const head=(f.scene[34]+6*i+1)*16
    const [x,y]=screen(f.instances[head+12]+.23*f.instances[head+8],height,
      f.instances[head+14]+.23*f.instances[head+10])
    assert.ok(x>.2*pixels&&x<w-.2*pixels&&y>.2*pixels&&y<h-root.offsetHeight-12-.2*pixels)
    assert.ok(Math.abs(x-w/2)>.92*pixels,names[i]+' clear of the seam')
    return [x,y]
  })
  for(const [i,[x,y]] of faces.entries()){
    for(const [a,b] of faces.slice(i+1))assert.ok(Math.hypot(a-x,b-y)>.5*pixels,'separate faces')
  }
  let reached=false
  for(const {mesh,matrix:t} of tools){
    const vertices=new Float32Array(mesh.vertices.buffer,mesh.vertices.byteOffset,mesh.vertices.length/4)
    for(let i=0;i<vertices.length;i+=9){
      const x=t[12]+vertices[i]*t[0]+vertices[i+1]*t[4]+vertices[i+2]*t[8]
      const y=t[13]+vertices[i]*t[1]+vertices[i+1]*t[5]+vertices[i+2]*t[9]
      const z=t[14]+vertices[i]*t[2]+vertices[i+1]*t[6]+vertices[i+2]*t[10]
      const [a,b]=screen(x,y,z)
      assert.ok(a>0&&a<w&&b>0&&b<h-root.offsetHeight-12,'visible tool')
      for(const [j,[u,v]] of faces.entries())assert.ok(Math.hypot(a-u,b-v)>.17*pixels,names[j]+' face clear of tools')
      if(Math.hypot(x-place.x,z-2)<.58&&y<1&&y>.3)reached=true
    }
  }
  if(impact)assert.ok(reached,names[id]+' reaches the seam')
}
let panel,place,moved,ms=0,reducedMotion=false
const controller=activities({data,names,save(){},position:()=>place,
  moveTo:(room,floor)=>moved=[room,floor],
  open(key,ctx){
    assert.equal(key,'mine')
    controls.length=0
    panel=mine.open({...ctx,root,state:data.mine,model:game.model,elapsed:()=>ms,cue:name=>cues.push(name),get reducedMotion(){return reducedMotion}})
  }})
for(let id=0;id<4;id++){
  data.actor=id
  place={room:9,x:id<2?-4:4,z:3.5,variant:0}
  controller.begin('strike')
  const [line,crew,button]=controls
  for(const name of names)assert.ok((line.textContent+crew.textContent).includes(name))
  const f=frame()
  const original=game.position()
  f.actors=f.actors.slice()
  f.instances=f.instances.slice()
  mine.draw(f,{state:data.mine,variant:0})
  const base=f.parts.length
  panel.view(f,360,640)
  assert.ok(f.camera.every(Number.isFinite)&&f.instances.every(Number.isFinite))
  const tools=f.parts.slice(base)
  const pick=tools.find(p=>Math.abs(p.matrix[12]-place.x+.77)<.01)
  const points=new Float32Array(pick.mesh.vertices.buffer)
  assert.ok(points.some((x,i)=>i%9===0&&Math.abs(x)>.35&&points[i+1]<.7),'curved pick tips')
  assert.ok(tools.some(p=>p.matrix[13]===0&&Math.abs(p.matrix[12]-f.actors[8])<.65),'bucket at Filippe’s feet')
  const arm=(f.scene[34]+9)*16,m=f.instances
  const palmY=m[arm+1]*.366+m[arm+5]*1.026+m[arm+9]*.13+m[arm+13]
  assert.ok(palmY<.84,'Helen rests her raised hand below the shoulder')
  assert.deepEqual(game.position(),original)
  assert.ok(button.textContent.includes(names[id]))
  if(id%2)await button.click()
  else assert.ok(panel.key({code:'KeyF',target:{closest:()=>null}}))
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(cues,Array(id+1).fill('pickaxe'))
  assert.equal(data.mine.stages[id<2?2:3],id%2+1)
  for(const [w,h] of [[320,568],[568,320]]){
    for(const t of [0,112,225]){
      ms=t
      const pose=frame()
      mine.draw(pose,{state:data.mine,variant:0})
      panel.view(pose,w,h)
      if(id===3){
        const paw=(pose.scene[34]+21)*16,m=pose.instances
        const grip=pose.parts.find(p=>p.mesh===pick.mesh).matrix
        const gap=[0,1,2].map(k=>m[paw+k]*.301+m[paw+4+k]*.553+m[paw+12+k]-grip[12+k])
        assert.ok(Math.hypot(...gap)<.07,'Harry’s paw holds the pick')
      }
      checkCrew(pose,w,h,id,t===225,pose.parts.slice(-tools.length))
    }
  }
  function rockAt(t){
    ms=t
    const fresh=frame()
    mine.draw(fresh,{state:data.mine,variant:0})
    panel.view(fresh,360,640)
    return fresh.parts.filter(p=>p.obstacle==='rock'+(id<2?2:3))
  }
  assert.equal(rockAt(100).length,id%2?2:1,'hold until contact')
  assert.equal(rockAt(310).length,id%2?7:8,'six chips plus the ore or fractured rock')
  assert.equal(rockAt(950).length,id%2?0:2,'debris clears')
  reducedMotion=true
  assert.equal(rockAt(310).length,id%2?0:2,'no flying chips with reduced motion')
  f.parts.length=base
  panel.view(f,320,568)
  const held=f.parts.slice(base).map(p=>p.matrix)
  ms=0
  f.parts.length=base
  panel.view(f,320,568)
  assert.deepEqual(f.parts.slice(base).map(p=>p.matrix),held,'reduced motion holds the pickaxe still')
  reducedMotion=false
  controller.dispose()
}
place={room:9,x:0,z:-4,variant:0}
controller.begin('lift')
assert.match(controls[0].textContent,/Copper 4/)
assert.ok(controls[3].disabled)
await controls[2].click()
assert.deepEqual(moved,[9,1])
delete globalThis.document
console.log('⛏️ Lantern Mine · solo, shared strikes, lift, saves and four leaders passed')
