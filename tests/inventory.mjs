import assert from 'node:assert/strict'
import {open} from '../web/inventory.js'

const village={bag:{flower:1,vegetable:0,fish:12001,meal:2},camping:{trip:null},
  fishing:{total:888},mine:{totals:[4,2,1]}}
const root={}
const report=()=>{open({root,village});return root.innerHTML}
const html=report()
assert.match(html,/Flower.*>1</)
assert.match(html,/Fish.*>12001</)
assert.match(html,/Copper.*>4</)
assert.doesNotMatch(html,/Vegetable|888|Wood/)
assert.match(html,/Unlimited/)
assert.match(html,/class="empty"/)
village.camping.trip={protein:'tofu',gathered:['wood-west','wood-east','berry']}
assert.match(report(),/Tofu.*Berry.*Wood.*>2</)
village.camping.trip=null
village.mine.totals.fill(0)
village.bag={}
assert.equal(report().match(/class="empty"/g).length,18)
village.camping.trip={protein:'sausage',gathered:['wood-west','berry','nut'],lit:true,dish:'oats'}
assert.doesNotMatch(report(),/Wood|Berry|Nut/)
assert.match(report(),/Sausage/)
village.bag.meal=Number.MAX_SAFE_INTEGER
assert.match(report(),/>9007199254740991</)

const {spawn,catalog,restore}=await import('../web/debug.js')
const stock={bag:{fish:0,meal:0,vegetable:0,flower:0},debug:{},mine:{totals:[0,0,0]},camping:{trip:null}}
for(const item of ['Flower','Fish','Vegetable','Meal','Copper','Silver','Crystal','Tofu','Sausage','Berry','Mushroom','Nut','Greens','Wood','Chair','Silver minnow','Glass sprat','Honey','Garland arch','Folklore cardigan','Bred Jordans','Snow Day','Santa’s Helper','Berry oats']){
  assert.ok(catalog.includes(item),item)
  assert.ok(spawn(stock,item,10000))
  assert.ok(spawn(stock,item,1))
}
assert.equal(stock.bag.fish,30003)
assert.equal(stock.bag.meal,20002)
assert.deepEqual(stock.mine.totals,[10001,10001,10001])
stock.debug=restore(JSON.parse(JSON.stringify(stock.debug)))
open({root,village:stock})
assert.match(root.innerHTML,/Chair.*>10001</)
assert.match(root.innerHTML,/Berry.*>10001</)
for(const n of [0,-1,1.5,Infinity,Number.MAX_SAFE_INTEGER])assert.equal(spawn(stock,'Fish',n),false)
assert.equal(spawn(stock,'unknown',1),false)
assert.deepEqual(restore({Chair:-1,unknown:4}),{})

const {supplyCamp}=await import('../web/debug.js')
stock.camping.trip={protein:'tofu',gathered:[]}
supplyCamp(stock)
assert.deepEqual(stock.camping.trip.gathered,['berry','mushroom','nut','greens','wood-west'])
assert.equal(stock.debug.Berry,10000)
assert.equal(stock.debug.Wood,10000)
supplyCamp(stock)
assert.equal(stock.debug.Berry,10000)
assert.deepEqual(restore({'Aurora dress':3,'Folklore cardigan':2,'Honey scout':1}),
  {'Folklore cardigan':5,'Gingerbread':1})
