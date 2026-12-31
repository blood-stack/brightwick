import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {activityAt,progress} from '../web/village-state.js'
import {recommend} from '../web/quests.js'
import {route} from '../web/adventures.js'

const modules={}
for(const id of ['greenhouse','cooking','fishing','decorating','paving','characters','boutique','achievements'])
  modules[id]=await import('../web/'+id+'.js')
const fresh=()=>progress({getItem:()=>null},modules)
const data=fresh()
const targets=new Map()
function check(room=0) {
  const before=JSON.stringify(data)
  const list=recommend(data,room)
  assert.equal(JSON.stringify(data),before)
  assert.deepEqual(recommend(data,room),list)
  assert.ok(list.length<=5)
  assert.equal(new Set(list.map(q=>q.id)).size,list.length)
  for(const q of list) {
    assert.ok(q.id && q.label.length<=23 && q.tip.length<=48)
    assert.equal(q.room,room)
    const door={greenhouse:'enter-greenhouse',cooking:'enter-house',boutique:'travel'}
    const action=room ? q.feature : door[q.feature]??q.feature
    if(action==='travel') assert.ok(route(room,q.x,q.z))
    else if(action!=='characters') assert.equal(activityAt(room,q.x,q.z),action)
    targets.set([room,q.x,q.z].join(),q)
  }
  return list
}
assert.deepEqual(recommend(data),check())
assert.ok(check().length>=3)
assert.match(check()[0].label,/Frostbell/)
assert.ok(!check(2).some(q=>q.feature==='decorating'))
assert.equal(check(3)[0].feature,'boutique')
assert.equal(route(15,check(15)[0].x,check(15)[0].z).room,3,'town points at the tailor')
assert.equal(route(0,17,1).room,15)
const garden=modules.greenhouse
garden.plant(data.greenhouse,0)
assert.match(check(1)[0].label,/Water/)
garden.water(data.greenhouse,0)
assert.doesNotMatch(check(1)[0].label,/Frostbell/)
garden.advance(data.greenhouse,garden.GROW_MS)
assert.match(check()[0].label,/Pick/)
garden.harvest(data.greenhouse,0,data.bag)
assert.match(check(1)[0].label,/Rose/)
assert.match(check(2)[0].tip,/petal/i)
data.bag.fish=1
assert.match(check()[0].tip,/fish/i)
data.bag.vegetable=1
data.cooking.best={fish:2,'fish,snowberry':2}
assert.match(check(2)[0].tip,/turnip/i)
data.greenhouse.picked.push('rose')
assert.match(check(1)[0].label,/Aurora/)
data.achievements.earned=modules.achievements.book(data).flatMap(p=>p.goals.map(g=>g.id))
assert.deepEqual(check(),[])
const earned=data.achievements.earned
data.achievements.earned=earned.filter(id=>id!=='twins')
data.playground={scores:[0,3]}
assert.equal(check()[0].feature,'snowplay')
assert.equal(check()[0].x,-9.5)
data.playground.scores=[3,0]
assert.equal(check()[0].x,9.5)
data.achievements.earned=earned
assert.deepEqual(check(2).map(q=>q.feature),['exit'])
data.achievements.earned=data.achievements.earned.filter(id=>id!=='tailor')
assert.equal(check()[0].feature,'boutique')

data.boutique.wear[0]=1
assert.equal(check()[0].feature,'characters')
for(const room of [3,15])assert.deepEqual(check(room).map(q=>q.id),['back'],'dressed walkers can head home')
data.achievements.earned=['bite','petal','nest','supper','stone','tailor','bouquet','nursery','menu','chef','flowers']
data.fishing.records[0]=12
const reeds=check().find(q=>q.feature==='fishing')
assert.match(reeds.tip,/reed bed/)
assert.equal(reeds.x,9)
data.fishing.records.fill(12,0,5)
assert.match(check().find(q=>q.feature==='fishing').tip,/Gold/)
data.achievements.earned=data.achievements.earned.filter(id=>id!=='nursery')
data.greenhouse.picked.push('aurora')
garden.plant(data.greenhouse,0)
garden.water(data.greenhouse,0)
garden.advance(data.greenhouse,garden.GROW_MS)
assert.equal(check(1)[0].id,'nursery')

