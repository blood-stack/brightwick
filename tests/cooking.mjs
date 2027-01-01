import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {restore, open} from '../web/cooking.js'
import {progress} from '../web/village-state.js'

// The card owns exactly one scoped stylesheet; nothing may leak into the courtyard.
const css = readFileSync(new URL('../web/cooking.css', import.meta.url), 'utf8')
assert.match(css, /#activity\[data-feature="cooking"\]/)
assert.match(css, /@media\(prefers-reduced-motion:reduce\)/)
assert.match(css, /\.cook-cancel\[hidden\]\{display:none\}/, 'the courtyard button rule would otherwise show every button')
assert.ok(!/^button\s*\{|^section\s*\{|^span\s*\{|^h1\s*\{|^body\s*\{/m.test(css), 'no global selectors')
let braces = 0
for (const char of css) {
  if (char === '{') braces++
  if (char === '}') braces--
}
assert.equal(braces, 0, 'the stylesheet must be balanced')

// A stand-in for the coordinator's DOM so the module is exercised as the host
// would use it, without a browser or a dependency.
class FakeElement {
  constructor(doc, tag) {
    this.ownerDocument = doc
    this.tagName = String(tag).toUpperCase()
    this.children = []
    this.parentElement = null
    this.attributes = {}
    this.style = {setProperty(){}}
    this.listeners = new Map()
    this.textContent = ''
    this.className = ''
    this.hidden = false
    this.disabled = false
    this.innerHTML = ''
  }
  append(...nodes) {
    for (const node of nodes) {
      node.parentElement = this
      this.children.push(node)
    }
  }
  replaceChildren(...nodes) {
    for (const node of nodes) node.parentElement = this
    this.children = nodes
  }
  remove() {
    if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(node => node !== this)
  }
  setAttribute(name, value) { this.attributes[name] = String(value) }
  getAttribute(name) { return this.attributes[name] }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set())
    this.listeners.get(type).add(fn)
  }
  removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn) }
  dispatch(type) {
    for (const fn of this.listeners.get(type) ?? []) fn({type, target: this})
  }
  focus() { this.ownerDocument.activeElement = this }
}
class FakeDocument {
  constructor() {
    this.activeElement = null
    this.listeners = new Map()
  }
  createElement(tag) { return new FakeElement(this, tag) }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, new Set())
    this.listeners.get(type).add(fn)
  }
  removeEventListener(type, fn) { this.listeners.get(type)?.delete(fn) }
}

function find(node, part) {
  if (!node || typeof node !== 'object') return null
  if (String(node.className).split(/\s+/).includes(part)) return node
  for (const child of node.children ?? []) {
    const hit = find(child, part)
    if (hit) return hit
  }
  return null
}

const storage = {
  getItem(key) { return this[key] },
  setItem(key, value) { this[key] = value },
}

function host(options = {}) {
  const doc = new FakeDocument()
  const root = doc.createElement('div')
  const state = options.state ?? restore(undefined)
  const bag = options.bag ?? {flower: 0, vegetable: 0, fish: 0, meal: 0}
  const ctx = {
    root,
    actor: options.actor ?? 0,
    bag,
    state,
    cues: [],
    cue(name) { this.cues.push(name) },
    saves: 0,
    closes: 0,
    save() { this.saves++; return options.write === false ? false : true },
    close() { this.closes++; handle.dispose() },
    model(family,id) { return {family,id} },
    choose() {},
    allowed() { return true },
    preview() {},
    position: {x: -3, z: -2},
  }
  const handle = open(ctx)
  return {doc, root, ctx, handle}
}

function start(handle) {
  assert.equal(handle.key({code: 'Space', target: null}), true)
}

function clock() {
  let now = 0
  return {tick(step = 20) { now += step; return now }}
}

