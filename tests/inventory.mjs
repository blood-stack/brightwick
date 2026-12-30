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
