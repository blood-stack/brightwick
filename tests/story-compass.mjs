import assert from 'node:assert/strict'
import {frameActivity} from '../web/scene.js'
import {storyCompass,storyQuests} from '../web/story-compass.js'

const side={id:'menu',feature:'cooking',label:'Try a new dish'}
const list=[side,{id:'exit',feature:'exit'}]
assert.equal(storyQuests({},0,list),list)
const data={actor:0,story:{done:[],seen:[]}}
const first=room=>storyQuests(data,room,list)[0]
assert.equal(first(0).feature,'kevin')
assert.equal(first(2).feature,'exit')
assert.equal(first(3).feature,'exit')
assert.ok(storyQuests(data,0,list).includes(side))
data.story.done.push('kevin')
assert.deepEqual([first(0).x,first(0).z],[-13.7,9.95])
assert.equal(first(1).feature,'greenhouse')
data.story.done.push('helen')
assert.equal(first(0).feature,'fishing')
data.story.done.push('filippe')
assert.equal(first(2).feature,'cooking')
assert.equal(first(0).feature,'cooking')
data.story.done.push('harry')
assert.deepEqual([first(0).feature,first(0).x,first(0).z],["party",0,7.4])
assert.equal(first(2).feature,"exit")
data.story.seen.push("party")
assert.equal(storyQuests(data,0,list),list)

const needle={style:{}}
const svg={setAttribute(){},querySelector:()=>needle,dataset:{}}
const quest={querySelector:()=>svg,setAttribute(k,v){this[k]=v}}
const draw=storyCompass(quest,data)
const camera=new Float32Array(16)
for(const [w,h] of [[320,568],[900,400]]) {
  for(const [yaw,angle] of [[0,90],[Math.PI/2,180],[-Math.PI/2,0],[Math.PI,-90]]) {
    frameActivity(camera,w,h,[2,0,4],[8,8],{yaw})
    draw({x:4,z:2,label:'Catch a fish'},camera,2,2,false,w,h)
    assert.equal(needle.style.rotate,angle+'deg')
    assert.match(quest['aria-label'],/Catch a fish.*Show me/)
  }
  frameActivity(camera,w,h,[0,0,0],[8,8],{tilt:Math.PI/6})
  draw({x:2,z:-4,label:'Plant Frostbell'},camera,0,0,false,w,h)
  assert.equal(needle.style.rotate,'45deg')
  draw({x:2,z:-4,label:'Plant Frostbell'},camera,2,-4,true,w,h)
  assert.match(quest['aria-label'],/Arrived/)
}
assert.equal(svg.dataset.done,'4')

// Exercise the real guide with the existing single-button preview and cycle controls.
const {guide}=await import('../web/guide.js')
const {progress}=await import('../web/village-state.js')
const modules={story:await import('../web/snow-ball.js')}
for(const id of ['greenhouse','cooking','fishing','decorating','paving','characters','boutique','achievements'])
  modules[id]=await import('../web/'+id+'.js')
const village=progress({getItem:()=>null},modules)
const label={},tip={},another={}
quest.querySelector=s=>s==='svg'?svg:label
quest.removeAttribute=key=>delete quest[key]
const box={
  querySelector:s=>({'#quest':quest,'#another':another,'#quest-tip':tip})[s],
  classList:{remove(){},toggle(name,value){box[name]=value}}
}
box.dataset={}
globalThis.document={querySelector:()=>box}
globalThis.matchMedia=()=>({matches:true})
globalThis.innerWidth=320
globalThis.innerHeight=568
const directions=guide(village,()=>{})
directions.refresh(0)
directions.view({camera},'kevin',0,7.8)
assert.equal(box.arrived,true)
assert.equal(label.textContent,'Visit the tree')
quest.onclick()
assert.ok(directions.active && !another.hidden)
another.onclick()
assert.notEqual(label.textContent,'Visit the tree')
const before=camera.slice()
directions.view({camera},null,0,4)
assert.deepEqual(camera,before)
quest.onclick()
assert.equal(directions.active,false)
village.story=data.story
village.story.seen=[]
directions.refresh(0,true)
directions.view({camera},null,0,7.4)
assert.equal(box.arrived,true)
assert.equal(label.textContent,'Snow Ball')

