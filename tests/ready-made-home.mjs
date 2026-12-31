import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {progress} from '../web/village-state.js'
import {modules} from '../web/village.js'
import {layouts,layoutFor,homeStorage,homeZoom} from '../web/ready-made-home.js'
import {canPlace,visit} from '../web/market.js'
import {recommend} from '../web/quests.js'
import {storyQuests} from '../web/story-compass.js'

const {story,achievements}=modules
for(let actor=0;actor<4;actor++){
  let snapshot=null
  const storage=homeStorage({getItem:()=>snapshot,setItem:(_,s)=>{snapshot=s}})
  const data=progress(storage,modules)
  data.actor=actor
  achievements.update(data)
  assert.equal(achievements.mask(data),63<<9)
  assert.deepEqual(story.update(data).done,[])
  assert.ok(story.mark(data,'intro'))
  for(const room of [0,1,2,3])
    assert.ok(recommend(data,room).every(q=>!['market','decorating','paving'].includes(q.feature)))
  const [visit]=storyQuests(data,0,[],0)
  assert.equal(visit.feature,'kevin')
  assert.ok(story.atTree(0,visit.x,visit.z))
  assert.ok(!story.talkToKevin(data,2,0,8))
  assert.ok(!story.talkToKevin(data,0,0,7.49))
  assert.ok(story.talkToKevin(data,0,0,7.5))
  assert.ok(!story.talkToKevin(data,0,0,8))
  assert.equal(story.next(data).speaker,0)
  assert.ok(story.mark(data,'kevin'))
  data.greenhouse.picked.push('rose')
  data.fishing.total++
  data.cooking.meals++
  assert.deepEqual(story.update(data).done,['kevin','helen','filippe','harry'])
  assert.ok(story.mark(data,'party'))
  assert.ok(data.save())
  assert.deepEqual(progress(storage,modules).story,data.story)
}

assert.equal(visit([],-10,12),undefined)
for(const key of ['decorating','paving','market']) assert.equal(modules[key].open,undefined)

const welcome=progress({getItem:()=>null},modules)
assert.ok(story.talkToKevin(welcome,0,0,8))
assert.equal(story.next(welcome).speaker,0)
assert.ok(story.mark(welcome,'kevin'))
assert.equal(story.next(welcome).id,'intro')

const legacy={
  decorating:{theme:'pine',pieces:[{x:1,z:1,kind:'chair',custom:true}]},
  paving:{tiles:[{x:0,z:10,color:123,turn:0}]},
  market:{version:1,pieces:[],boxed:[{kind:'fir',x:3,z:4}]}
}
for(const layout of [undefined,4,5]){
  let snapshot=JSON.stringify({version:1,layout,...legacy,story:{done:['kevin']},achievements:{earned:['bite']}})
  const data=progress(homeStorage({getItem:()=>snapshot,setItem:(_,s)=>{snapshot=s}}),modules)
  achievements.update(data)
  assert.ok(story.update(data).done.includes('kevin'))
  assert.ok(data.achievements.earned.includes('bite'))
  assert.ok(data.save())
  data.bag.fish++
  assert.ok(data.save())
  for(const [key,value] of Object.entries(legacy))
    assert.equal(JSON.stringify(JSON.parse(snapshot)[key]),JSON.stringify(value))
}

let corrupt='{'
const recovered=progress(homeStorage({getItem:()=>corrupt,setItem:(_,s)=>{corrupt=s}}),modules)
assert.ok(recovered.save())
assert.equal(JSON.parse(corrupt).version,1)

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
assert.equal(layouts.length,3)
for(const query of ['', '?decor=4','?decor=02','?decor=2x']) assert.equal(layoutFor(query),0)
for(const [i,{living,wall,paths,yard}] of layouts.entries()){
  assert.equal(layoutFor('?a=1&decor='+(i+1)),i)
  assert.equal(wall,i)
  assert.equal(new Set(living.map(p=>p.kind)).size,4)
  assert.ok(paths.length>=8 && paths.length<=160 && yard.length && yard.length<=24)
  for(const [room,rows] of [[0,[...yard,...paths]],[2,living]]){
    assert.equal(new Set(rows.map(p=>[p.x,p.z].join())).size,rows.length)
    for(const p of rows) assert.ok(game.allowed(room,p.x,p.z),JSON.stringify(p))
    game.arrange(room,rows,[0,0,0,0],0,room?wall:0)
    if(room===2){
      const m=game.frame([0,0,0,0,1,homeZoom(1.27/1.2),5],0,1).camera
      assert.ok(m[0]*5<1,"both door mats fit the default square view")
      assert.ok(m[5]*3.5-m[9]*3.9+m[13]<1,"rear shelves fit")
    }
    // Probe the central aisle, kitchen approach and all three hall doors.
    const route=room?[[0,3.4],[-4.4,2.8],[4.4,2.8],[0,0],[0,-2],[.88,-3],[-3,-1.8]]
      :[[0,-4.1],[0,3],[0,7.8],[3,3]]
    for(const [x,z] of route)
      assert.ok(game.resume({room,x,z,yaw:0}),JSON.stringify({i,room,x,z}))
  }
  yard.forEach((p,j)=>assert.ok(canPlace(p,yard.slice(0,j)),JSON.stringify(p)))
}
