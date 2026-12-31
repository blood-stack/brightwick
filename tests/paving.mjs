import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import assert from 'node:assert/strict'
import {restore, open, scenery, PALETTE} from '../web/paving.js'

// A tiny DOM stand-in keeps the feature's real controls testable in Node.
function makeElement(doc, tag) {
  const node = {
    nodeType: 1,
    tagName: String(tag).toUpperCase(),
    ownerDocument: doc,
    children: [],
    attrs: new Map(),
    listeners: new Map(),
    className: '',
    textContent: '',
    style: {},
    disabled: false,
    type: '',
    append(...kids) {
      for (const kid of kids) {
        if (typeof kid === 'string') node.children.push({nodeType: 3, textContent: kid})
        else { kid.parentNode = node; node.children.push(kid) }
      }
    },
    replaceChildren(...kids) { node.children = []; node.append(...kids) },
    setAttribute(name, value) { node.attrs.set(name, String(value)) },
    getAttribute(name) { return node.attrs.has(name) ? node.attrs.get(name) : null },
    removeAttribute(name) { node.attrs.delete(name) },
    addEventListener(type, fn) {
      const list = node.listeners.get(type) ?? []
      node.listeners.set(type, list)
      list.push(fn)
    },
    removeEventListener(type, fn) {
      const list = node.listeners.get(type)
      if (list) node.listeners.set(type, list.filter(item => item !== fn))
    },
    dispatchEvent(event) {
      event.target ??= node
      for (const fn of node.listeners.get(event.type) ?? []) fn(event)
      return true
    },
    click() { node.dispatchEvent({type: 'click', bubbles: true}) },
    focus() {}
  }
  return node
}

function makeDocument() {
  const doc = {createElement: tag => makeElement(doc, tag)}
  return doc
}

function makeContext(actor = 0) {
  const doc = makeDocument()
  const root = doc.createElement('div')
  const state = restore(null)
  const preview = []
  const snapshots = []
  const calls = {preview, snapshots, saves: 0}
  const ctx = {
    root, state, actor, position: {x: 0, z: 3}, bag: {flower: 0, vegetable: 0, fish: 0, meal: 0},
    allowed: () => true,
    preview(prop) { preview.push(prop) },
    save() { calls.saves++; snapshots.push(JSON.stringify(state)); return true },
    close() {},
    choose() {}
  }
  return {ctx, calls, doc}
}

function nodes(root) {
  if (root.nodeType !== 1) return []
  return [root, ...root.children.flatMap(nodes)]
}
function byLabel(root, label) {
  return nodes(root).find(node => node.getAttribute('aria-label') === label)
}
function byClass(root, name) {
  return nodes(root).find(node => node.className.split(/\s+/).includes(name))
}
function room(name) {
  const {ctx, calls} = makeContext()
  const api = open(ctx)
  return {ctx, calls, api, paint: byLabel(ctx.root, 'Paint paths'), erase: byLabel(ctx.root, 'Erase paths'), count: byClass(ctx.root, 'pp-count')}
}
function colourClicks(root) {
  return nodes(root).filter(node => node.getAttribute('aria-label')?.endsWith('path colour'))
}

const HEX = value => Number.isInteger(value) && value >= 0 && value <= 0xffffff
const HONEY = PALETTE[0].value
const PINE = PALETTE[1].value
const SNOW = PALETTE[2].value

// Restore is the only entry point for saved paving data.
const empty = restore(null)
assert.deepEqual(empty, {tiles: [], color: HONEY, tool: 'paint'})
for (const raw of ['no', false, [], {tiles: 'x', color: -4, tool: 'mine'}]) {
  const clean = restore(raw)
  assert.equal(clean.tiles.length, 0)
  assert.equal(clean.color, HONEY)
  assert.equal(clean.tool, 'paint')
}
const dirty = restore({
  color: PINE,
  tool: 'erase',
  tiles: [
    {x: 1, z: 1, color: PINE},
    {x: 1, z: 1, color: SNOW},
    {x: 1.5, z: 2, color: PINE},
    {x: -18, z: 0, color: PINE},
    {x: 0, z: 18, color: PINE},
    {x: 0, z: 0, color: 1e12},
    {x: 0, z: 0, color: 'red'},
    {x: -14, z: 10, color: PINE},
    {x: 0, z: 10, color: PINE},
    {x: 6, z: 3, color: PINE},
    {x: 2, z: 2, color: PINE}
  ]
})
assert.equal(dirty.color, PINE)
assert.equal(dirty.tool, 'erase')
assert.deepEqual(dirty.tiles, [{x: 1, z: 1, color: SNOW}, {x: 2, z: 2, color: PINE}])

