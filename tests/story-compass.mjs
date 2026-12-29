import assert from 'node:assert/strict'
import {frameActivity} from '../web/scene.js'
import {storyCompass,storyQuests} from '../web/story-compass.js'

const side={id:'menu',feature:'cooking',label:'Try a new dish'}
const list=[side,{id:'exit',feature:'exit'}]
assert.equal(storyQuests({},0,list),list)
const data={actor:0,story:{done:[],seen:[]}}
const first=room=>storyQuests(data,room,list)[0]
assert.equal(first(0).feature,'paving')
assert.equal(first(2).feature,'decorating')
assert.equal(first(3).feature,'exit')
assert.ok(storyQuests(data,0,list).includes(side))
data.story.done.push('kevin')
assert.deepEqual([first(0).x,first(0).z],[-7,-4])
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
  draw({x:2,z:-4,label:'Pick a flower'},camera,0,0,false,w,h)
  assert.equal(needle.style.rotate,'45deg')
  draw({x:2,z:-4,label:'Pick a flower'},camera,2,-4,true,w,h)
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
globalThis.document={querySelector:()=>box}
globalThis.matchMedia=()=>({matches:true})
globalThis.innerWidth=320
globalThis.innerHeight=568
const directions=guide(village,()=>{})
directions.refresh(0)
directions.view({camera},null,0,4)
assert.equal(box.arrived,true)
assert.equal(label.textContent,'Lay a stone')
quest.onclick()
assert.ok(directions.active && !another.hidden)
another.onclick()
assert.notEqual(label.textContent,'Lay a stone')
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
console.log('Winter compass bearings, arrivals, room routes and side quests passed')