const supper=fresh()
supper.bag.vegetable=1
supper.cooking.best={'snowberry,vegetable':2}
assert.ok(!recommend(supper,2).some(q=>q.id==='cook-vegetable'),'turnip pair already cooked')

// Walk from spawn around the village tree, through the protected house aisle and to each marker.
const game=await owner(readFileSync('web/brightwick.wasm'))
const star=game.model('guide',0)
assert.ok(star.indices.length>=60 && star.indices.length<=250)
assert.throws(()=>game.model('guide',1),/model/i)
function walk(x,z) {
  const input=[0,0,1,0,1.6,1.27,0]
  for(let i=0;i<100;i++) {
    const [a,b]=game.frame(input,i?3:0,1).actors
    if(Math.hypot(x-a,z-b)<.11) return
    input[0]=x-a
    input[1]=z-b
  }
  assert.fail('Unreachable target '+[x,z])
}
for(const {room,x,z,feature} of targets.values()) {
  game.reset()
  if(room===3) game.arrange(15,[])
  game.arrange(room,room===2?[{kind:'chair',x:-1,z:-1,color:123,turn:0}]:[])
  if(!room && z<0)walk(0,1.2)
  if(!room && feature==='greenhouse'){
    walk(-6.1,6.3);walk(-9.1,7.53);walk(-10.97,9.95)
  }
  if(!room && feature==='boutique'){
    walk(4.22,-2.68);walk(10.84,-2.68);walk(13.5,1)
  }
  if(feature==='snowplay') walk(0,0)
  if(feature==='fishing') {
    walk(0,6.25)
    walk(x,6.25)
  }
  if(room===2 && feature==='cooking') walk(0,z)
  walk(x,z)
}
console.log('Quest progression and '+targets.size+' walkable targets passed')

// Cycle the same preview controls as touch or N, including shared action names.
const {guide}=await import('../web/guide.js')
const label={},another={},tip={}
const svg={dataset:{},setAttribute(){},querySelector:()=>({style:{}})}
const quest={querySelector:s=>s==='svg'?svg:label,setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}}
const box={dataset:{},classList:{remove(){},toggle(){}},
  querySelector:s=>({'#quest':quest,'#another':another,'#quest-tip':tip})[s]}
globalThis.document={querySelector:()=>box}
globalThis.matchMedia=()=>({matches:true})
globalThis.innerWidth=390
globalThis.innerHeight=760
const compass=guide({camping:{trip:{gathered:[]}}},()=>{})
function arrive(action,x,z,expected){
  compass.view({camera:new Float32Array(16)},action,x,z)
  assert.equal(quest['aria-label'].includes('Arrived'),expected,label.textContent)
}
compass.refresh(4)
quest.onclick()
another.onclick()
another.onclick()
assert.equal(label.textContent,'Star Lake')
arrive('travel',0,9,false)
arrive('mine',2,-9,false)
arrive('lake',10,0,true)
another.onclick()
assert.equal(label.textContent,'Lantern Mine')
arrive('lake',10,0,false)
arrive('mine',2,-9,true)
compass.refresh(8)
quest.onclick()
assert.ok(compass.active&&!another.hidden)
arrive('travel',0,2.85,false)
arrive('fish',5,-4,false)
arrive('fish',-6,-4,true)
another.onclick()
arrive('fish',-6,-4,false)
arrive('fish',5,-4,true)
another.onclick()
arrive('sit',-1,0,true)

// At full preview the arch crown clears the HUD and both posts face the camera.
const {frameActivity}=await import('../web/scene.js')
let clock=0
globalThis.performance={now:()=>clock}
globalThis.matchMedia=()=>({matches:false})
globalThis.innerWidth=1280
globalThis.innerHeight=720
const preview=guide({camping:{trip:{gathered:[]}}},()=>{})
preview.refresh(4)
quest.onclick()
another.onclick()
for(const [x,z,axis] of [[11,0,8],[2,-9.8,0]]){
  another.onclick()
  clock+=600
  const m=new Float32Array(16)
  frameActivity(m,1280,720,[0,1,8],[12,8])
  preview.view({camera:m},null,0,8)
  assert.ok(Math.abs(m[axis])>.12,'Both gate posts visible')
  const top=m[1]*x+m[5]*3.6+m[9]*z+m[13]
  assert.ok(top>0&&top<.72,'Gate crown below controls')
}