function inZone(handle, time, limit = 600) {
  for (let i = 0; i < limit; i++) {
    const snap = handle.frame(time.tick())
    if (snap && Math.abs(snap.pos - snap.target) <= 0.01) return snap
  }
  throw Error('the ladle never entered the golden band')
}

// --- restore ---------------------------------------------------------------
const fresh = restore(undefined)
assert.deepEqual(fresh, {meals: 0, recipes: []})
assert.deepEqual(restore(null), fresh)
for (const bad of [false, 'stew', 12, 1e9, {meals: -4}, {meals: Infinity}, {meals: 2.5},
  {meals: 1, recipes: 'nope'}, {meals: 1, recipes: [null, {}, {name: '', ingredients: ['fish']}]},
  {meals: 1, recipes: [{name: '<b>Soup</b>', ingredients: ['fish', 'bogus'], stars: 9}]},
]) {
  const clean = restore(bad)
  assert.ok(Number.isSafeInteger(clean.meals) && clean.meals >= 0 && clean.meals <= 9999)
  assert.ok(Array.isArray(clean.recipes) && clean.recipes.length <= 24)
  for (const recipe of clean.recipes) {
    assert.ok(recipe.name.length > 0 && recipe.name.length <= 64)
    assert.ok(!/[<>]/.test(recipe.name), 'saved names must not smuggle markup')
    assert.ok(recipe.ingredients.length >= 1 && recipe.ingredients.length <= 3)
    assert.ok(recipe.stars >= 1 && recipe.stars <= 3)
  }
}
const many = {
  meals: 40,
  recipes: Array.from({length: 40}, (_, i) => ({name: `Dish ${i}`, ingredients: ['fish'], stars: 2})),
}
assert.equal(restore(many).recipes.length, 24)
assert.equal(restore({meals: 50000}).meals, 9999)

// --- panel structure avoids the courtyard's global span/section styling ----
{
  const {root} = host()
  const tags = new Set()
  ;(function walk(node) {
    if (!node || typeof node !== 'object') return
    if (node.tagName) tags.add(node.tagName)
    for (const child of node.children ?? []) walk(child)
  })(root)
  for (const forbidden of ['SPAN', 'SECTION', 'B', 'H1', 'OUTPUT', 'HEADER']) {
    assert.ok(!tags.has(forbidden), `${forbidden} would pick up courtyard chrome styles`)
  }
  assert.equal(find(root, 'cook-chip').tagName, 'BUTTON')
  assert.equal(find(root, 'cook-track').tagName, 'BUTTON')
  assert.equal(find(root, 'cook-action').tagName, 'BUTTON')
  assert.ok(find(root, 'cook-track').getAttribute('aria-label').length > 12)
  assert.equal(find(root, 'cook-note').getAttribute('aria-live'), 'polite')
  assert.equal(find(root, 'cook-note').getAttribute('role'), 'status')
}

// --- an early miss loses nothing ------------------------------------------
{
  const {root, ctx, handle} = host()
  start(handle)
  const time = clock()
  const first = handle.frame(time.tick(20))
  assert.equal(first.phase, 'cooking')
  const early = handle.frame(time.tick(80))
  assert.ok(Math.abs(early.pos - early.target) > 0.09, 'the band must still be ahead')
  assert.equal(handle.key({code: 'Space', target: null}), true)
  const after = handle.frame(time.tick())
  assert.equal(after.phase, 'miss')
  assert.deepEqual(ctx.cues,['bubbles','steam_hiss'])
  assert.equal(ctx.bag.meal, 0)
  assert.equal(ctx.state.meals, 0)
  assert.equal(ctx.state.recipes.length, 0)
  assert.equal(ctx.saves, 0)
  assert.match(find(root, 'cook-note').textContent, /early|steady|soon/i)
}

