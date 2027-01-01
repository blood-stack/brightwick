import './crop-art.mjs'
import {cropArt} from '../web/crop-art.js'
import assert from 'node:assert/strict'
import {
  GROW_MS, restore, open, scenery, plant, water, harvest, grow
} from '../web/greenhouse.js'

const bag = {flower:0}
const fresh = () => restore(undefined)

// Fresh saves expose six empty pots and never a shared mutable array.
const a = fresh(), b = fresh()
assert.deepEqual(a.pots, [null, null, null, null, null, null])
assert.equal(a.version, 1)
assert.notEqual(a.pots, b.pots)
assert.deepEqual(JSON.parse(JSON.stringify(a)), a)

// Corrupt input in every shape falls back to six empty pots.
for (const bad of [null, '{', 'false', 7, [], [null, {stage:'bloom'}], true]) {
  assert.deepEqual(restore(bad).pots, [null, null, null, null, null, null])
}

// A future feature version and damaged pot records are not trusted.
assert.deepEqual(restore({version:2, pots:[{stage:'ready', color:0xe2b45c}]}).pots,
  [null, null, null, null, null, null])
const damaged = restore({pots:[
  {stage:'grow', remaining:-4, color:0xffffff},
  {stage:'grow', remaining:Number.NaN, color:-1},
  {stage:'ready', remaining:900, color:0x1000000},
  {stage:'grow', remaining:2500, color:0x123456},
  {stage:'dry', remaining:800, color:0xe2b45c},
  {stage:'ready', color:0x9fc4a8},
]})
assert.equal(damaged.pots[0].stage, 'grow', 'a broken timer cannot skip growth')
assert.equal(damaged.pots[0].remaining, GROW_MS, 'negative progress restarts the timer')
assert.equal(damaged.pots[1].remaining, GROW_MS)
assert.ok(damaged.pots[1].color >= 0 && damaged.pots[1].color <= 0xffffff)
assert.deepEqual(damaged.pots[2], {stage:'ready', remaining:0, color:0xe6b45f})
assert.deepEqual(damaged.pots[3], {stage:'grow', remaining:2500, color:0x123456})
assert.deepEqual(damaged.pots[4], {stage:'dry', remaining:0, color:0xe2b45c})
assert.equal(damaged.pots[5].remaining, 0)
// Extra records never create a seventh pot or reach the world.
assert.equal(restore({pots:[null, null, null, null, null, null, {stage:'ready'}]}).pots.length, 6)
assert.equal(restore({pots:[null, null, null, null, null, null, {stage:'ready'}]}).pots[6], undefined)

// Six pot centres, row-major from the back shelf, and free starter seeds.
assert.equal(plant(a, 0), true)
assert.deepEqual(a.pots[0].stage, 'dry')
assert.equal(plant(a, 0), false, 'one seed per pot')
assert.equal(water(a, 0), true)
assert.equal(water(a, 0), false, 'water once')
assert.equal(a.pots[0].stage, 'grow')
assert.equal(a.pots[0].remaining, GROW_MS)

// A dry or still-growing pot cannot be harvested.
const dry = fresh()
plant(dry, 2)
assert.equal(harvest(dry, 2, bag), false)
assert.equal(bag.flower, 0, 'no dry harvest')
water(dry, 2)
assert.equal(harvest(dry, 2, bag), false, 'no harvest while growing')
grow(dry, GROW_MS - 1)
assert.equal(dry.pots[2].stage, 'grow')
assert.equal(harvest(dry, 2, bag), false)

// The last tick opens the bloom; growth reports it once and never pays out.
assert.equal(dry.pots[2].stage, 'grow')
assert.deepEqual(grow(dry, 1), [2])
assert.equal(dry.pots[2].stage, 'ready')
assert.equal(dry.pots[2].remaining, 0)
assert.deepEqual(grow(dry, GROW_MS), [], 'a completed pot stays complete')
assert.equal(bag.flower, 0, 'growth alone adds nothing')

// Harvest pays exactly one flower, empties the pot and lets it replay.
assert.equal(harvest(dry, 2, bag), true)
assert.equal(bag.flower, 1)
assert.equal(harvest(dry, 2, bag), false, 'no double reward')
assert.equal(bag.flower, 1)
assert.equal(dry.pots[2], null)
assert.equal(plant(dry, 2), true)
water(dry, 2)
grow(dry, GROW_MS)
harvest(dry, 2, bag)
assert.equal(bag.flower, 2, 'replanting and harvesting again pays once more')
assert.equal(plant(dry, 6), false)
assert.equal(plant(dry, -1), false)

