import assert from 'node:assert/strict'
import {restore, scenery, game, open, FISH} from '../web/fishing.js'
import {progress} from '../web/village-state.js'

// A fresh pond, damaged saves and partial saves all become bounded state.
const empty = {total:0,best:0,catches:[],records:FISH.map(()=>0)}
for (const bad of [null, undefined, false, 'wet', [], {}]) {
  assert.deepEqual(restore(bad), empty)
}
assert.deepEqual(restore({total:-3,best:-9,catches:'x'}), empty)
assert.deepEqual(restore({total:1.5,best:2,catches:[null,'x',{kind:99,grams:-4}]}), {...empty,best:2})
const kept = restore({total:4,best:780,catches:[{kind:2,grams:780},{kind:1,grams:300},{kind:7,grams:5}]})
assert.equal(kept.total, 4)
assert.equal(kept.best, 780)
assert.deepEqual(kept.catches, [{kind:2,grams:780},{kind:1,grams:300}])
const many = Array.from({length:20},(_,i)=>({kind:i%4,grams:200+i}))
const trimmed = restore({total:999999,best:9999999,catches:many})
assert.equal(trimmed.total, 9999)
assert.equal(trimmed.best, 9999)
assert.equal(trimmed.catches.length, 8)
assert.deepEqual(trimmed.catches.at(-1), {kind:3,grams:219})
kept.catches.push({kind:1,grams:1200})
assert.equal(restore(kept).catches.length, 3, 'restore never shares the caller array')
assert.deepEqual(scenery(kept), [], 'fishing owns no placed scenery')

// The pure loop is deterministic: every challenge uses the host frame clock.
const bag = {flower:0,vegetable:0,fish:0,meal:0}
let saves = 0, landed = []
function make(raw) {
  const state = restore(raw)
  const g = game(state, caught => { bag.fish++; saves++; landed.push(caught) })
  return {state, g}
}
function run(g, from, to, ms = 100, each) {
  let now = from
  while (now < to) {
    now += ms
    each?.(now)
    g.step(now)
    if (['landed','snapped','late','early'].includes(g.phase)) break
  }
  return now
}
function biteFrom(g, start) {
  let now = start
  while (now < start + 9000) {
    now += 50
    g.step(now)
    if (g.phase === 'bite') return now
    if (['late','early','snapped','landed'].includes(g.phase)) assert.fail(`expected a bite, saw ${g.phase}`)
  }
  assert.fail('no bite within nine seconds')
}
function castUntilBite(g) {
  g.press(0)
  assert.equal(g.phase, 'cast')
  return biteFrom(g, 0)
}
function easeIn(g, from) {
  let reeling = true, now = from
  while (g.phase === 'reel' && now < from + 30000) {
    const tension = g.view().tension
    now += 100
    if (tension > 76 && reeling) { g.release(now); reeling = false }
    else if (tension < 40 && !reeling) { g.press(now); reeling = true }
    g.step(now)
  }
  return now
}

// Cast, wait for the bite, then pull too soon: no fish, and a tap recasts.
{
  const {g} = make()
  g.press(0)
  assert.equal(g.phase, 'cast')
  run(g, 0, 640)
  assert.equal(g.phase, 'wait')
  g.press(700)
  assert.equal(g.phase, 'early')
  assert.equal(saves, 0)
  assert.equal(bag.fish, 0)
  g.press(900)
  assert.equal(g.phase, 'cast', 'a tap after a miss casts again')
}

// Waiting past the bite window loses the fish.
{
  const {g} = make()
  const went = castUntilBite(g)
  assert.equal(g.phase, 'bite')
  assert.ok(g.view().message.length > 8)
  run(g, went, went + 1800)
  assert.equal(g.phase, 'late')
  assert.equal(saves, 0)
}

// Hold to reel without easing: the line snaps and nothing is recorded.
{
  const {g,state} = make()
  const went = castUntilBite(g)
  g.press(went)
  assert.equal(g.phase, 'reel')
  assert.equal(g.view().reeling, true)
  run(g, went, went + 7000)
  assert.equal(g.phase, 'snapped')
  assert.equal(saves, 0)
  assert.equal(bag.fish, 0)
  assert.equal(state.total, 0)
  g.press(went + 7200)
  assert.equal(g.phase, 'cast', 'the pond reopens after a snapped line')
}