// --- a timed win records one meal and one recipe ---------------------------
{
  const {root, ctx, handle} = host()
  start(handle)
  const time = clock()
  const snap = inZone(handle, time)
  assert.ok(Math.abs(snap.pos - snap.target) <= 0.01)
  find(root, 'cook-track').dispatch('click')
  find(root, 'cook-track').dispatch('click') // a repeated tap cannot double serve
  const done = handle.frame(time.tick())
  assert.equal(done.phase, 'done')
  assert.deepEqual(ctx.cues,['bubbles','glass_tap'])
  assert.equal(ctx.bag.meal, 1)
  assert.equal(ctx.state.meals, 1)
  assert.equal(ctx.saves, 1)
  assert.equal(ctx.state.recipes.length, 1)
  assert.equal(ctx.state.recipes[0].name, 'Snowberry Compote')
  assert.deepEqual(ctx.state.recipes[0].ingredients, ['snowberry'])
  assert.equal(find(root, 'cook-action').disabled, false)
  assert.match(find(root, 'cook-note').textContent, /Snowberry Compote/)
}

// --- no double reward: a later stir starts a fresh round -------------------
{
  const {ctx, handle} = host()
  start(handle)
  const time = clock()
  inZone(handle, time)
  handle.key({code: 'Enter', target: null})
  assert.equal(ctx.bag.meal, 1)
  // From the served state, the same key begins a new challenge, it does not pay out again.
  start(handle)
  assert.equal(handle.frame(time.tick()).phase, 'cooking')
  handle.key({code: 'Enter', target: null})
  const again = handle.frame(time.tick())
  assert.equal(again.phase, 'miss')
  assert.equal(ctx.bag.meal, 1)
  assert.equal(ctx.state.meals, 1)
  assert.equal(ctx.saves, 1)
}

// --- cancellation from the panel and from the host ------------------------
{
  const {root, ctx, handle} = host()
  find(root, 'cook-action').dispatch('click')
  const time = clock()
  handle.frame(time.tick())
  handle.frame(time.tick(60))
  find(root, 'cook-cancel').dispatch('click')
  const back = handle.frame(time.tick())
  assert.equal(back.phase, 'idle')
  assert.equal(ctx.bag.meal, 0)
  assert.equal(ctx.saves, 0)
  assert.equal(find(root, 'cook-action').textContent, 'Light the stove')
}
{
  const {ctx, handle} = host()
  start(handle)
  const time = clock()
  handle.frame(time.tick())
  ctx.close()
  assert.equal(handle.key({code: 'Space', target: null}), false)
  assert.equal(handle.frame(time.tick()), null)
  assert.equal(ctx.bag.meal, 0)
  assert.equal(ctx.state.meals, 0)
  assert.equal(ctx.saves, 0)
  assert.doesNotThrow(() => handle.dispose())
}

// --- free starters keep the stove playable with an empty bag --------------
{
  const {root, ctx, handle} = host()
  const chips = ['snowberry', 'pine', 'honey'].map(id => find(root, `cook-chip-${id}`))
  assert.ok(chips.every(chip => chip && !chip.disabled), 'free staples are never disabled')
  assert.equal(find(root, 'cook-chip-snowberry').getAttribute('aria-pressed'), 'true')
  for (const id of ['flower', 'vegetable', 'fish']) {
    assert.equal(find(root, `cook-chip-${id}`).disabled, true)
  }
  start(handle)
  const time = clock()
  inZone(handle, time)
  handle.key({code: 'Space', target: null})
  assert.equal(ctx.bag.meal, 1)
}