// Every grid cell is offered once and the saved array never grows past the cap.
const grid = []
for (let x = -17; x <= 17; x++) for (let z = -17; z <= 17; z++) grid.push({x, z, color: HONEY})
// Saves load before the engine. Every cell must match its native clearance.
const engine = await owner(readFileSync(new URL('../web/brightwick.wasm', import.meta.url)))
const mismatch = []
for (const tile of grid) {
  const {x, z} = tile
  const expected = engine.allowed(0, x, z)
  const raw = {tiles: [tile]}
  if (Boolean(restore(raw).tiles.length) !== expected || Boolean(scenery(raw).length) !== expected) mismatch.push([x, z])
}
assert.deepEqual(mismatch, [])
for (const [x,z] of [[-16,16],[0,16],[0,-16],[8,-11],[-7,2],[5,-1],[0,-2]]) {
  assert.ok(engine.allowed(0,x,z), 'open path '+x+','+z)
}
const protectedCells = [[7,-7], [-14,10], [0,-4], [8,-8], [-10,4], [4,5], [-6,9], [10,-1], [13,-5], [14,6], [0,10]]
const valid = {x: 7, z: -2, color: PINE, turn: 3}
const mixed = {tiles: [...protectedCells.map(([x,z]) => ({x,z,color:HONEY})), valid]}
assert.deepEqual(restore(mixed).tiles, [valid])
assert.deepEqual(scenery(mixed), [{kind: 'path', ...valid}])

const capped = restore({tiles: grid})
assert.equal(capped.tiles.length, 160)
assert.equal(new Set(capped.tiles.map(tile => tile.x + ',' + tile.z)).size, 160)
for (const tile of capped.tiles) assert.ok(HEX(tile.color))
assert.ok(capped.tiles.every(tile => Number.isInteger(tile.x) && Number.isInteger(tile.z)))

// A protected threshold is not a useful first cursor position.
for(const [x,z] of [[-13.7,10.35],[0,-5],[2,-3],[-9.5,4.92],[.25,8.2]]) {
  const {ctx,calls}=makeContext()
  ctx.position={x,z}
  ctx.allowed=(a,b)=>engine.allowed(0,a,b)
  const editor=open(ctx)
  assert.ok(!calls.preview.at(-1).invalid,'start on open snow near '+x+','+z)
  editor.key({key:'Enter'})
  assert.equal(ctx.state.tiles.length,1)
  assert.ok(Math.hypot(ctx.state.tiles[0].x-x,ctx.state.tiles[0].z-z)<2.6)
  editor.dispose()
}

// Real controls, keyboard, point, erase, replacement, bounds, cancellation and reload.
const first = room()
assert.ok(first.paint && first.erase && first.count, 'controls are mounted')
assert.equal(first.paint.getAttribute('aria-pressed'), 'true')
assert.equal(first.erase.getAttribute('aria-pressed'), 'false')
assert.equal(colourClicks(first.ctx.root).length, PALETTE.length)
assert.equal(byClass(first.ctx.root, 'pp-who').textContent, 'Kevin is laying paths')
assert.ok(first.count.textContent.includes('0 / 160'))

// Hover paints nothing, commits one tile and calls the shared save.
first.api.point(1, 3, false)
assert.equal(first.ctx.state.tiles.length, 0)
assert.deepEqual(first.calls.preview.at(-1), {kind: 'path', x: 1, z: 3, turn: 0, color: HONEY})
first.api.point(1, 3, true)
assert.deepEqual(first.ctx.state.tiles, [{x: 1, z: 3, color: HONEY}])
assert.equal(first.calls.saves, 1)
assert.ok(first.calls.preview.at(-1).invalid === undefined)
assert.ok(first.count.textContent.includes('1 / 160'))

