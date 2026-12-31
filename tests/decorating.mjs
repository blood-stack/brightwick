import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {activityAt} from '../web/village-state.js'
import assert from 'node:assert/strict'
import {restore, open, scenery} from '../web/decorating.js'

// A tiny DOM good enough for the editor's open-time rendering. The module
// must use ctx.root.ownerDocument rather than global DOM at load time.
function documentStub() {
  const doc = {
    createElement(tag) {
      return nodeStub(tag, doc)
    },
    createElementNS(_, tag) {
      return nodeStub(tag, doc)
    }
  }
  return doc
}
function nodeStub(tag, doc) {
  const classes = new Set()
  let text = ''
  const node = {
    tag, children: [], dataset: {}, style: {}, attributes: {}, listeners: {},
    innerHTML: '', hidden: false, disabled: false, value: '', type: '',
    appendChild(child) { this.children.push(child); return child },
    addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn) },
    removeEventListener(type, fn) {
      const list = this.listeners[type]
      if (list) this.listeners[type] = list.filter(item => item !== fn)
    },
    setAttribute(name, value) { this.attributes[name] = String(value) },
    getAttribute(name) { return this.attributes[name] ?? null },
    removeAttribute(name) { delete this.attributes[name] },
    focus() { this.focused = true },
    contains() { return false },
    getBoundingClientRect() { return {width: 0, height: 0, left: 0, top: 0} },
    classList: {
      add(...names) { names.forEach(name => classes.add(name)) },
      remove(...names) { names.forEach(name => classes.delete(name)) },
      toggle(name, force) {
        const on = force === undefined ? !classes.has(name) : Boolean(force)
        if (on) classes.add(name)
        else classes.delete(name)
        return on
      },
      contains(name) { return classes.has(name) }
    }
  }
  Object.defineProperty(node, 'textContent', {
    get() { return text },
    set(value) {
      text = String(value)
      if (value === '') node.children.length = 0
    }
  })
  Object.defineProperty(node, 'ownerDocument', {value: doc})
  return node
}
function walk(node, result = []) {
  for (const child of node.children) {
    result.push(child)
    walk(child, result)
  }
  return result
}
const byClass = (root, name) => walk(root).filter(node => node.classList.contains(name))
const textOf = root => walk(root).map(node => node.textContent).join(' ')

function context(state, options = {}) {
  const {ctx, stats} = {ctx: {}, stats: {saves: 0, previews: [], closes: 0}}
  Object.assign(ctx, {
    root: nodeStub('div', documentStub()),
    state,
    actor: options.actor ?? 0,
    bag: {flower: 0, vegetable: 0, fish: 0, meal: 0},
    position: options.position ?? {x: 0, z: 3},
    allowed: options.allowed ?? (() => true),
    preview(prop) { stats.previews.push(prop) },
    save() { stats.saves++; return true },
    close() { stats.closes++ },
    choose() {}
  })
  return {ctx, stats}
}
function fresh(options) {
  const {ctx, stats} = context(restore(null), options)
  const controller = open(ctx)
  return {ctx, stats, controller}
}
function click(node) {
  for (const fn of node.listeners.click ?? []) fn({currentTarget: node})
}
function key(controller, code, extra = {}) {
  return controller.key({code, key: code, preventDefault() {}, ...extra})
}

// The specification's own floor: 9 by 7 cells, minus the aisle, entrance,
// kitchen and the player's cell.
const kitchen = (x, z) => Math.hypot(x + 3, z + 3) <= 2
const engine = await owner(readFileSync('web/brightwick.wasm'))
const playable = []
for (let z = -3; z <= 3; z++) {
  for (let x = -4; x <= 4; x++) {
    const allowed = engine.allowed(2, x, z) && x !== 0 && z < 2 && !kitchen(x, z)
    const raw = {pieces: [{kind: 'chair', x, z, turn: 2}]}
    assert.deepEqual(restore(raw).pieces, allowed ? raw.pieces : [], `restore ${x},${z}`)
    assert.equal(scenery(raw).length, Number(allowed), `scenery ${x},${z}`)
    if (allowed) playable.push({x, z})
  }
}

// 1. Fresh and damaged saves.
const blank = restore(null)
assert.equal(blank.version, 1)
assert.deepEqual(blank.pieces, [])
assert.deepEqual(scenery(blank), [])