// --- bag fixings are consumed once and seed the recipe --------------------
{
  const {root, ctx, handle} = host({state: restore({meals: 1, recipes: [{name: 'Old Stew', ingredients: ['fish'], stars: 2}]}), bag: {flower: 1, vegetable: 10001, fish: 1, meal: 9999}})
  assert.equal(ctx.state.recipes.length, 1)
  find(root, 'cook-chip-vegetable').dispatch('click')
  find(root, 'cook-chip-fish').dispatch('click')
  const picks = handle.frame(0).picks
  assert.equal(picks.length, 3)
  start(handle)
  const time = clock()
  inZone(handle, time)
  handle.key({code: 'Space', target: null})
  assert.equal(ctx.bag.meal, 10000)
  assert.equal(ctx.bag.vegetable, 10000)
  assert.equal(ctx.bag.fish, 0)
  assert.equal(ctx.bag.flower, 1)
  assert.deepEqual(ctx.state.recipes[0].ingredients.sort(), ['fish', 'snowberry', 'vegetable'])
  assert.match(ctx.state.recipes[0].name, /Pond Fish Stew/)
  assert.equal(ctx.state.recipes.length, 2)
  assert.equal(find(root, 'cook-chip-fish').disabled, true, 'an empty fixing cannot be picked again')
}

// --- at most three fixings ------------------------------------------------
{
  const {root, handle} = host({bag: {flower: 2, vegetable: 2, fish: 2, meal: 0}})
  find(root, 'cook-chip-flower').dispatch('click')
  find(root, 'cook-chip-vegetable').dispatch('click')
  find(root, 'cook-chip-fish').dispatch('click')
  const snap = handle.frame(0)
  assert.equal(snap.picks.length, 3)
  assert.equal(find(root, 'cook-chip-fish').getAttribute('aria-pressed'), 'false')
}

// --- shared save, safe reload and shared spelling of the bag --------------
{
  const modules = {cooking: {restore}}
  const p = progress(storage, modules)
  assert.equal(p.bag.meal, 0)
  p.actor = 2
  const {ctx, handle} = host({actor: 2, state: p.cooking, bag: p.bag, write: true})
  ctx.save = () => p.save()
  start(handle)
  const time = clock()
  inZone(handle, time)
  handle.key({code: 'Space', target: null})
  assert.equal(p.bag.meal, 1)
  assert.ok(storage['brightwick.village'])
  const reloaded = progress(storage, modules)
  assert.equal(reloaded.cooking.meals, 1)
  assert.equal(reloaded.cooking.recipes.length, 1)
  assert.equal(reloaded.bag.meal, 1)
  assert.equal(reloaded.actor, 2)
  // A damaged entry cannot poison the stove.
  storage['brightwick.village'] = '{"version":1,"actor":1,"bag":{"meal":3.5},"cooking":{"meals":-9,"recipes":[{"name":"<i>bad</i>","ingredients":["fish"],"stars":0}]}}'
  const clean = progress(storage, modules)
  assert.equal(clean.cooking.meals, 0)
  assert.ok(clean.cooking.recipes.every(recipe => !/[<>]/.test(recipe.name) && recipe.stars >= 1))
}

// --- a denied save still lets the evening continue ------------------------
{
  const {ctx, handle} = host()
  ctx.save = () => { throw Error('storage denied') }
  start(handle)
  const time = clock()
  inZone(handle, time)
  handle.key({code: 'Space', target: null})
  assert.equal(ctx.bag.meal, 1)
  assert.equal(ctx.state.meals, 1)
  assert.equal(handle.frame(0).phase, 'done')
}

// --- every walker can cook, and recipes stay bounded -----------------------
const names = ['Kevin', 'Helen', 'Filippe', 'Harry']
for (let actor = 0; actor < 4; actor++) {
  const {root, ctx, handle} = host({actor})
  assert.match(find(root, 'cook-chef').textContent, new RegExp(names[actor]))
  start(handle)
  const time = clock()
  inZone(handle, time)
  handle.key({code: 'Space', target: null})
  assert.equal(ctx.bag.meal, 1)
  assert.equal(ctx.state.meals, 1)
}
{
  const {ctx, handle} = host()
  const time = clock()
  for (let round = 0; round < 26; round++) {
    start(handle)
    inZone(handle, time)
    handle.key({code: 'Space', target: null})
  }
  assert.equal(ctx.bag.meal, 26)
  assert.equal(ctx.state.meals, 26)
  assert.equal(ctx.saves, 26)
  assert.equal(ctx.state.recipes.length, 24)
}