// Reload during growth restores the remaining time and still needs water.
const mid = fresh()
plant(mid, 5)
water(mid, 5)
grow(mid, GROW_MS / 4)
const saved = JSON.parse(JSON.stringify(mid))
const reloaded = restore(saved)
assert.equal(reloaded.pots[5].stage, 'grow', 'reload keeps an unfinished plant growing')
assert.equal(reloaded.pots[5].remaining, GROW_MS - GROW_MS / 4)
assert.equal(reloaded.pots[5].color, mid.pots[5].color)
assert.equal(harvest(reloaded, 5, bag), false, 'reload cannot harvest early')
assert.deepEqual(grow(reloaded, GROW_MS - GROW_MS / 4 - 1), [])
assert.deepEqual(grow(reloaded, 1), [5])
assert.equal(reloaded.pots[5].stage, 'ready')
assert.equal(bag.flower, 2, 'completing after reload pays nothing by itself')

// Scenery lists plants for occupied pots only at the shared pot centres.
assert.deepEqual(scenery(fresh()), [])
const yard = fresh()
plant(yard, 0)
water(yard, 0)
grow(yard, GROW_MS / 2)
plant(yard, 2)
water(yard, 2)
grow(yard, GROW_MS)
plant(yard, 3)
plant(yard, 4)
water(yard, 4)
grow(yard, GROW_MS)
const scene = scenery(yard)
assert.equal(scene.length, 4)
assert.deepEqual(scene.map(p => [p.kind, p.x, p.z]), [
  ['bloom', -2, -2], ['bloom', 2, -2], ['sprout', -2, 0], ['bloom', 0, 0]
])
for (const prop of scene) {
  assert.equal(Number.isInteger(prop.turn) && prop.turn >= 0 && prop.turn <= 3, true)
  assert.equal(Number.isInteger(prop.color) && prop.color >= 0 && prop.color <= 0xffffff, true)
  assert.ok(['sprout', 'bloom'].includes(prop.kind))
}
assert.equal(scene[1].color, yard.pots[2].color, 'blooms keep their planted colour')
assert.equal(scenery(restore({pots:[{stage:'dry'}]}))[0].kind, 'sprout')
assert.deepEqual(scenery(restore({pots:[11, 12, 13, 14, 15, 16]})), [])

// The module exports a live controller and its pure actors stay deterministic.
assert.equal(typeof open, 'function')
assert.equal(typeof grow, 'function')

// Exercise the live controller against a tiny DOM so input, timers and saves
// are verified without a browser. The real host supplies the cream panel.
class StubNode {
  constructor(tag, doc) {
    this.tagName = tag.toUpperCase()
    this.ownerDocument = doc
    this.children = []
    this.dataset = {}
    this.style = {setProperty(){}}
    this.attributes = {}
    this.listeners = {}
    this.parent = null
    this._text = ''
  }
  append(...kids) {
    for (const kid of kids) {
      const node = typeof kid === 'string' ? this.ownerDocument.createTextNode(kid) : kid
      node.parent = this
      this.children.push(node)
    }
  }
  replaceChildren(...kids) { this.children = []; this.append(...kids) }
  contains(node) { return node === this || this.children.some(kid => kid.contains?.(node)) }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter(kid => kid !== this)
    this.parent = null
  }
  setAttribute(name, value) { this.attributes[name] = String(value) }
  getAttribute(name) { return this.attributes[name] }
  addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn) }
  focus() { this.ownerDocument.activeElement = this }
  set textContent(value) { this._text = String(value); this.children = [] }
  get textContent() { return this._text || this.children.map(kid => kid.textContent ?? '').join('') }
  set innerHTML(value) { this.innerHTMLValue = value; this.children = [] }
  get innerHTML() { return this.innerHTMLValue ?? '' }
  fire(type) { for (const fn of this.listeners[type] ?? []) fn({preventDefault(){}}) }
}

function walk(node, tag, found = []) {
  if (node.tagName === tag.toUpperCase()) found.push(node)
  for (const kid of node.children) if (kid.tagName) walk(kid, tag, found)
  return found
}