const damaged = restore({
  pieces: [
    null,
    'chair',
    {kind: '<img src=x>', x: -1, z: 0},
    {kind: 'sofa', x: -1, z: 0},
    {kind: 'chair', x: 0, z: -1},
    {kind: 'chair', x: 1, z: 2},
    {kind: 'chair', x: -3, z: -3},
    {kind: 'table', x: 8, z: 0},
    {kind: 'table', x: -1, z: 0, turn: 9},
    {kind: 'vase', x: -1, z: 0, turn: 2},
    {kind: 'lamp', x: -4, z: 1, turn: -1}
  ]
})
assert.equal(damaged.pieces.length, 2)
assert.deepEqual(damaged.pieces[0], {kind: 'table', x: -1, z: 0, turn: 0})
assert.deepEqual(damaged.pieces[1], {kind: 'lamp', x: -4, z: 1, turn: 0})
for (const bad of ['nope', false, 3, [], {pieces: 'x'}, {pieces: {}}, {pieces: [{}]}]) {
  assert.deepEqual(restore(bad).pieces, [])
}
const longSave = {pieces: playable.map(({x, z}, i) => ({kind: ['chair', 'table', 'lamp', 'vase'][i % 4], x, z, turn: i % 4}))}
const capped = restore(longSave)
assert.deepEqual(restore({pieces: [{kind: 'lamp', x: -1, z: -2}, ...capped.pieces]}), capped)

// Even the densest save leaves a route from the mat to the kitchen and back.
engine.arrange(2, scenery(capped))
function walkTo(axis, target) {
  const input = [0,0,0,0,1.6,1.27,0]
  let {actors} = engine.frame(input,0,1)
  for (let i = 0; i < 160 && Math.abs(target - actors[axis]) > .04; i++) {
    input[axis] = Math.max(-1, Math.min(1, (target - actors[axis]) * 60 / 5.2))
    actors = engine.frame(input,1,1).actors
  }
  assert.ok(Math.abs(target - actors[axis]) <= .04)
  return activityAt(2, actors[0], actors[1])
}
walkTo(1,-2)
assert.equal(walkTo(0,-2), 'cooking')
walkTo(0,0)
assert.equal(walkTo(1,2.8), null)
assert.equal(walkTo(1,3.4), 'exit')
assert.equal(capped.pieces.length, 24)
for (const piece of capped.pieces) {
  assert.ok(!kitchen(piece.x, piece.z) && piece.x !== 0 && piece.z < 2)
  assert.ok(piece.turn >= 0 && piece.turn <= 3)
}

// 2. Place, rotate, move and remove through the controller.
const {ctx, stats, controller} = fresh({position: {x: -4, z: 3}})
const placed = controller.point(-2, 0, true)
assert.equal(placed, true)
assert.equal(ctx.state.pieces.length, 1)
assert.deepEqual(ctx.state.pieces[0], {kind: 'chair', x: -2, z: 0, turn: 0})
assert.equal(stats.saves, 1)
assert.deepEqual(scenery(ctx.state), [{kind: 'chair', x: -2, z: 0, turn: 0, color: scenery(ctx.state)[0].color}])
assert.equal(typeof scenery(ctx.state)[0].color, 'number')

assert.equal(key(controller, 'KeyR'), true)
assert.equal(ctx.state.pieces[0].turn, 1)
assert.equal(stats.saves, 2)

// A second piece keeps the first safe while the selected one moves.
controller.point(2, 1, true)
assert.equal(ctx.state.pieces.length, 2)
assert.deepEqual(ctx.state.pieces[1], {kind: 'chair', x: 2, z: 1, turn: 0})
assert.equal(key(controller, 'KeyM'), true)
controller.point(2, -1, true)
assert.equal(ctx.state.pieces.length, 2)
assert.deepEqual(ctx.state.pieces[0], {kind: 'chair', x: -2, z: 0, turn: 1})
assert.deepEqual(ctx.state.pieces[1], {kind: 'chair', x: 2, z: -1, turn: 0})
assert.equal(key(controller, 'Delete'), true)
assert.equal(ctx.state.pieces.length, 1)
assert.deepEqual(ctx.state.pieces[0], {kind: 'chair', x: -2, z: 0, turn: 1})

// Moving onto another piece is refused without losing either piece.
controller.point(2, 1, true)
assert.equal(ctx.state.pieces.length, 2)
key(controller, 'KeyM')
controller.point(-2, 0, true)
assert.equal(ctx.state.pieces.length, 2)
assert.deepEqual(ctx.state.pieces[0], {kind: 'chair', x: -2, z: 0, turn: 1})
assert.deepEqual(ctx.state.pieces[1], {kind: 'chair', x: 2, z: 1, turn: 0})
key(controller, 'KeyM') // cancel move, back to placing