// Keep the 24-meal history, but collect each combination once in any order.
{
  const state = restore({meals: 2, recipes: [
    {name: 'Old tart', ingredients: ['honey', 'snowberry'], stars: 1},
    {name: 'Older tart', ingredients: ['snowberry', 'honey'], stars: 3},
  ]})
  assert.deepEqual(state.best, {'honey,snowberry': 3})
  const {root, handle, doc, ctx} = host({state})
  find(root, 'cook-chip-honey').dispatch('click')
  assert.match(find(root, 'cook-dish-name').textContent, /Snowberry Honey Cakes/)
  start(handle)
  const time = clock()
  handle.frame(time.tick())
  doc.hidden = true
  for (let i = 0; i < 10; i++) assert.equal(handle.frame(time.tick()).elapsed, 0)
  doc.hidden = false
  let ticks = 0
  for (let i = 0; i < 100; i++) {
    handle.frame(time.tick())
    if (find(root, 'is-hot')) ticks++
  }
  assert.ok(ticks >= 20, 'at least 400ms to serve')
  for (let i = 0; i < 100 && !find(root, 'is-hot'); i++) handle.frame(time.tick())
  find(root, 'cook-action').dispatch('click')
  assert.equal(ctx.state.recipes[0].stars, 1)
  assert.equal(restore(ctx.state).best['honey,snowberry'], 3)
  assert.equal(find(root, 'cook-recipes').children.length, 1)
}
{
  const {root, ctx, handle} = host({bag: {fish: 1, vegetable: 1, meal: 0}})
  for (const id of ['snowberry', 'fish', 'vegetable']) find(root, 'cook-chip-' + id).dispatch('click')
  start(handle)
  inZone(handle, clock())
  find(root, 'cook-action').dispatch('click')
  assert.equal(ctx.state.recipes[0].name, 'Turnip & Fish Chowder')
  assert.deepEqual(ctx.bag, {fish: 0, vegetable: 0, meal: 1})
  assert.match(find(root, 'cook-recipe-fixings').textContent, /Gather/)
}
assert.deepEqual(restore({best: {'fish,fish': 3, bogus: 1, pine: -1}}), fresh)

{
  const legacy = {recipes: [{name: 'Squash & Trout Chowder', ingredients: ['fish','vegetable'], stars: 2}]}
  const {root, handle, ctx} = host({state: legacy, bag: {fish: 1, vegetable: 1, meal: 0}})
  const repeat = find(root, 'cook-repeat')
  assert.ok(repeat && !repeat.disabled)
  repeat.dispatch('click')
  assert.deepEqual(handle.frame(0).picks, ['fish', 'vegetable'])
  assert.equal(handle.frame(0).phase, 'cooking')
  inZone(handle, clock())
  find(root, 'cook-action').dispatch('click')
  assert.equal(ctx.state.recipes[0].name, 'Turnip & Fish Chowder')
  assert.equal(ctx.state.recipes[1].name, 'Squash & Trout Chowder')
  assert.equal(find(root, 'cook-repeat').disabled, true)
  assert.match(find(root, 'cook-recipe-fixings').textContent, /pond fish and turnip/)
  assert.deepEqual(handle.frame(0).picks, ['snowberry'])
}
console.log('Cooking timings, combinations, best ratings, baskets, saves and all four walkers passed')