// A real catch: hook, ease the line in the band, land one fish, then repeat.
{
  bag.fish = 0; saves = 0; landed = []
  const {g,state} = make()
  const went = castUntilBite(g)
  g.press(went)
  let now = easeIn(g, went)
  assert.equal(g.phase, 'landed', 'eased reeling lands a fish')
  assert.equal(saves, 1, 'one cast pays out once')
  assert.equal(bag.fish, 1)
  assert.equal(state.total, 1)
  assert.equal(state.catches.length, 1)
  assert.ok(state.best >= 260)
  const caught = landed[0]
  assert.ok(caught.grams >= 260)
  assert.equal(caught.kind, state.catches[0].kind)
  assert.ok(FISH[caught.kind].name.length > 4, 'the catch keeps an original name')
  // Frames after a landing never pay out twice.
  let after = now
  for (let i=0;i<40;i++) { after += 100; g.step(after) }
  assert.equal(saves, 1)
  assert.equal(state.total, 1)
  // The result screen casts again directly, then a second catch increments.
  g.press(after)
  assert.equal(g.phase, 'cast')
  const second = biteFrom(g, after)
  g.press(second)
  now = easeIn(g, second)
  assert.equal(g.phase, 'landed')
  assert.equal(saves, 2)
  assert.equal(state.total, 2)
  assert.equal(state.catches.length, 2)
  assert.notEqual(state.catches[0].kind, state.catches[1].kind, 'recasts vary the catch')
}

// Cancelling mid-reel keeps the pond and the creel untouched.
{
  bag.fish = 0; saves = 0; landed = []
  const {g,state} = make()
  const went = castUntilBite(g)
  g.press(went)
  run(g, went, went + 1500)
  assert.equal(g.phase, 'reel')
  assert.ok(g.view().progress > 0)
  g.cancel(went + 1600)
  assert.equal(g.phase, 'idle')
  assert.equal(g.view().progress, 0)
  assert.equal(g.view().reeling, false)
  assert.equal(saves, 0)
  assert.equal(state.total, 0)
  g.press(went + 1700)
  assert.equal(g.phase, 'cast', 'the pond reopens after a cancellation')
}

// A hidden tab freezes the challenge and shifts every deadline on return.
{
  const {g} = make()
  const went = castUntilBite(g)
  assert.equal(g.phase, 'bite')
  g.pause(went)
  g.step(went + 20000)
  assert.equal(g.phase, 'bite', 'a hidden tab never loses the bite')
  g.resume(went + 20000)
  g.step(went + 20100)
  assert.equal(g.phase, 'bite', 'the bite window resumes where it stopped')
  run(g, went + 20100, went + 23000)
  assert.equal(g.phase, 'late')
}

// Reload during a fight restores the creel, not the transient line.
{
  const {g,state} = make({total:2,best:640,catches:[{kind:1,grams:300},{kind:2,grams:640}]})
  const went = castUntilBite(g)
  g.press(went)
  run(g, went, went + 1200)
  const snapshot = JSON.parse(JSON.stringify(state))
  const reloaded = restore(snapshot)
  assert.equal(reloaded.total, 2)
  assert.equal(reloaded.best, 640)
  assert.deepEqual(reloaded.catches, snapshot.catches)
  const again = game(reloaded, () => { saves++ })
  assert.equal(again.phase, 'idle')
  assert.equal(again.view().progress, 0)
  again.press(0)
  assert.equal(again.phase, 'cast')
}

// Every walker can open the pond and leave it clean, and any actor is clamped.
{
  for (const actor of [0,1,2,3,9]) {
    const storage = {getItem(){return null},setItem(){}}
    const fresh = progress(storage, {fishing:{restore}})
    const root = fakeRoot()
    const hook = open({root,state:fresh.fishing,bag:fresh.bag,actor,save(){return false},close(){},preview(){},choose(){}})
    hook.frame(0)
    assert.equal(root.querySelector('.fw-spot').selectedIndex,0)
    assert.equal(root.getAttribute('data-phase'), 'idle')
    assert.ok(root.innerHTML.includes('role="progressbar"'))
    assert.match(root.innerHTML,/fw-spot/)
    assert.match(root.querySelector('.fw-pages').innerHTML,/Ember koi/)
    assert.equal(hook.key({type:'keydown',code:'Space',target:root.querySelector('.fw-stop')}),false)
    assert.equal(hook.key({type:'keydown',code:'Enter',target:root.querySelector('.fw-bait')}),false)
    hook.dispose()
    assert.equal(root.innerHTML, '')
  }
}

