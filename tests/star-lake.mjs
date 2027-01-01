import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as lake from '../web/star-lake.js'
import * as fishing from '../web/fishing.js'
import {owner} from '../web/runtime.js'
import {modules} from '../web/village.js'
import {progress} from '../web/village-state.js'
import {book} from '../web/achievements.js'
import {localActions,route} from '../web/adventures.js'
import {act,initAdventures} from '../scripts/adventure-host.mjs'

assert.equal(typeof lake.water,'function')
const surface={},impacts=[{x:-3.5,z:-4.4,at:1.5,power:1}]
lake.water(surface,{now:2000,reducedMotion:false},impacts)
assert.deepEqual(surface.lakeWater,{time:2,reduced:false,impacts})
lake.water(surface,{now:4000,reducedMotion:true},impacts)
assert.deepEqual(surface.lakeWater,{time:4,reduced:true,impacts:[]})
assert.equal(impacts.length,1)
lake.draw(surface,{now:4200,actor:0,casts:[]})
assert.deepEqual(surface.lakeWater,{time:4.2,reduced:false,impacts:[]})

assert.equal(lake.catalog?.length,6,'Star Lake needs six lake-only species')
for(const bank of [0,1]){
  assert.deepEqual(lake.catalog.filter(f=>f.spot===bank).map(f=>f.rarity),['Common','Uncommon','Rare'])
}
assert.equal(new Set([...lake.catalog,...fishing.FISH].map(f=>f.name)).size,12)

let saved=JSON.stringify({version:1,layout:4,fishing:{total:4,catches:[{kind:0,grams:300}]}})
const load=()=>progress({getItem:()=>saved,setItem:(_,v)=>saved=v},modules)
const data=load(),pond=structuredClone(data.fishing)
const stars=()=>book(data).find(p=>p.id==='fishing')
const before=stars()
assert.equal(data.lake.total,0)
assert.equal(route(4,10,0).room,8)
assert.equal(route(8,0,2.85).room,4)
assert.deepEqual(lake.lakeQuests.map(q=>[route(q.room,q.x,q.z).action,lake.target(q.x,q.z)]),
  [['fish',0],['fish',1],['sit',2]])
const places=[-6,5].map(x=>({room:8,x,z:-4.4,yaw:0}))
const host={places,save:data},live=initAdventures(host)
let clock=0
const send=(id,kind,payload)=>act(host,live,id,modules,null,clock,{kind,payload})
for(let castId=1;castId<=3;castId++){
  for(const phase of ['cast','wait','bite','reel']){
    for(const bank of [0,1])assert.ok(send(bank,'cast',{bank,castId,phase,leader:bank+2}))
    clock+=2500
  }
  for(const bank of [0,1]){
    const species=2*(castId-1)+bank
    const payload={bank,species,castId,grams:500+species}
    assert.equal(send(bank,'catch',{...payload,species:species^1}),false)
    assert.ok(send(bank,'catch',payload))
    assert.equal(send(bank,'catch',payload),false)
  }
  assert.deepEqual(live.casts.map(c=>c.phase),['landed','landed'])
}
assert.equal(data.bag.fish,6)
assert.equal(data.lake.total,6)
assert.deepEqual(data.lake.records,[500,501,502,503,504,505])
assert.deepEqual(stars(),before)
assert.deepEqual(data.fishing,pond)
assert.ok(data.save())
assert.deepEqual(load().lake,data.lake)
const record=load().lake
assert.ok(lake.apply(record,{kind:'catch',bank:0,castId:4,species:0,grams:40}))
assert.equal(record.records[0],500)
assert.equal(lake.apply(record,{kind:'catch',bank:1,castId:5,species:1,grams:NaN}),false)