for (let actor = 0; actor < 4; actor++) {
  const {root, ctx, handle} = host({actor})
  const request = find(root, 'cook-request')
  assert.ok(request)
  const offer = request.textContent
  const guest = names[(actor + 1) % names.length]
  assert.ok(offer.includes(guest))
  assert.deepEqual(handle.frame(0).picks, ['snowberry'])
  request.dispatch('click')
  assert.equal(handle.frame(0).phase, 'idle')
  assert.ok(handle.frame(0).picks.every(id => ['snowberry','pine','honey'].includes(id)))
  start(handle)
  find(root, 'cook-cancel').dispatch('click')
  assert.equal(request.textContent, offer)
  start(handle)
  inZone(handle, clock())
  find(root, 'cook-action').dispatch('click')
  assert.ok(find(root, 'cook-note').textContent.includes(guest))
  assert.notEqual(request.textContent, offer)
  assert.equal(ctx.bag.meal, 1)
}

// All 41 recipes must show a prepared meal, even after using the last catch.
const foods=['snowberry','pine','honey','flower','vegetable','fish']
const served=new Set()
const plates={
  'honey,snowberry':8,'honey,pine,snowberry':9,'pine,snowberry':10,
  'fish,vegetable':11,'flower,honey':12,'fish,pine':13,'honey,pine':14
}
let combinations=0
for(let mask=1;mask<64;mask++){
  const used=foods.filter((_,i)=>mask & (1<<i))
  if(used.length>3)continue
  const {handle,root}=host({bag:{flower:1,vegetable:1,fish:1,meal:0}})
  find(root,'cook-chip-snowberry').dispatch('click')
  for(const id of used)find(root,'cook-chip-'+id).dispatch('click')
  start(handle)
  inZone(handle,clock())
  find(root,'cook-action').dispatch('click')
  const data={camera:new Float32Array(16)}
  handle.view(data,390,844)
  const key=used.sort().join(',')
  const {mesh}=data.parts[1]
  assert.equal(mesh.family,'kitchen')
  assert.ok(mesh.id>=8 && mesh.id<=14,'unprepared ingredients on plate '+key)
  if(key in plates)assert.equal(mesh.id,plates[key],key)
  served.add(mesh.id)
  handle.dispose()
  combinations++
}
assert.equal(combinations,41)
assert.equal(served.size,7)
console.log('Served all 41 recipes across seven prepared meals')

{
  const {handle, root, ctx} = host()
  const tap = name => find(root,'cook-'+name).dispatch('click')
  const data = {camera:new Float32Array(16)}
  for(let i=1;i<=3;i++){
    tap('request')
    start(handle)
    if(i===2){
      tap('cancel')
      assert.equal(ctx.state.streak,1)
      start(handle)
    }
    inZone(handle,clock())
    handle.key({code:'Enter',target:null})
    assert.equal(ctx.state.streak,i)
    assert.equal(ctx.bag.meal,i)
    assert.equal(ctx.saves,i)
    handle.view(data,320,568)
    assert.equal(data.parts.length,i+1)
    assert.match(find(root,'cook-request').getAttribute('aria-label'),new RegExp(i+' in a row'))
  }
  assert.deepEqual(data.parts.map(item=>item.mesh.id),[7,9,14,10])
  const saved = restore(JSON.parse(JSON.stringify(ctx.state)))
  assert.equal(saved.bestStreak,3)
  assert.equal(saved.streak,3)
  tap('request')
  start(handle)
  tap('action')
  assert.equal(ctx.state.streak,0)
  assert.equal(ctx.state.bestStreak,3)
  assert.equal(ctx.saves,4)
  assert.equal(ctx.bag.meal,3)
  const casual=host({state:saved})
  start(casual.handle)
  inZone(casual.handle,clock())
  casual.handle.key({code:'Enter',target:null})
  assert.equal(casual.ctx.state.streak,0)
  assert.equal(casual.ctx.state.bestStreak,3)
  assert.equal(casual.ctx.bag.meal,1)
}
assert.deepEqual(restore({streak:-2,bestStreak:1.2}),fresh)
assert.equal(restore({meals:2,streak:999999,bestStreak:999999}).bestStreak,2)
console.log('Three-course guest table, streak restore, cancellation, miss and casual play passed')