// The open feature routes keyboard, pond taps and real buttons, accessible
// meters included, and cleans up on dispose. Node supplies a tiny DOM stand-in
// because the browser host is the coordinator's surface.
function fakeRoot() {
  const root = {
    _html: '', attrs: {},
    set innerHTML(text) { this._html = text },
    get innerHTML() { return this._html },
    setAttribute(name, value) { this.attrs[name] = String(value) },
    getAttribute(name) { return this.attrs[name] },
    querySelector(selector) {
      return this.nodes[selector] ??= {
        selector, textContent: '', hidden: false, style: {}, attrs: {}, listeners: {},
        setAttribute(name, value) { this.attrs[name] = String(value) },
        getAttribute(name) { return this.attrs[name] },
        addEventListener(type, fn) { (this.listeners[type] ??= []).push(fn) },
        dispatch(type, extra = {}) { for (const fn of this.listeners[type] ?? []) fn({type, preventDefault(){}, ...extra}) },
        setPointerCapture() {}, focus() {}
      }
    },
    nodes: {}
  }
  return root
}
for (const useModel of [true,false]) {
  const key = 'brightwick.village'
  const storage = {
    data: {[key]:JSON.stringify({version:1,actor:2,bag:{flower:0,vegetable:0,fish:9999,meal:0},fishing:{total:1,best:333,catches:[{kind:0,grams:333}]}})},
    getItem(name) { return this.data[name] ?? null },
    setItem(name, value) { this.data[name] = value }
  }
  const saved = progress(storage, {fishing:{restore}})
  const state = saved.fishing
  const bag = saved.bag
  saves = 0
  const root = fakeRoot()
  const portraits = []
  const cues=[]
  const ctx = {root, state, bag, cue:name=>cues.push(name), actor:2, position:{x:7,z:3}, catchPortrait(kind,canvas){ portraits.push([kind,canvas]) }, save(){ saves++; return saved.save() }, close(){}, preview(){}, choose(){}}
  if (!useModel) delete ctx.catchPortrait
  const hook = open(ctx)
  assert.equal(root.querySelector('.fw-spot').selectedIndex,1)
  const spot = root.querySelector('.fw-spot')
  if (!useModel) {
    spot.selectedIndex = 0
    spot.dispatch('change')
  }
  for (const method of ['key','point','frame','dispose']) assert.equal(typeof hook[method], 'function', method)
  const main = root.querySelector('.fw-main')
  const stop = root.querySelector('.fw-stop')
  const tension = root.querySelector('.fw-tension-track')
  assert.ok(root.innerHTML.includes('role="progressbar"'), 'visible tension and catch meters')
  assert.ok(root.innerHTML.includes('aria-live'), 'spoken status')
  assert.ok(root.innerHTML.includes('aria-valuetext'), 'meter values are spoken')
  assert.equal(root.getAttribute('data-phase'), 'idle')
  assert.equal(root.querySelector('.fw-log').textContent.includes('333'), true, 'the saved creel is shown')

  // Pond taps: rounded water cells cast, dry land is not ours.
  hook.frame(1000)
  assert.equal(hook.point(0, 3, true), false)
  assert.equal(hook.point(6, 3, false), true)
  assert.equal(root.getAttribute('data-phase'), 'idle', 'hover never casts')
  assert.equal(hook.point(6, 3, true), true)
  assert.equal(root.getAttribute('data-phase'), 'cast')

  assert.equal(hook.point(NaN, 3, true), false)
  assert.equal(hook.point(6, -0.5, true), false)
  // Only the primary keys are claimed, and keyboard repeats never double cast.
  assert.equal(hook.key({type:'keydown', code:'KeyW', key:'w'}), false)
  assert.equal(hook.key({type:'keydown', code:'KeyW', key:'w', repeat:true}), false)
  assert.equal(hook.key({type:'keydown', code:'Escape', key:'Escape'}), false)
  assert.equal(hook.key({type:'keyup', code:'ShiftLeft', key:'Shift'}), false)
  assert.equal(hook.key({type:'keydown', code:'Space', key:' ', repeat:true}), false)
  assert.equal(hook.key({type:'keydown', code:'Space', key:' '}), true)
  // Wait for the real bite, then hook and ease the line through the meters.
  for (let t=1100;t<9000 && root.getAttribute('data-phase') !== 'bite';t+=100) hook.frame(t)
  assert.equal(root.getAttribute('data-phase'), 'bite')
  assert.equal(hook.key({type:'keydown', code:'Space', key:' '}), true)
  assert.equal(root.getAttribute('data-phase'), 'reel')
  assert.equal(hook.key({type:'keyup', code:'Space', key:' '}), true)
  main.dispatch('pointerdown',{timeStamp:50100})
  main.dispatch('pointerup',{timeStamp:51800})
  main.dispatch('click',{timeStamp:51801,detail:1,pointerType:'touch'})
  assert.equal(root.getAttribute('data-reeling'),'false','a long touch stays released after its synthetic click')
  let held = false, t = 9000
  while (root.getAttribute('data-phase') === 'reel' && t < 40000) {
    const value = Number(tension.getAttribute('aria-valuenow'))
    t += 100
    if (value > 76 && held) { hook.key({type:'keyup', code:'Space', key:' '}); held = false }
    else if (value < 40 && !held) { hook.key({type:'keydown', code:'Space', key:' '}); held = true }
    hook.frame(t)
  }
  assert.equal(root.getAttribute('data-phase'), 'landed')
  hook.frame(t + 10)
  assert.deepEqual(cues,['swish','single_drip','pop_in','gear_ratchet','splash_small'])
  const kind = state.catches.at(-1).kind
  if (useModel) assert.deepEqual(portraits,[[kind,root.querySelector('.fw-portrait')]])
  else assert.match(root.querySelector('.fw-status').innerHTML,/<svg/)
  assert.equal(FISH[kind].spot,spot.selectedIndex)
  assert.match(root.querySelector('.fw-status').innerHTML,/Personal best/)
  assert.equal(state.total, 2)
  assert.equal(bag.fish, 10000)
  assert.equal(saves, 1)
  assert.ok(root.querySelector('.fw-log').textContent.includes(String(state.best)))
  const reread = progress(storage, {fishing:{restore}})
  assert.equal(reread.fishing.total, 2)
  assert.equal(reread.fishing.best, state.best)
  assert.equal(reread.bag.fish, 10000)
  assert.equal(reread.actor, 2)

  // A touch tap on the real button casts, and Stop cancels the transient cast.
  hook.frame(t + 400)
  main.dispatch('pointerdown')
  main.dispatch('pointerup')
  assert.equal(root.getAttribute('data-phase'), 'cast')
  hook.frame(t + 100)
  stop.dispatch('click')
  assert.equal(root.getAttribute('data-phase'), 'idle', 'Stop cancels the transient cast')

  const pond=root.querySelector('.fw-scene')
  pond.dispatch('pointerdown')
  pond.dispatch('pointerup')
  assert.equal(root.getAttribute('data-phase'),'cast','the pond in the instruction is tappable')
  stop.dispatch('click')
  // Assistive activation (a bare click, no pointer) can play the whole loop.
  main.dispatch('click', {timeStamp:900000})
  assert.equal(root.getAttribute('data-phase'), 'cast')
  stop.dispatch('click')
  assert.equal(root.getAttribute('data-phase'), 'idle')

  hook.dispose()
  assert.equal(root.innerHTML, '')
}