function harness(seed = fresh(), actor = 0, options = {}) {
  const doc = {
    activeElement: null,
    hidden: false,
    createElement: tag => new StubNode(tag, doc),
    createTextNode: text => ({textContent: String(text)}),
  }
  const root = new StubNode('div', doc)
  const bag = {flower: 0}
  const ctx = {...options, root, state: seed, bag, actor, saves: 0, save() { this.saves++ }}
  const ctl = open(ctx)
  return {doc, root, bag, ctx, ctl, buttons: walk(root, 'button').filter(b => b.dataset.pot != null), seeds: walk(root,'button').filter(b => b.dataset.seed)}
}

// Every walker can open the shelf with their own line.
for (const [actor, name] of ['Kevin', 'Helen', 'Filippe', 'Harry'].entries()) {
  const h = harness(fresh(), actor)
  assert.equal(h.buttons.length, 6)
  assert.match(h.root.textContent, new RegExp(name))
}
assert.equal(typeof harness(fresh()).ctl.key, 'function')
assert.equal(typeof harness(fresh()).ctl.point, 'function')
assert.equal(typeof harness(fresh()).ctl.frame, 'function')
assert.equal(typeof harness(fresh()).ctl.dispose, 'function')

// Empty-pot greeting, tap planting, hover selection and bag labels.
const cues = []
const live = harness(fresh(),0,{cue:name=>cues.push(name)})
assert.equal(live.buttons[0].dataset.stage, 'empty')
assert.equal(live.buttons[0].getAttribute('aria-label'), 'Back left pot, empty pot. Plant seed')
assert.equal(live.buttons[1].dataset.stage, 'empty')
assert.equal(live.ctl.point(-2, -2, false), true, 'hover over a pot')
assert.equal(live.ctl.point(-2, -2, true), true, 'tap plants a free seed')
assert.equal(live.buttons[0].dataset.stage, 'dry', 'tap commits a seed')
assert.equal(live.ctx.saves, 1)
assert.equal(live.ctl.point(9, 9, true), false, 'the courtyard is not a pot')
assert.equal(live.ctl.point(-2, -2, true), true)
assert.equal(live.buttons[0].dataset.stage, 'grow', 'a second tap waters the seed')
assert.equal(live.ctx.saves, 2)

// Growing pots are disabled, count down, complete once and persist.
assert.equal(live.buttons[0].disabled, true)
live.ctl.frame(100)
for (let i = 0; i < 33; i++) live.ctl.frame(350 + i * 250)
assert.equal(live.buttons[0].dataset.stage, 'ready')
assert.equal(live.buttons[0].disabled, false)
assert.ok(live.ctx.saves > 2, 'progress and completion are saved')
assert.match(live.buttons[0].getAttribute('aria-label'), /in bloom/i)

// Harvest pays one flower, saves, and a double tap cannot pay twice.
const beforeHarvest = live.ctx.saves
assert.equal(live.ctl.point(-2, -2, true), true)
assert.deepEqual(cues,['soft_thud','water_pour','glass_tap','pop_in'])
assert.equal(live.bag.flower, 1)
assert.equal(live.buttons[0].dataset.stage, 'empty')
assert.equal(live.ctx.saves, beforeHarvest + 1, 'harvest saves once')
assert.equal(live.ctl.point(-2, -2, true), true)
assert.equal(live.bag.flower, 1, 'no double harvest from the controller')
assert.equal(live.buttons[0].dataset.stage, 'dry', 'the second tap replants instead')

// Keyboard arrows move focus across the two shelves and Enter is left native.
const keyed = harness()
const enter = keyed.ctl.key({key: 'Enter'})
assert.equal(enter, false, 'Enter stays with the real button')
keyed.buttons[0].focus()
assert.equal(keyed.ctl.key({key: 'ArrowRight'}), true)
assert.equal(keyed.doc.activeElement, keyed.buttons[1])
assert.equal(keyed.ctl.key({key: 'ArrowDown'}), true)
assert.equal(keyed.doc.activeElement, keyed.buttons[4])
assert.equal(keyed.ctl.key({key: 'ArrowLeft'}), true)
assert.equal(keyed.doc.activeElement, keyed.buttons[3])
assert.equal(keyed.ctl.key({key: 'ArrowUp'}), true)
assert.equal(keyed.doc.activeElement, keyed.buttons[0])
assert.equal(keyed.ctl.key({key: 'ArrowUp'}), true, 'a handled edge key does not walk the player')
assert.equal(keyed.doc.activeElement, keyed.buttons[0])
assert.equal(keyed.ctl.key({key: 'KeyP'}), false, 'shared shortcuts pass through')