// Repainting the same colour is idempotent and does not write again.
first.api.point(1, 3, true)
assert.deepEqual(first.ctx.state.tiles, [{x: 1, z: 3, color: HONEY}])
assert.equal(first.calls.saves, 1)

// A different colour replaces the tile without growing the count.
first.api.key({key: '2'})
assert.equal(first.ctx.state.color, PINE)
first.api.key({key: 'Enter'})
assert.deepEqual(first.ctx.state.tiles, [{x: 1, z: 3, color: PINE}])
assert.equal(first.calls.saves, 3)
assert.equal(first.count.textContent.startsWith('1 / 160'), true)

// Arrow movement previews the next cell and Enter commits there.
first.api.key({code: 'ArrowRight'})
assert.deepEqual(first.calls.preview.at(-1), {kind: 'path', x: 2, z: 3, turn: 0, color: PINE})
first.api.key({key: 'Enter'})
assert.equal(first.ctx.state.tiles.length, 2)

// Backspace erases the cursor tile regardless of the selected tool.
first.api.key({key: 'Backspace'})
assert.equal(first.ctx.state.tiles.length, 1)

// Bounds, both doorways, the tree and the pond are protected.
for (const [x, z] of [[18, 0], [-18, 0], [0, 18], [0, -18], [-14, 10], [0, -6], [0, 10], [6, 3]]) {
  first.api.point(x, z, true)
  assert.ok(!first.ctx.state.tiles.some(tile => tile.x === x && tile.z === z), `${x},${z} is protected`)
  assert.equal(first.calls.preview.at(-1).invalid, true)
}
assert.ok(!first.ctx.state.tiles.some(tile => tile.x === 18 || tile.z === 18))

// The host clearance check is enforced on every edit.
first.ctx.allowed = () => false
first.api.point(3, 4, true)
assert.ok(!first.ctx.state.tiles.some(tile => tile.x === 3 && tile.z === 4))
assert.equal(first.calls.preview.at(-1).invalid, true)
first.ctx.allowed = () => true

// The erase tool removes a committed tile.
first.erase.click()
assert.equal(first.ctx.state.tool, 'erase')
assert.equal(first.count.textContent.startsWith('1 / 160'), true)
first.api.point(1, 3, true)
assert.equal(first.ctx.state.tiles.length, 0)
assert.equal(first.count.textContent.startsWith('0 / 160'), true)
first.paint.click()

// The palette controls select a colour and update their pressed state.
colourClicks(first.ctx.root)[5].click()
assert.equal(first.ctx.state.color, PALETTE[5].value)
assert.equal(colourClicks(first.ctx.root)[5].getAttribute('aria-pressed'), 'true')

// Two deliberate taps clear the paths; the first only arms the button.
const clear = byLabel(first.ctx.root, 'Clear paths')
assert.ok(clear)
first.api.point(-2, 5, true)
clear.click()
assert.equal(first.ctx.state.tiles.length, 1)
assert.equal(clear.textContent, 'Tap again to clear')
clear.click()
assert.equal(first.ctx.state.tiles.length, 0)
assert.equal(clear.textContent, 'Clear paths')

// Reloading a saved snapshot restores exactly the same paths.
first.api.point(-3, 5, true)
first.api.key({key: '3'})
first.api.point(-3, 5, true)
const saved = JSON.parse(first.calls.snapshots.at(-1))
assert.deepEqual(restore(saved), {tiles: [{x: -3, z: 5, color: SNOW}], color: SNOW, tool: 'paint'})
assert.deepEqual(scenery(restore(saved)), [{kind: 'path', x: -3, z: 5, turn: 0, color: SNOW}])

// Storage failure stays playable in memory.
first.ctx.save = () => { throw Error('storage denied') }
first.api.point(-4, 5, true)
assert.equal(first.ctx.state.tiles.length, 2)

// Cancellation clears the preview and stops all input without touching progress.
first.api.dispose()
assert.equal(first.calls.preview.at(-1), null)
assert.equal(first.ctx.state.tiles.length, 2)
assert.equal(first.ctx.root.children.length, 0)
assert.equal(first.api.key({key: 'Enter'}), false)
assert.equal(first.api.point(9, 9, true), false)
assert.equal(first.ctx.state.tiles.length, 2)