const legacy = restore({total:10,catches:[{kind:3,grams:990},...many]})
assert.equal(legacy.records[3],990,'old catches migrate before the recent log is trimmed')
assert.equal(restore({...legacy,catches:[]}).records[3],990)
assert.equal(restore({records:[-1,'600',50000]}).records[2],9999)
for (const spot of [0,1]) {
  for (const bait of [0,1]) {
    const kinds = new Set()
    let rare = 0
    for (let total=0;total<100;total++) {
      const state = restore({total})
      const g = game(state)
      g.choose(spot,bait)
      const t = castUntilBite(g)
      g.choose(1-spot,1-bait)
      g.press(t)
      easeIn(g,t)
      const {kind,grams} = g.view().result
      assert.equal(FISH[kind].spot,spot)
      assert.equal(state.records[kind],grams)
      if (FISH[kind].rarity === 'Rare') rare++
      kinds.add(kind)
    }
    assert.equal(kinds.size,3)
    assert.equal(rare,bait ? 25 : 10)
  }
}
console.log('Fishing casts, bites, tension, collection, bait, spots, saves and inputs passed')

// In the courtyard a precise tap chooses the bank. Check actual world
// coordinates from the camera and both ends of the line, not just text.
for(const actor of [0,1,2,3]){
  const root=fakeRoot(), bag={fish:0}
  const hook=open({root,bag,actor,state:restore(),model:(family,id)=>({family,id})})
  const water=root.querySelector('.fw-scene')
  const draw=now=>{
    hook.frame(now)
    const frame={camera:new Float32Array(16),player:actor,instances:new Float32Array(600),scene:new Uint32Array(128)}
    frame.scene[34]=6
    hook.view(frame,390,844)
    for(const part of frame.parts) assert.ok(part.matrix.every(Number.isFinite))
    return frame
  }
  const {camera:m}=draw(0)
  const [x,z]=hook.pose()
  assert.ok(x>3.55 && x<4.6 && Math.abs(z-3)<.5)
  const aim=(x,z)=>water.dispatch('pointerdown',{
    clientX:(1+m[0]*x+m[4]*.024+m[8]*z+m[12])*195,
    clientY:(1-m[1]*x-m[5]*.024-m[9]*z-m[13])*422})
  aim(1,1)
  assert.equal(root.getAttribute('data-phase'),'idle','dry ground cannot cast')
  aim(6.94,3.33)
  assert.equal(root.querySelector('.fw-spot').selectedIndex,1,'east bank by touch')
  draw(300)
  const waiting=draw(700)
  const gear=id=>waiting.parts.find(p=>p.mesh.family==='tackle' && p.mesh.id===id).matrix
  const line=gear(3), float=gear(0), rod=gear(2)
  assert.ok(Math.hypot(float[12]-6.94,float[14]-3.33)<.015,'float settles on the tap')
  for(let i=0;i<3;i++){
    assert.ok(Math.abs(line[12+i]-rod[12+i]-rod[4+i]*1.35-rod[8+i]*1.8)<.001,'line meets rod tip')
    assert.ok(Math.abs(line[12+i]+line[4+i]-float[12+i]-(i===1?.31:0))<.001,'line meets float')
  }
  draw(3800)
  assert.equal(root.getAttribute('data-phase'),'bite')
  water.dispatch('pointerdown')
  for(let t=3900;t<30000 && !bag.fish;t+=100){
    const v=Number(root.querySelector('.fw-tension-track').getAttribute('aria-valuenow'))
    if(v>76)water.dispatch('pointerup')
    else if(v<40)water.dispatch('pointerdown')
    hook.frame(t)
  }
  assert.equal(bag.fish,1)
  assert.equal(draw(31000).parts.filter(p=>p.mesh.family==='fish' && p.mesh.id===1).length,1,'inspect the catch until recasting')
  hook.dispose()
}
console.log('All four walkers cast into the 3D pond and inspect their catch')