// Occupied target selects instead of duplicating.
const before = ctx.state.pieces.length
controller.point(-2, 0, true)
assert.equal(ctx.state.pieces.length, before)
// A plain tap on an occupied tile selects it; it must not add a piece.

// Protected cells, bounds and player positions refuse placement.
for (const [x, z] of [[0, -1], [1, 2], [-3, -3], [9, 0], [0, 0]]) {
  const count = ctx.state.pieces.length
  controller.point(x, z, true)
  assert.equal(ctx.state.pieces.length, count, `protected ${x},${z}`)
}
const player = fresh({position: {x: -2, z: -1}})
player.controller.point(-2, -1, true)
assert.equal(player.ctx.state.pieces.length, 0)
assert.equal(player.stats.saves, 0)
const hostBlocked = fresh({allowed: () => false})
hostBlocked.controller.point(-2, 0, true)
assert.equal(hostBlocked.ctx.state.pieces.length, 0)
assert.equal(hostBlocked.stats.saves, 0)

// 3. Preview and cancel are transient; disposal leaves committed state alone.
const cancel = fresh({position: {x: -4, z: 3}})
cancel.controller.point(-2, 0, false)
assert.equal(cancel.stats.previews.at(-1).invalid, false)
assert.equal(cancel.stats.previews.at(-1).kind, 'chair')
assert.equal(cancel.stats.previews.at(-1).x, -2)
cancel.controller.point(0, -1, false)
assert.equal(cancel.stats.previews.at(-1).invalid, true)
assert.equal(cancel.stats.saves, 0)
cancel.controller.point(-2, 0, true)
key(cancel.controller, 'KeyM')
cancel.controller.dispose()
assert.equal(cancel.ctx.state.pieces.length, 1)
assert.equal(cancel.stats.previews.at(-1), null)
assert.equal(cancel.stats.closes, 0) // host owns close; dispose only cleans up
assert.equal(key(cancel.controller, 'Escape'), false)
assert.equal(key(cancel.controller, 'KeyR'), false)

// Reload the committed state, then replay in a fresh open.
const reloaded = JSON.parse(JSON.stringify(cancel.ctx.state))
const again = restore(reloaded)
assert.deepEqual(again, cancel.ctx.state)
assert.deepEqual(scenery(again), scenery(cancel.ctx.state))
const replay = context(again, {position: {x: 4, z: 3}})
const next = open(replay.ctx)
next.point(-2, -1, true)
assert.equal(replay.ctx.state.pieces.length, 2)
assert.equal(replay.stats.saves, 1)

// Denied storage still plays in memory; the host owns the fallback notice.
const offline = fresh({position: {x: 4, z: 3}})
offline.ctx.save = () => false
offline.controller.point(-2, 0, true)
assert.equal(offline.ctx.state.pieces.length, 1)
offline.controller.dispose()

// 4. Every piece kind, touch palette and touch grid cells.
const touch = fresh({position: {x: -4, z: 3}})
const kinds = byClass(touch.ctx.root, 'decor-kind')
assert.equal(kinds.length, 4)
for (const [i, node] of kinds.entries()) {
  assert.deepEqual(node.dataset.kind, ['chair', 'table', 'lamp', 'vase'][i])
  assert.ok(node.attributes['aria-label'])
  click(node)
  assert.equal(node.attributes['aria-pressed'], 'true')
}
assert.equal(key(touch.controller, 'Digit2'), true)
touch.controller.point(-2, 0, true)
assert.equal(touch.ctx.state.pieces[0].kind, 'table')
touch.controller.point(2, 1, true)
assert.equal(touch.ctx.state.pieces[1].kind, 'table')
const cells = byClass(touch.ctx.root, 'decor-cell')
assert.equal(cells.length, 63)
const target = cells.find(node => Number(node.dataset.x) === 2 && Number(node.dataset.z) === -1)
assert.ok(target)
click(target)
assert.equal(touch.ctx.state.pieces.length, 3)
assert.equal(touch.stats.saves >= 3, true)
assert.equal(touch.ctx.state.pieces[2].kind, 'table')
assert.ok(target.attributes['aria-label'].includes('Floor'))