// Hidden tabs pause growth; resuming has no catch-up jump.
const paused = harness()
paused.ctl.point(-2, -2, true)
paused.ctl.point(-2, -2, true)
paused.ctl.frame(1000)
paused.doc.hidden = true
paused.ctl.frame(2000)
assert.equal(paused.buttons[0].dataset.stage, 'grow')
paused.doc.hidden = false
paused.ctl.frame(3000)
assert.equal(paused.buttons[0].dataset.stage, 'grow', 'no background catch-up')
paused.ctl.frame(13000)
assert.equal(paused.buttons[0].dataset.stage, 'grow', 'one stalled frame cannot finish growth')
for (let i = 0; i < 35; i++) paused.ctl.frame(13100 + i * 250)
assert.equal(paused.buttons[0].dataset.stage, 'ready')

// Disposing mid-growth keeps the remaining time in the save.
const closing = harness()
closing.ctl.point(-2, -2, true)
closing.ctl.point(-2, -2, true)
closing.ctl.frame(100)
closing.ctl.frame(1100)
const savedBefore = closing.ctx.saves
closing.ctl.dispose()
assert.equal(closing.ctx.saves, savedBefore + 1, 'dispose persists the remaining growth')
assert.equal(closing.root.children.length, 0, 'the shelf leaves the host root')
assert.equal(closing.ctl.point(-2, -2, true), false, 'disposed controllers are inert')

const patch = fresh(), produce = {flower:0,vegetable:0}
assert.equal(plant(patch,0,'aurora'),false)
assert.equal(plant(patch,0,'unknown'),false)
for(const [i,seed] of ['frostbell','rose','turnip'].entries()){
  assert.ok(plant(patch,i,seed))
  assert.ok(water(patch,i))
}
const {advance} = await import('../web/greenhouse.js')
assert.equal(advance(patch,7999),false)
const winter = restore(JSON.parse(JSON.stringify(patch)))
assert.equal(advance(winter,1),true)
assert.equal(advance(winter,1),false)
assert.deepEqual(scenery(winter).map(p=>p.kind),['bloom','bloom','vegetable'])
assert.ok(harvest(winter,2,produce))
assert.equal(harvest(winter,2,produce),false)
assert.ok(harvest(winter,0,produce))
assert.equal(plant(winter,0,'aurora'),false)
assert.ok(harvest(winter,1,produce))
assert.deepEqual(produce,{flower:2,vegetable:1})
const unlocked = harness(restore(winter))
assert.equal(unlocked.seeds.length,8)
unlocked.seeds[3].fire('click')
unlocked.buttons[0].fire('click')
assert.equal(unlocked.ctx.state.pots[0].seed,'aurora')
unlocked.buttons[0].fire('click')
for(let i=0;i<=32;i++) unlocked.ctl.frame(i*250)
unlocked.buttons[0].fire('click')
assert.match(harness(restore(unlocked.ctx.state)).root.textContent,/bouquet complete/i)
unlocked.ctl.dispose()
unlocked.buttons[0].fire('click')
assert.equal(unlocked.ctx.state.pots[0],null)
assert.equal(restore({pots:[{stage:'ready',seed:'invalid'}]}).pots[0],null)
const one = harness(restore({pots:[{stage:'ready',seed:'turnip'},{stage:'ready',seed:'rose'},{stage:'grow',remaining:1000}]}))
one.buttons[0].fire('click')
one.buttons[1].fire('click')
assert.match(one.root.textContent,/1 flower · 1 produce/)
assert.match(one.buttons[2].getAttribute('aria-label'),/1 second left/)

for (const [actor,seed] of ['strawberry','pineapple','tomato','melon'].entries()) {
  const h = harness(fresh(),actor)
  const packet = h.seeds.find(button => button.dataset.seed === seed)
  assert.equal(packet.disabled,false)
  assert.match(packet.innerHTML,/<svg/)
  packet.fire('click')
  h.buttons[0].fire('click')
  assert.equal(h.ctx.state.pots[0].seed,seed)
  h.buttons[0].fire('click')
  assert.ok(h.buttons[0].innerHTML.startsWith(cropArt(seed,'grow','pot-0')))
  grow(h.ctx.state,GROW_MS-1)
  const saved = restore(JSON.parse(JSON.stringify(h.ctx.state)))
  assert.deepEqual(saved,h.ctx.state)
  assert.deepEqual(scenery(saved,true),[])
  assert.equal(scenery(saved)[0].kind,'sprout')
  assert.deepEqual(grow(saved,1),[0])
  assert.deepEqual(scenery(saved,true),[])
  assert.equal(scenery(saved)[0].kind,'vegetable')
  const ripe = harness(restore(saved),actor)
  assert.match(ripe.buttons[0].title,/ripe/)
  assert.ok(ripe.buttons[0].innerHTML.startsWith(cropArt(seed,'ready','pot-0')))
  ripe.buttons[0].fire('click')
  assert.deepEqual(ripe.bag,{flower:0,vegetable:1})
  assert.deepEqual(ripe.ctx.state.picked,[])
  assert.doesNotMatch(ripe.buttons[0].innerHTML,/<svg/)

  const mixed = restore({picked:['frostbell','rose','aurora'],
    pots:[seed,'turnip','rose','aurora'].map(seed => ({seed,stage:'ready'}))})
  const stock = {}
  for (const button of harness(mixed).buttons) assert.doesNotMatch(button.title,/Harvest 2/)
  harvest(mixed,1,stock)
  harvest(mixed,0,stock)
  harvest(mixed,3,stock)
  assert.deepEqual(stock,{vegetable:2,flower:1})
}