// Compare the same roll at the same bank, including reduced motion.
for (const method of ['tap','miss','keys','still']) {
  const root=fakeRoot(), state=restore(), bag={fish:0}
  const hook=open({root,state,bag,reducedMotion:method==='still',model:(_,id)=>id})
  const draw=now=>{
    hook.frame(now)
    const frame={camera:new Float32Array(16),player:0,instances:new Float32Array(600),scene:new Uint32Array(128)}
    hook.view(frame,390,844)
    return frame
  }
  const first=draw(0), later=draw(60000)
  const shadows=frame=>frame.parts.filter(p=>p.mesh===4).map(p=>p.matrix)
  assert.equal(shadows(first).length,3)
  assert.equal(shadows(first)[0][12]===shadows(later)[0][12],method==='still')
  const target=frame=>frame.parts.find(p=>p.mesh===1 && Math.hypot(p.matrix[0],p.matrix[2])>1).matrix
  const mark=target(first), m=later.camera
  assert.equal(target(later)[12],mark[12])
  const water=root.querySelector('.fw-scene')
  if(method==='keys'){
    for(let i=0;i<4;i++) assert.ok(hook.key({type:'keydown',code:'ArrowRight'}))
    const bait=root.querySelector('.fw-bait')
    bait.dispatch('change',{target:bait})
    assert.match(root.querySelector('.fw-main').textContent,/200 g/)
    hook.key({type:'keydown',code:'Space'})
  } else {
    const x=mark[12], z=mark[14]-(method==='miss'?1:0)
    water.dispatch('pointerdown',{clientX:(1+m[0]*x+m[8]*z+m[12])*195,
      clientY:(1-m[1]*x-m[5]*.024-m[9]*z-m[13])*422})
  }
  draw(60700)
  draw(63800)
  water.dispatch('pointerdown')
  for(let t=63900;t<90000 && !bag.fish;t+=100){
    const v=Number(root.querySelector('.fw-tension-track').getAttribute('aria-valuenow'))
    if(v>76)water.dispatch('pointerup')
    else if(v<40)water.dispatch('pointerdown')
    hook.frame(t)
  }
  assert.equal(bag.fish,1)
  assert.equal(restore(state).records[1],method==='miss'?433:633)
  root.querySelector('.fw-stop').dispatch('click')
  assert.notEqual(target(draw(91000))[12],mark[12])
  hook.dispose()
}