// Arrow keys, Enter and the visible focus ring.
const keyboard = fresh({position: {x: -4, z: 3}})
keyboard.controller.point(-2, -1, false)
assert.equal(key(keyboard.controller, 'ArrowRight'), true)
assert.equal(key(keyboard.controller, 'ArrowDown'), true)
assert.equal(key(keyboard.controller, 'Enter'), true)
assert.equal(keyboard.ctx.state.pieces.length, 1)
assert.equal(keyboard.ctx.state.pieces[0].x, -1)
assert.equal(keyboard.ctx.state.pieces[0].z, 0)
assert.equal(key(keyboard.controller, 'Space'), true)
assert.equal(key(keyboard.controller, 'Digit3'), true)
keyboard.controller.point(-1, 0, true) // selected occupied tile, no duplicate
assert.equal(keyboard.ctx.state.pieces.length, 1)
assert.equal(key(keyboard.controller, 'Digit4'), true)
keyboard.controller.point(-4, -1, true)
assert.equal(keyboard.ctx.state.pieces.length, 2)
assert.equal(keyboard.ctx.state.pieces[1].kind, 'vase')
assert.ok(walk(keyboard.ctx.root).some(node => node.focused))

// 5. Cap at 24, then refuse the next placement.
const cap = fresh({position: {x: 4, z: 3}})
for (let i = 0; i < playable.length; i++) {
  const {x, z} = playable[i]
  cap.controller.point(x, z, true)
}
assert.equal(cap.ctx.state.pieces.length, 24)
assert.equal(cap.stats.saves, 24)
const spare = playable.find(({x, z}) => !cap.ctx.state.pieces.some(piece => piece.x === x && piece.z === z))
cap.controller.point(spare.x, spare.z, true)
assert.equal(cap.ctx.state.pieces.length, 24)
assert.equal(cap.stats.saves, 24)
assert.ok(textOf(cap.ctx.root).includes('24'))

// 6. All four walkers can decorate their shared house.
const names = ['Kevin', 'Helen', 'Filippe', 'Harry']
for (let actor = 0; actor < 4; actor++) {
  const walker = fresh({actor, position: {x: 4, z: 3}})
  assert.ok(textOf(walker.ctx.root).includes(names[actor]))
  walker.controller.point(-2, 0, true)
  assert.equal(walker.ctx.state.pieces.length, 1)
  walker.controller.dispose()
}


assert.equal(restore({theme: '__proto__'}).theme, 'pine')
const room = fresh()
const decor = room.ctx
assert.equal(room.controller.key({code: "Enter", target: {tagName: "SUMMARY"}}), false)
const themes = () => byClass(decor.root, 'decor-theme')
assert.equal(themes().length, 3)
click(byClass(decor.root, 'decor-kind')[3])
room.controller.point(2, 0, true)
assert.equal(byClass(decor.root, 'decor-arrange').length, 0)
decor.bag.flower = 1
room.controller.point(2, 0, true)
const paints = new Set()
for (const theme of ['pine','cranberry','moonlit']) {
  click(themes().find(b => b.dataset.theme === theme))
  assert.equal(restore(decor.state).theme, theme)
  paints.add(scenery(decor.state)[0].color)
}
assert.equal(paints.size, 3)
click(byClass(decor.root, 'decor-arrange')[0])
assert.equal(decor.bag.flower, 1)
assert.equal(restore(decor.state).pieces[0].bouquet, true)
assert.equal(scenery(decor.state)[0].color, 0x9183ce)
assert.equal(room.stats.previews.at(-1).color, 0x9183ce)
click(byClass(decor.root, 'decor-arrange')[0])
assert.equal(restore(decor.state).pieces[0].bouquet, undefined)
console.log('Decorating editor, themes, bouquets, saves, inputs and replay passed')

const outside=fresh()
outside.controller.point(11,8,false)
assert.equal(outside.stats.previews.at(-1),null)
assert.doesNotThrow(()=>key(outside.controller,'Enter'))
assert.equal(outside.stats.saves,0,'Enter without a preview cannot place anything')
assert.equal(fresh({allowed:(x,z)=>x===3 && z===1}).stats.previews.at(-1).x,3,'choose a spot allowed by the host')
const packed=context(restore(longSave))
const drawer=open(packed.ctx)
const free=playable.find(cell=>!packed.ctx.state.pieces.some(p=>p.x===cell.x && p.z===cell.z))
assert.ok(free)
drawer.point(free.x,free.z,false)
assert.equal(packed.stats.previews.at(-1).invalid,true,'full rooms cannot preview extra furniture')
const first=packed.ctx.state.pieces[0]
drawer.point(first.x,first.z,true)
key(drawer,'KeyM')
drawer.point(free.x,free.z,true)
assert.equal(first.x,free.x,'a move still works in a full room')
const rotateFirst=fresh()
key(rotateFirst.controller,'KeyR')
assert.equal(rotateFirst.stats.previews.at(-1).turn,1,'rotate the preview before placing')
assert.equal(rotateFirst.stats.saves,0)
rotateFirst.controller.point(2,1,true)
assert.equal(rotateFirst.ctx.state.pieces[0].turn,1)