const bonus = restore(unlocked.ctx.state)
for (const [i,seed] of ['rose','turnip','frostbell'].entries()) {
  plant(bonus,i+3,seed)
  water(bonus,i+3)
}
assert.deepEqual(scenery(bonus).map(p=>p.color),[0xec5573,0xff942e,0x66bcec])
grow(bonus,GROW_MS)
const plain = harness(restore(bonus))
plain.buttons[3].fire('click')
plain.buttons[4].fire('click')
assert.equal(plain.bag.vegetable,1)
const double = harness(restore(bonus))
assert.match(double.root.textContent,/Pick the middle turnip first/)
assert.match(double.buttons[4].getAttribute('aria-label'),/Harvest 2/)
double.buttons[4].fire('click')
assert.equal(double.bag.vegetable,2)
double.buttons[4].fire('click')
assert.equal(double.bag.vegetable,2)

// Aurora pairs across an edge, never a diagonal or the break between rows.
function paired(a,b,seed='rose',stage='ready') {
  const pots = Array(6).fill(null)
  pots[a] = {seed:'aurora',stage:'ready'}
  pots[b] = {seed,stage}
  return restore({version:1,picked:['frostbell','rose'],pots})
}
for (let actor=0;actor<4;actor++) {
  const h = harness(paired(1,4,actor%2 ? 'frostbell' : 'rose'),actor)
  for (const i of [1,4]) assert.match(h.buttons[i].title,/Harvest 2 flowers/)
  assert.ok(h.ctl.point(0,actor%2 ? 0 : -2,true))
  assert.equal(h.bag.flower,2)
  const left = actor%2 ? 1 : 4
  assert.doesNotMatch(h.buttons[left].title,/Harvest 2/)
  h.buttons[left].fire('click')
  assert.equal(h.bag.flower,3)
}
for(const state of [paired(0,4),paired(2,3),paired(0,1,'aurora'),paired(0,1,'turnip'),paired(0,1,'rose','grow')]) {
  const bag = {}
  harvest(state,state.pots[0] ? 0 : 2,bag)
  assert.equal(bag.flower,1)
}
const row = paired(0,1)
row.pots[3] = {stage:'ready',seed:'frostbell'}
const stock = {flower:9998}
assert.ok(harvest(restore(row),0,stock))
assert.equal(stock.flower,10000)
assert.equal(restore({pots:row.pots}).pots[0],null)

const cue = harness(paired(0,1),0,{model:(_,id)=>id,reducedMotion:true})
const frame = {camera:new Float32Array(16)}
for (const [width,height] of [[320,568],[568,320],[1280,800]]) {
  cue.ctl.view(frame,width,height)
  assert.equal(frame.parts.length,1)
  assert.equal(frame.parts[0].mesh,2)
  const [x,y,z] = frame.parts[0].matrix.slice(12)
  assert.equal(x,-1)
  assert.ok(y < .04 && z === -2)
}
frame.viewport={width:640,height:800}
cue.ctl.view(frame,1280,800)
const m=frame.camera
assert.ok(Math.abs(m[0]*640-Math.hypot(m[5],m[9])*800)<.01,'Tend flowers uses the cropped canvas aspect')
delete frame.viewport
cue.buttons[1].fire('click')
cue.ctl.view(frame,1280,800)
assert.ok(frame.parts[0].matrix[12] < -2)
assert.equal(cue.buttons[0].dataset.paired,'false')
console.log('Greenhouse growth, replay, winter bouquet, produce and Aurora pairs passed')