// The cap blocks a new cell but still allows replacing an existing one.
const full = room()
for (let z = -17; z <= 17 && full.ctx.state.tiles.length < 160; z++) {
  for (let x = -17; x <= 17; x++) full.api.point(x, z, true)
}
assert.equal(full.ctx.state.tiles.length, 160)
const existing = full.ctx.state.tiles[0]
full.api.point(existing.x, existing.z, true)
assert.equal(full.ctx.state.tiles.length, 160)
full.api.point(10, 10, true)
assert.ok(!full.ctx.state.tiles.some(tile => tile.x === 10 && tile.z === 10))
full.erase.click()
full.api.point(existing.x, existing.z, true)
assert.equal(full.ctx.state.tiles.length, 159)

// Every walker opens the same editor and can lay a path.
for (let actor = 0; actor < 4; actor++) {
  const {ctx, calls} = makeContext(actor)
  const api = open(ctx)
  const who = byClass(ctx.root, 'pp-who')
  assert.equal(who.textContent, `${['Kevin', 'Helen', 'Filippe', 'Harry'][actor]} is laying paths`)
  api.point(actor - 1, 6, true)
  assert.equal(ctx.state.tiles.length, 1)
  assert.equal(calls.saves, 1)
  assert.equal(api.key({key: 'Escape'}), false)
  api.dispose()
}

// Undo real edits one at a time, including destructive changes and a whole clear.
const edit = room()
const undo = byLabel(edit.ctx.root, 'Undo last path edit')
assert.ok(undo?.disabled)
edit.api.point(1, 3, true)
edit.api.point(2, 3, true)
edit.api.key({key: '2'})
edit.api.point(2, 3, true)
edit.api.point(2, 3, true)
edit.api.point(6, 3, true)
const wipe = byLabel(edit.ctx.root, 'Clear paths')
wipe.click()
wipe.click()
assert.equal(undo.disabled, false)
undo.click()
assert.deepEqual(edit.ctx.state.tiles.map(t => t.color), [HONEY, PINE])
edit.erase.click()
edit.api.point(1, 3, true)
assert.equal(edit.api.key({key: 'z'}), true)
assert.deepEqual(edit.ctx.state.tiles.map(t => t.color), [HONEY, PINE])
undo.click()
assert.deepEqual(edit.ctx.state.tiles.map(t => t.color), [HONEY, HONEY])
undo.click()
assert.deepEqual(edit.ctx.state.tiles, [{x: 1, z: 3, color: HONEY}])
undo.click()
assert.equal(undo.disabled, true)
assert.deepEqual(JSON.parse(edit.calls.snapshots.at(-1)), {tiles: [], color: PINE, tool: 'erase'})

const brush = room()
brush.api.beginStroke()
brush.api.point(1, 3, true)
brush.api.point(2, 3, true)
brush.api.endStroke()
brush.api.key({key:'z'})
assert.deepEqual(brush.ctx.state.tiles, [])
for (let turn = 0; turn < 4; turn++) {
  if (turn) byClass(brush.ctx.root, 'pp-pattern').click()
  assert.equal(brush.calls.preview.at(-1).turn, turn)
  brush.api.point(1, 3, true)
  assert.equal(scenery(restore(JSON.parse(brush.calls.snapshots.at(-1))))[0].turn, turn)
}
brush.api.point(2, 3, true)
brush.erase.click()
brush.api.beginStroke()
for (const x of [1, 1, 2]) brush.api.point(x, 3, true)
brush.api.endStroke()
assert.deepEqual(brush.ctx.state.tiles, [])
byLabel(brush.ctx.root, 'Undo last path edit').click()
assert.deepEqual(scenery(brush.ctx.state).map(t => t.turn), [3, 3])
brush.api.beginStroke()
brush.api.point(6, 3, true)
brush.api.endStroke()
brush.api.key({key:'z'})
assert.equal(brush.ctx.state.tiles.length, 1)
assert.equal(scenery(restore({tiles:[{x:1,z:3,color:HONEY,turn:99}]}))[0].turn, 0)

console.log('Paving restore, paint, replace, erase, undo, patterns, strokes, bounds, keys, touch, cap, save and reload passed')