function panel(){
  const nodes=new Map()
  return {
    style:{},selectedIndex:0,
    getAttribute(key){return this[key]},
    setAttribute(key,value){this[key]=String(value)},
    addEventListener(type,fn){this[type]=fn},
    click(){this.onclick()},
    querySelector(selector){
      if(!nodes.has(selector))nodes.set(selector,panel())
      return nodes.get(selector)
    }
  }
}
// Wait for the village to confirm each landing before showing it.
for(const outcome of ['rejected','accepted','closed','offline']){
  const root=panel(),state=lake.restore(),phases=[]
  const ack=Promise.withResolvers()
  let proposal
  const rod=lake.open({root,action:'fish',actor:0,leader:0,bank:0,state,
    castPhase:phase=>phases.push(phase),catchSink:fish=>{
      assert.equal(proposal,undefined)
      proposal=fish
      return ack.promise
    }})
  const press=()=>rod.key({type:'keydown',code:'Space'})
  press()
  for(let t=0;t<20000&&!proposal;t+=100){
    rod.frame(t)
    const tension=Number(root.querySelector('.fw-tension-track')['aria-valuenow'])
    if(root['data-phase']==='bite'||tension<40&&root['data-phase']==='reel')press()
    if(tension>76)rod.key({type:'keyup',code:'Space'})
  }
  assert.ok(proposal)
  assert.equal(root['data-phase'],'confirming')
  assert.equal(root.querySelector('summary').textContent,'Fish · 0/6')
  assert.equal(state.total,0)
  press()
  assert.equal(phases.at(-1),'reel')
  if(outcome==='closed')rod.dispose()
  if(outcome==='accepted')assert.ok(lake.apply(state,{kind:'catch',castId:1,bank:0,species:proposal.kind,grams:proposal.grams}))
  if(outcome==='offline')ack.reject(Error('offline'))
  else ack.resolve(outcome!=='rejected')
  await Promise.resolve()
  if(outcome==='closed'){
    assert.equal(phases.at(-1),'end')
    assert.equal(root.innerHTML,'')
    continue
  }
  rod.frame(20100)
  if(outcome==='accepted'){
    assert.equal(root['data-phase'],'landed')
    assert.equal(root.querySelector('summary').textContent,'Fish · 1/6')
    assert.equal(state.total,1)
  }else{
    assert.equal(root['data-phase'],'rejected')
    assert.match(root.querySelector('.fw-status').textContent,/not confirmed/i)
    assert.equal(root.querySelector('summary').textContent,'Fish · 0/6')
    assert.equal(phases.at(-1),'end')
    press()
    assert.equal(root['data-phase'],'cast')
  }
  rod.dispose()
  assert.equal(phases.at(-1),'end')
}
const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
function frame(stage=0,[x=0,z=0,yaw=0]=[]){
  const f=game.frame([x,z,0,yaw,1.6,1.27,0,stage],0,1)
  return {...f,actors:f.actors.slice(),instances:f.instances.slice()}
}
function walk(x,z){
  for(let i=0;i<90;i++){
    const p=game.position()
    if(Math.hypot(x-p.x,z-p.z)<.12)return
    game.frame([x-p.x,z-p.z,0,0,1.6,1.27,0],6,1)
  }
  assert.fail('Blocked at '+JSON.stringify(game.position()))
}
for(let leader=0;leader<4;leader++){
  game.select(leader)
  game.arrange(4,[])
  game.arrange(8,[])
  if(leader===0){
    const {scene,vertices,indices}=frame()
    const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.length)
    const shore=new Set(),paths=new Set(),chairs=Array.from({length:4},()=>({slats:new Set(),arms:new Set()}))
    for(let j=scene[0];j<scene[0]+scene[1];j++){
      const i=indices[j]*36
      const x=data.getFloat32(i,true),y=data.getFloat32(i+4,true),z=data.getFloat32(i+8,true)
      if(y>0&&y<.03&&z>0&&Math.abs(x)>3&&vertices[i+32]===181)paths.add(Math.sign(x))
      const seat=Math.floor(x/.76+2),dx=x-(seat-1.5)*.76
      if(chairs[seat]&&vertices[i+35]===17){
        if(y>1.3&&z< -1.36&&z> -1.65)chairs[seat].slats.add(Math.round(dx/.14))
        if(y>.87&&y<1&&z>-.7&&z<-.5&&Math.abs(dx)>.2)chairs[seat].arms.add(Math.sign(dx))
      }
      if(vertices[i+35]===15&&z< -9&&y>1)shore.add(Math.sign(x))
    }
    assert.deepEqual(paths,new Set([-1,1]),'Packed paths lead to both banks')
    for(const {slats,arms} of chairs){
      assert.equal(slats.size,5,'Five reclined back slats per Adirondack chair')
      assert.equal(arms.size,2,'Two projecting armrests per chair')
    }
    assert.deepEqual(shore,new Set([-1,1]),'Snowy forest firs continue across the far shore')
  }
  const entry=game.position()
  assert.equal(game.resume({...entry,z:-4}),false)
  const bank=leader%2,x=places[bank].x
  walk(x,1)
  walk(x,-4.4)
  const start=game.position()
  assert.equal(route(8,start.x,start.z).action,'fish')
  assert.equal(lake.target(start.x,start.z),bank)
  const root=panel(),solo={actor:leader,lake:lake.restore(),bag:{fish:0}}
  const channel=localActions(solo,()=>{})
  const ctx={root,leader,actor:leader,elapsed:()=>clock,model:game.model,reducedMotion:leader%2===0}
  const rod=lake.open({...ctx,now:2000,action:'fish',bank,fishModel:'lake',state:solo.lake,
    casts:()=>channel.casts,
    castPhase:(phase,bank)=>channel.send('cast',{bank,phase,castId:1,leader}),
    catchSink:({kind,grams})=>channel.send('catch',{bank,species:kind,grams,castId:1})})
  const draw=()=>{
    const f=frame(6,rod.pose())
    rod.view(f,390,844)
    assert.equal(f.actors[leader*4],x)
    assert.equal(new Set([0,1,2,3].map(i=>f.actors[i*4+1])).size,4)
    for(const p of f.parts)assert.ok(p.matrix.every(Number.isFinite))
    return f
  }
  const m=draw().camera
  const water=root.querySelector('.fw-scene')
  const tap={clientX:(1+m[0]*(x+2.85)+m[12])*195,
    clientY:(1-m[5]*(-.06)-m[9]*(-3.77)-m[13])*422}
  water.pointerdown(tap)
  assert.equal(root['data-phase'],'cast')
  assert.deepEqual(draw().lakeWater.impacts,[{x:x+2.5,z:-4.4,at:2,power:1}])
  rod.frame(700)
  rod.frame(3800)
  assert.equal(root['data-phase'],'bite')
  assert.deepEqual(draw().lakeWater.impacts.map(hit=>hit.power),[1,.7])
  assert.ok(rod.key({type:'keydown',code:'Space'}))
  for(let t=3900;t<30000&&!solo.bag.fish;t+=100){
    const line=Number(root.querySelector('.fw-tension-track')['aria-valuenow'])
    if(line>76)water.pointerup()
    else if(line<40)water.pointerdown({})
    rod.frame(t)
  }
  assert.equal(solo.bag.fish,1)
  assert.equal(solo.lake.records[bank],633,'shoal bonus')
  assert.match(root.querySelector('.fw-status').innerHTML,/Shoal/)
  assert.deepEqual(draw().parts[0].mesh,game.model('lake',bank))
  assert.deepEqual(draw().lakeWater.impacts.map(hit=>hit.power),[1,.7,1.2])
  const alternate=frame(6,rod.pose())
  alternate.player=(leader+1)%4
  rod.view(alternate,390,844)
  assert.deepEqual(alternate.parts[0].mesh,game.model('lake',bank))
  assert.equal(alternate.player,(leader+1)%4)
  rod.dispose()
  assert.deepEqual(game.position(),start)
  walk(x,1)
  const index=(leader+1)%4,seat=(index-1.5)*.76
  walk(seat,.25)
  const spot=game.position(),prior=frame().actors
  assert.equal(route(8,spot.x,spot.z).action,'sit')
  assert.equal(lake.target(spot.x,spot.z),index)
  let held
  const chair=lake.open({...ctx,action:'sit',target:index,groupPhoto(view,stage){held={view,stage}}})
  for(const seated of [true,false]){
    if(!seated)chair.key({code:'KeyF'})
    chair.key({code:'KeyV'})
    assert.equal(held.stage,8)
    const f=frame(8)
    held.view(f,844,390)
    if(seated){
      const xyz=new Float32Array(f.vertices.buffer,f.vertices.byteOffset,f.vertices.length/4)
      for(let id=0;id<4;id++){
        let gap=Infinity
        for(const joint of [0,4,5]){
          const k=(8+6*id+joint)*4,a=(f.scene[34]+6*id+joint)*16,m=f.instances
          for(const v of f.indices.subarray(f.scene[k],f.scene[k]+f.scene[k+1])){
            const i=v*9
            const y=m[a+1]*xyz[i]+m[a+5]*xyz[i+1]+m[a+9]*xyz[i+2]+m[a+13]
            const z=m[a+2]*xyz[i]+m[a+6]*xyz[i+1]+m[a+10]*xyz[i+2]+m[a+14]
            // Top of the slats rises from .660 at the back to .764 at the front.
            if(z>=-1.265 && z<=-.627)gap=Math.min(gap,y-(.66+(z+1.265)*.104/.638))
          }
        }
        assert.ok(gap>=-.005 && gap<.035,`actor ${id} seat gap ${gap}`)
      }
    }
    assert.ok(Math.abs(f.actors[leader*4]-seat)<.001)
    assert.equal(f.actors[leader*4+1]<0,seated)
    assert.ok(f.instances.every(Number.isFinite))
    assert.deepEqual(frame().actors,prior)
    assert.deepEqual(game.position(),spot)
  }
  walk(0,2.85)
  game.arrange(4,[])
  game.arrange(0,[])
}
// Both clients see the other's tackle while their own inputs and account stay local.
for(const actor of [0,1]){
  const leader=actor+2,peer=live.casts[1-actor]
  game.select(actor)
  game.arrange(4,[])
  game.arrange(8,[])
  const ctx={root:panel(),action:'fish',actor,leader,bank:actor,fishModel:'lake',now:clock,
    model:(family,id)=>({family,id}),state:data.lake,elapsed:()=>clock,
    casts:()=>live.casts,castPhase:()=>true,catchSink:()=>false,reducedMotion:true}
  const first=lake.open({...ctx,casts:()=>[]})
  const opening=frame(6,first.pose())
  first.view(opening,844,390)
  assert.equal(opening.player,actor)
  for(const id of [2,3])assert.ok(opening.parts.some(({mesh})=>mesh.family==='tackle'&&mesh.id===id),
    'The chosen leader needs a rod and net before the other player casts')
  first.dispose()
  const rod=lake.open(ctx)
  for(const phase of ['cast','wait','bite','reel','landed']){
    peer.phase=phase
    const f=frame(6,rod.pose())
    rod.view(f,844,390)
    assert.equal(f.player,actor)
    assert.equal(f.actors[leader*4],places[actor].x)
    assert.ok(Math.abs(f.actors[peer.leader*4+1]+5.4)<.001)
    const walking=frame()
    lake.draw(walking,{...ctx,casts:live.casts,now:clock})
    const staged=frame(6,rod.pose())
    staged.staged=true
    lake.draw(staged,{...ctx,casts:live.casts,now:clock})
    assert.deepEqual(staged.lakeWater,walking.lakeWater)
    rod.view(staged,844,390)
    assert.deepEqual(staged.lakeWater,walking.lakeWater)
    if(phase==='bite'||phase==='landed'){
      assert.equal(walking.lakeWater.impacts.length,phase==='bite'?1:2)
      assert.deepEqual(walking.lakeWater.impacts.at(-1),{x:places[peer.bank].x+2.5,z:-4.4,at:clock/1000,power:.9})
    }
    for(const view of [walking,f]){
      assert.ok(view.parts.some(({mesh})=>phase==='landed'
        ?mesh.family==='lake'&&mesh.id===peer.species:mesh.family==='tackle'&&mesh.id===0))
    }
  }
  rod.dispose()
  lake.draw({}, {actor,casts:[],now:clock})
  game.arrange(4,[])
  game.arrange(0,[])
}
host.places=[{room:8,x:.38,z:0},{room:8,x:0,z:1}]
assert.ok(send(0,'start',{kind:'sit',leader:3,seat:2}))
const ref={sceneId:live.scene.id}
assert.ok(send(1,'join',ref))
assert.deepEqual(live.scene.participants,[0,1])
assert.ok(send(0,'leave',ref))
assert.deepEqual(live.scene.participants,[1])
assert.ok(send(1,'leave',ref))
assert.equal(live.scene,null)
console.log('🎣 Star Lake banks, journals, paired landings, four leaders and portraits passed')