function walk(room,action,x,z,cue,title) {
  directions.refresh(room)
  directions.view({camera},action,x,z)
  assert.equal(box.dataset.cue,cue,title)
  assert.equal(label.textContent,title)
}
village.story=modules.story.restore()
walk(0,'kevin',0,7.8,'action','Visit the tree')
quest.onclick()
assert.equal(box.dataset.cue,'')
quest.onclick()
walk(2,'cooking',0,1,'leave','Go outside')
village.story.done.push('kevin')
walk(2,'cooking',-3,-2,'action','Cook a meal')
walk(2,'exit',0,3,'','Cook a meal')
walk(0,'enter-house',0,-5,'','Plant Frostbell')
walk(0,'enter-greenhouse',-13.7,9.95,'action','Plant Frostbell')
walk(1,'greenhouse',0,1,'action','Plant Frostbell')
village.greenhouse.pots[0]={seed:'frostbell',stage:'dry'}
walk(1,'greenhouse',0,1,'action','Water a seed')
village.greenhouse.pots[0].stage='grow'
walk(1,'greenhouse',0,1,'action','Watch it grow')
village.greenhouse.pots[0].stage='ready'
walk(1,'greenhouse',0,1,'action','Pick a bloom')
village.greenhouse.pots[0]=null
village.story.done.push('helen')
walk(1,'greenhouse',0,1,'leave','Go outside')
walk(0,'fishing',3,3,'action','Catch a fish')
village.story.done.push('filippe')
walk(0,'fishing',3,3,'','Cook a meal')
walk(0,'enter-house',0,-5,'action','Cook a meal')
walk(2,'cooking',-3,-2,'action','Cook a meal')
village.story.done.push('harry')
walk(2,'cooking',-3,-2,'leave','Go outside')
walk(0,null,0,7.4,'story','Snow Ball')
walk(0,'party',0,7.4,'action','Snow Ball')
village.story.seen.push('party')
walk(0,'party',0,7.4,'','Plant Frostbell')
walk(0,'enter-greenhouse',-13.7,9.95,'action','Plant Frostbell')
village.bag.flower=1
walk(0,'fishing',3,3,'','Cook with frost petal')
walk(0,'enter-house',0,-5,'action','Cook with frost petal')
walk(2,'cooking',-3,-2,'action','Cook with frost petal')
console.log('Winter compass direction, arrivals, walking controls and side quests passed')

const flowers=progress({getItem:()=>null},modules)
flowers.story.done.push('kevin')
const step=()=>storyQuests(flowers,1,[])[0]
flowers.greenhouse.pots[0]={seed:'turnip',stage:'ready'}
assert.equal(step().label,'Plant Frostbell')
flowers.greenhouse.pots[1]={seed:'rose',stage:'dry'}
assert.equal(step().label,'Water a seed')
flowers.greenhouse.pots[1].stage='ready'
assert.equal(step().label,'Pick a bloom')
flowers.greenhouse.pots.fill({seed:'turnip',stage:'ready'})
assert.equal(step().label,'Pick a turnip')
flowers.story.done.push('helen','filippe','harry')
flowers.story.seen.push('party')
assert.equal(storyQuests(flowers,0,[])[0].label,'Dance again')
console.log('Flowers take priority over vegetables and the compass stays useful after the finale')

const visitor=progress({getItem:()=>null},modules)
const selected=guide(visitor,()=>{})
selected.refresh(0)
quest.onclick()
for(let n=0;n<5 && box.dataset.feature!=='cooking';n++) another.onclick()
assert.equal(box.dataset.feature,'cooking')
selected.refresh(2,true)
assert.equal(box.dataset.feature,'cooking','a chosen kitchen quest survives the front door')
selected.view({camera},'cooking',-3,-2)
assert.equal(box.dataset.cue,'action')

const {recommend}=await import('../web/quests.js')
const {parent,route}=await import('../web/adventures.js')
selected.refresh(15,true)
assert.equal(label.textContent,'Try a new coat','the compass works in town')
for(const room of [7,10,11,12,13,14]){
  const options=recommend(visitor,room)
  const back=options.find(q=>q.feature==='travel')
  assert.equal(route(room,back.x,back.z)?.room,parent(room))
  selected.refresh(room,true)
  if(room===13){
    assert.equal(box.dataset.feature,'library')
    selected.view({camera},'library',0,0)
    assert.ok(box.arrived)
    quest.onclick()
    another.onclick()
    quest.onclick()
  }
  assert.equal(label.textContent,back.label)
  selected.view({camera},'travel',back.x,back.z)
  assert.ok(box.arrived)
  if(room===12){
    selected.view({camera},'travel',0,-3)
    assert.equal(box.arrived,false,'observatory stairs do not lead to the hall')
  }
}
