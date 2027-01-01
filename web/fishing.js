import {pond} from './pond.js'

const POND = {x:6,z:3,r:2.5}
const ACTOR_LINES = [
  'Kevin holds the fish up for the whole village to see.',
  'Helen hums as the line comes in, warm as the bakery.',
  'Filippe bows to the fish before it joins the creel.',
  "Harry's whiskers twitch. A fine catch, indeed."
]
const SPOTS = ['Lantern dock','Reed bed']
export const FISH = [
  {name:'Silver minnow', color:0x89bfce, spot:0, rarity:'Common'},
  {name:'Copper perch', color:0xe99534, spot:1, rarity:'Common'},
  {name:'Snow trout', color:0x429c92, spot:0, rarity:'Uncommon'},
  {name:'Winter pike', color:0x659453, spot:1, rarity:'Uncommon'},
  {name:'Ember koi', color:0xf05b3e, spot:0, rarity:'Rare'},
  {name:'Dusk char', color:0x8673bd, spot:1, rarity:'Rare'}
]

const SHOAL_GRAMS = 200
const CAST_MS = 620
const BITE_WINDOW = 1300
const SLACK = 16
const SNAP = 100
const LAND = 100
const RESULT_HOLD = {early:1800, late:1800, snapped:2000}

function integer(value, max) {
  return Number.isSafeInteger(value) && value > 0 ? Math.min(max, value) : 0
}

export function restore(raw,catalog=FISH) {
  const total = integer(raw?.total, 9999)
  const best = integer(raw?.best, 9999)
  const records = catalog.map((_,i) => integer(Array.isArray(raw?.records) && raw.records[i],9999))
  const catches = []
  for (const entry of Array.isArray(raw?.catches) ? raw.catches : []) {
    const kind = entry?.kind
    const grams = integer(entry?.grams, 9999)
    if (!Number.isSafeInteger(kind) || kind < 0 || kind >= catalog.length || !grams) continue
    records[kind] = Math.max(records[kind],grams)
    catches.push({kind, grams})
  }
  if (catches.length > 8) catches.splice(0, catches.length - 8)
  return {total, best:Math.max(best,...records), catches, records}
}

// Fishing places no fixtures of its own.
export function scenery() {
  return []
}

function delayFor(cast) {
  return 2400 + ((cast * 617) % 5) * 260
}

export function game(state, sink = () => {}, actor = 0, catalog=FISH, onPhase=()=>{}, confirmCatch) {
  const P = {
    phase:'idle', at:0, hookAt:0, biteAt:0, biteUntil:0,
    tension:0, progress:0, reeling:false, cast:0, fish:0, result:null,
    message:'', note:'Space or a pond tap casts.'
  }
  let spot = 0, bait = 0
  const seed = state.total
  let offset = 0, pausedAt = null, last = null
  const local = now => Number.isFinite(now) ? now - offset : 0
  const line = ACTOR_LINES[actor] ?? ACTOR_LINES[0]

  function idleLine() {
    return state.total
      ? `${state.total} fish in the creel. The water is still.`
      : 'The water is still. Cast when you are ready.'
  }
  function beginCast(t,onShoal) {
    P.bonus = onShoal ? SHOAL_GRAMS : 0
    P.cast++
    // Step through all 100 rolls, including after reopening a successful cast.
    const roll = ((seed + P.cast - 1) * 61) % 100
    const tier = roll < (bait ? 35 : 60) ? 0 : roll < (bait ? 75 : 90) ? 1 : 2
    P.fish = tier * 2 + spot
    P.phase = 'cast'
    onPhase(P.phase,spot)
    P.at = t
    P.tension = 0
    P.progress = 0
    P.reeling = false
    P.result = null
    P.message = 'The line arcs over the pines.'
    P.note = 'Let the float settle.'
  }
  function beginWait(t) {
    P.phase = 'wait'
    onPhase(P.phase,spot)
    P.at = t
    P.biteAt = t + delayFor(P.cast) + bait * 1100
    P.message = 'Watch the float. Wait for the tug.'
    P.note = 'Too early now will scare the fish.'
  }
  function beginBite(t) {
    P.phase = 'bite'
    onPhase(P.phase,spot)
    P.at = t
    P.biteUntil = P.biteAt + BITE_WINDOW
    P.message = 'A bite! Hook it now.'
    P.note = 'Press Space or tap the pond to set the hook.'
  }
  function beginReel(t) {
    P.phase = 'reel'
    onPhase(P.phase,spot)
    P.at = t
    P.hookAt = t
    P.tension = 34
    P.progress = 0
    P.reeling = true
    P.message = 'A fish is on. Hold to reel it in.'
    P.note = 'Release before the line sings, then reel again.'
  }
  function land(t) {
    const info = catalog[P.fish]
    const grams = P.bonus + 260 + Math.floor(P.fish/2)*400 + ((P.cast * 173 + state.total * 97) % 780)
    const result = {kind:P.fish, name:info.name, grams, color:info.color, bonus:P.bonus}
    P.at = t
    P.reeling = false
    P.tension = 0
    if (confirmCatch) {
      const cast = P.cast
      P.phase = 'confirming'
      P.progress = 0
      P.message = 'Confirming catch…'
      P.note = 'Waiting for the village.'
      const finish = accepted => {
        if (P.phase !== 'confirming' || P.cast !== cast) return
        if (accepted) showCatch()
        else fail('rejected', last ?? t, 'Catch not confirmed.', 'Check your bag and connection before casting again.')
      }
      const reply = confirmCatch(result)
      if (reply?.then) reply.then(finish, () => finish(false))
      else finish(reply)
      return
    }
    // The lake reducer owns its journal. Only pond catches are recorded here.
    state.total = Math.min(9999, state.total + 1)
    state.best = Math.max(state.best, grams)
    state.records[P.fish] = Math.max(state.records[P.fish],grams)
    state.catches.push({kind:P.fish, grams})
    if (state.catches.length > 8) state.catches.splice(0, state.catches.length - 8)
    showCatch()
    sink(result)

    function showCatch() {
      P.phase = 'landed'
      P.progress = LAND
      P.result = result
      P.message = `${info.name}, ${grams} g. ${info.rarity} catch!`
      P.note = line
    }
  }
  function fail(phase, t, message, note) {
    P.phase = phase
    onPhase('end',spot)
    P.at = t
    P.reeling = false
    if (phase !== 'snapped') P.tension = Math.min(P.tension, 99)
    P.message = message
    P.note = note
  }

  const api = {
    choose(place, lure) {
      if (api.view().active) return
      spot = place === 1 ? 1 : 0
      bait = lure === 1 ? 1 : 0
    },
    get phase() { return P.phase },
    view() {
      return {
        phase:P.phase,
        age:Math.max(0,(last??P.at)-P.at),
        untilBite:Math.max(0,P.biteAt-(last??P.at)),
        active:['cast','wait','bite','reel','confirming'].includes(P.phase),
        reeling:P.reeling,
        tension:Math.max(0, Math.min(SNAP, P.tension)),
        progress:Math.max(0, Math.min(LAND, P.progress)),
        message:P.message || idleLine(),
        note:P.note,
        result:P.result,
        best:state.best,
        total:state.total,
        catches:state.catches
      }
    },
    press(now,onShoal=false) {
      if (pausedAt !== null) return null
      const t = local(now)
      switch (P.phase) {
        case 'idle':
          beginCast(t,onShoal)
          return 'cast'
        case 'wait':
          fail('early', t, 'Too soon. You startled it.', 'Give the float time, then cast again.')
          return 'early'
        case 'bite':
          beginReel(t)
          return 'hook'
        case 'reel':
          if (P.reeling) return null
          P.reeling = true
          return 'reel'
        case 'landed': case 'rejected': case 'early': case 'late': case 'snapped':
          beginCast(t,onShoal)
          return 'cast'
        default:
          return null
      }
    },
    release() {
      if (P.phase === 'reel' && P.reeling) {
        P.reeling = false
        return true
      }
      return false
    },
    cancel(now) {
      if(api.view().active || (confirmCatch && P.phase==='landed'))onPhase('end',spot)
      const t = local(now)
      P.phase = 'idle'
      P.at = t
      P.reeling = false
      P.tension = 0
      P.progress = 0
      P.result = null
      P.message = idleLine()
      P.note = 'Space or a pond tap casts.'
    },
    pause(now) {
      if (pausedAt === null) {
        pausedAt = Number.isFinite(now) ? now : 0
        last = null
      }
    },
    resume(now) {
      if (pausedAt !== null) {
        offset += Math.max(0, (Number.isFinite(now) ? now : pausedAt) - pausedAt)
        pausedAt = null
        last = null
      }
    },
    step(now) {
      if (pausedAt !== null) return
      const t = local(now)
      if (last === null) last = t
      const dt = Math.max(0, Math.min(.25, (t - last) / 1000))
      last = t
      if (P.phase === 'cast') {
        if (t - P.at >= CAST_MS) beginWait(t)
      } else if (P.phase === 'wait') {
        if (t >= P.biteAt) beginBite(t)
      } else if (P.phase === 'bite') {
        if (t >= P.biteUntil) {
          fail('late', t, 'The tug faded before the hook was set.', 'Watch the float, then cast again.')
        }
      } else if (P.phase === 'reel') {
        const struggle = 55 + 26 * Math.sin((t - P.hookAt) * .00105) + 10 * Math.sin((t - P.hookAt) * .00047 + 1.3)
        if (P.reeling) {
          P.tension += dt * (13 + .62 * (struggle - 55))
          if (P.tension >= SLACK) P.progress += dt * 18
        } else {
          P.tension -= dt * 32
          P.progress = Math.max(0, P.progress - dt * 1.5)
        }
        if (P.tension < 0) P.tension = 0
        if (P.tension >= SNAP) {
          fail('snapped', t, 'Snap! The line broke.', 'Ease off sooner, then cast again.')
        } else if (P.progress >= LAND) {
          land(t)
        }
      } else if (P.phase in RESULT_HOLD && t - P.at >= RESULT_HOLD[P.phase]) {
        P.phase = 'idle'
        P.at = t
        P.tension = 0
        P.progress = 0
        P.result = null
        P.message = idleLine()
        P.note = 'Space or a pond tap casts.'
      }
    }
  }
  return api
}

function portrait(kind,catalog) {
  const fish = catalog[kind]
  const markings = [
    'M27 23Q46 19 66 23', 'M30 13l3 9m6-11 3 10m7-10 2 10',
    'M29 19h1m7-4h1m5 5h1m7-5h1m6 5h1', 'M27 22l6-5m4 5 6-6m4 6 6-5',
    'M32 15q5 9 10 1m9 3 6-4', 'M31 22l3-6 3 6 3-6 3 6 3-6 3 6 3-6 3 6'
  ]
  return `<svg viewBox="0 0 84 44" aria-hidden="true" fill="#${fish.color.toString(16)}" stroke="#24414a" stroke-linejoin="round" stroke-width="2">
    <g transform="${kind===0 || kind===3 ? 'translate(0 5) scale(1 .76)' : ''}">
    <path d="M29 14Q31 5 49 3L45 14M48 29L36 40L32 29M24 22Q12 12 3 10L8 22L3 35Q15 33 24 22" fill="${kind%2 ? '#f39358':'#6cbfc3'}"/>
    <path d="M18 22C37 2 68 7 80 22C71 38 36 38 18 22Z"/>
    <path d="M25 26Q49 31 77 23Q65 42 25 26" fill="#fff1ce" stroke="none"/>
    <path d="${markings[kind]}" fill="none" stroke="${kind===1 ? '#864633':'#fff5d2'}" stroke-width="${kind===4 ? 7:3}" stroke-linecap="round"/>
    <path d="M57 23Q50 23 43 29Q55 33 57 23M61 17Q56 23 62 28" fill="#ffd18c"/>
    <circle cx="69" cy="20" r="4" fill="#fff"/><circle cx="70" cy="20" r="1.5" fill="#24414a"/>
    </g></svg>`
}

const PANEL = `
<div class="fw">
  <div class="fw-scene" aria-hidden="true"></div>
  <div class="fw-shoal" aria-hidden="true">+${SHOAL_GRAMS} g</div>
  <div class="fw-strike" aria-hidden="true">!</div>
  <div class="fw-bar">
  <p class="fw-status" role="status" aria-live="polite" aria-atomic="true"></p>
  <div class="fw-setup">
    <select class="fw-spot" aria-label="Fishing spot">${SPOTS.map(name=>`<option>${name}</option>`).join('')}</select>
    <select class="fw-bait" aria-label="Bait"><option>Bread · 10%</option><option>Gold · 25%</option></select>
  </div>
  <div class="fw-meters">
    <div class="fw-meter" aria-hidden="true"><span>Line</span><strong class="fw-tension">0</strong></div>
    <div class="fw-track fw-tension-track" role="progressbar" aria-label="Line tension" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="No line out">
      <i class="fw-safe"></i><b class="fw-tension-fill"></b>
    </div>
    <div class="fw-meter" aria-hidden="true"><span>Catch</span><strong class="fw-catch">0%</strong></div>
    <div class="fw-track fw-catch-track" role="progressbar" aria-label="Catch progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="No fish on the line">
      <b class="fw-catch-fill"></b>
    </div>
  </div>
  <div class="fw-buttons">
    <button class="fw-main" type="button" aria-keyshortcuts="Space Enter">Cast</button>
    <button class="fw-stop" type="button" hidden>Stop</button>
  </div>
  <p class="fw-note spoken" id="fw-note"></p>
  </div>
  <details class="fw-book"><summary></summary><div class="fw-pages"></div>
    <p class="fw-log" aria-label="Catch log"></p>
  </details>
  <span class="fw-alert" role="alert"></span>
</div>`

const ACTIONS = {
  idle:'Cast', cast:'Casting…', wait:'Watch the float', bite:'Hook!', reel:'Hold to reel', confirming:'Confirming…'
}

export function open(ctx) {
  const root = ctx.root
  const catalog=ctx.catalog??FISH
  const state = ctx.state
  const bag = ctx.bag
  const leader=ctx.leader??ctx.actor
  const actor = Number.isInteger(leader) ? Math.max(0, Math.min(3, leader)) : 0
  const save = typeof ctx.save === 'function' ? ctx.save : () => false
  const sink = () => {
    const count = Number.isSafeInteger(bag?.fish) && bag.fish > 0 ? bag.fish : 0
    if (bag) bag.fish = Math.min(Number.MAX_SAFE_INTEGER, count + 1)
    save()
  }
  const g = game(state, sink, actor, catalog, ctx.castPhase, ctx.catchSink)
  root.innerHTML = PANEL
  const gear=ctx.model && pond(ctx)
  const $ = selector => root.querySelector(selector)
  const status = $('.fw-status'), main = $('.fw-main'), stop = $('.fw-stop')
  const tension = $('.fw-tension'), tensionBar = $('.fw-tension-track')
  const tensionFill = $('.fw-tension-fill'), safe = $('.fw-safe')
  const catchValue = $('.fw-catch'), catchBar = $('.fw-catch-track')
  const catchFill = $('.fw-catch-fill'), note = $('.fw-note'), log = $('.fw-log'), alert = $('.fw-alert')
  if (!status || !main || !stop || !tensionBar || !catchBar || !alert) throw Error('Fishing panel did not mount')
  const spot = $('.fw-spot'), bait = $('.fw-bait'), book = $('.fw-book')
  const setup = $('.fw-setup'), meters = $('.fw-meters'), water=$('.fw-scene')
  main.setAttribute('aria-describedby','fw-note')
  spot.selectedIndex = ctx.bank ?? (ctx.position?.x > POND.x ? 1 : 0)
  spot.disabled=ctx.bank!=null
  function journal() {
    $('summary').textContent = `Fish · ${state.records.filter(Boolean).length}/${catalog.length}`
    $('summary').setAttribute('aria-label','Fish journal, '+$('summary').textContent)
    $('.fw-pages').innerHTML = catalog.map((fish,i)=>`<div>${portrait(i,catalog)}<div>${fish.name}<small>${fish.rarity} · ${SPOTS[fish.spot]}</small></div>${state.records[i] ? `${state.records[i]} g` : '—'}</div>`).join('')
  }
  function choose(event) {
    if (event?.target !== bait) gear?.bank(spot.selectedIndex)
    if (gear && event && g.phase==='idle') aimAt(spot.selectedIndex)
    else g.choose(spot.selectedIndex,bait.selectedIndex)
    note.textContent = bait.selectedIndex ? 'Gold lure · Slower bite, 25% chance of a rare fish.' : 'Bread · Quick bite, 10% chance of a rare fish.'
  }
  const shoal = $('.fw-shoal')
  function aimAt(bank) {
    if (bank==null) return
    spot.selectedIndex=bank
    g.choose(bank,bait.selectedIndex)
    const label=gear.onShoal() ? `Cast · +${SHOAL_GRAMS} g` : 'Cast'
    if (main.textContent!==label) {
      main.textContent=label
      main.setAttribute('aria-label',label)
      status.textContent=gear.onShoal() ? 'On the shoal. Cast for extra weight.' : 'Outside the shoal.'
    }
  }
  if (gear) main.setAttribute('aria-keyshortcuts','Space Enter ArrowLeft ArrowRight ArrowUp ArrowDown')
  safe.style.width = '68%'
  safe.style.left = `${SLACK}%`
  let clock = 0, paintKey = '', hidden = false, keyAt = -Infinity
  const timeOf = event => Number.isFinite(event?.timeStamp) ? event.timeStamp : clock
  const unwire = []
  const on = (target, type, fn) => {
    target.addEventListener(type, fn)
    unwire.push([target, type, fn])
  }
  const paint = () => {
    const v = g.view()
    const line = Math.round(v.tension), caught = Math.round(v.progress)
    const key = `${v.phase}|${line}|${caught}|${v.message}|${v.reeling}|${state.total}|${state.best}`
    if (key === paintKey && root.getAttribute('data-phase') === v.phase) return
    const phaseChanged = root.getAttribute('data-phase') !== v.phase
    const tensionClass = v.tension >= SNAP ? 'broken' : v.tension > 84 ? 'hot' : v.tension >= SLACK ? 'good' : 'slack'
    paintKey = key
    if (phaseChanged) {
      const cue={cast:'swish',wait:'single_drip',bite:'pop_in',reel:'gear_ratchet',
        landed:'splash_small',early:'pop_out',late:'pop_out',snapped:'wet_splat'}[v.phase]
      if(cue)ctx.cue?.(cue)
      root.setAttribute('data-phase', v.phase)
      status.textContent = ({late:'Missed the bite',early:'Too soon',snapped:'Line broke'})[v.phase] ?? v.message
      main.textContent = ACTIONS[v.phase] ?? 'Cast again'
      main.setAttribute('aria-label', `${main.textContent}. ${v.phase === 'reel' ? 'Hold to reel, release to ease the line.' : 'Space or Enter casts, hooks and reels.'}`)
      main.setAttribute('aria-disabled', String(v.phase === 'cast' || v.phase === 'confirming'))
      shoal.hidden = !gear || v.active || v.phase==='landed'
      stop.hidden = v.phase==='confirming' || (!v.active && !(gear && v.phase==='landed'))
      stop.textContent = v.phase==='landed' ? 'Aim' : 'Stop'
      note.textContent = v.note || ''
      setup.hidden = book.hidden = log.hidden = v.active
      meters.hidden = v.phase!=='reel'
      if (v.active) book.open = false
      else {
        journal()
        log.textContent = catchLog()
        if (v.phase === 'idle') choose()
        if (v.result) {
          const {kind} = v.result
          gear?.catch(kind)
          const image = gear ? '' : ctx.catchPortrait ? '<canvas class="fw-portrait" width="208" height="136" aria-hidden="true"></canvas>' : portrait(kind,catalog)
          const landing=gear ? `${v.result.name} · ${v.result.grams} g` : v.message
          status.innerHTML = image + landing + `<small>${v.result.bonus ? 'Shoal +'+v.result.bonus+' g · ' : ''}Personal best · ${state.records[kind]} g</small>`
          ctx.catchPortrait?.(kind,$('.fw-portrait'))
        }
      }
      alert.textContent = v.phase === 'bite' ? 'A bite! Hook it now.' : ''
    }
    if (root.getAttribute('data-reeling') !== String(v.reeling)) root.setAttribute('data-reeling', String(v.reeling))
    if (root.getAttribute('data-tension') !== tensionClass) root.setAttribute('data-tension', tensionClass)
    if(v.phase==='reel') {
      const prompt=v.reeling ? (line>=70?'Release!':'Reeling…') : (line>54?'Ease off':'Hold to reel')
      if(main.textContent!==prompt) main.textContent=prompt
    }
    tension.textContent = String(line)
    tensionBar.setAttribute('aria-valuenow', String(line))
    tensionBar.setAttribute('aria-valuetext', tensionText(v))
    tensionFill.style.width = `${line}%`
    catchValue.textContent = `${caught}%`
    catchBar.setAttribute('aria-valuenow', String(caught))
    catchBar.setAttribute('aria-valuetext', v.phase === 'reel' ? `${caught} percent of the way to the dock` : caught ? 'Fish landed' : 'No fish on the line')
    catchFill.style.width = `${caught}%`
  }
  function catchLog() {
    if (!state.total) return 'Space or Enter to cast. You can also tap the pond.'
    const recent = state.catches.slice(-2).map(entry => `${catalog[entry.kind].name} ${entry.grams} g`).join(' · ')
    return `${state.total} fish${recent ? ` · ${recent}` : ''}`
  }
  function tensionText(v) {
    if (v.phase !== 'reel') return v.tension ? `${Math.round(v.tension)} of 100` : 'No line out'
    if (v.tension >= SNAP) return 'Line snapped'
    if (v.tension < SLACK) return 'Line slack, no catch progress'
    if (v.tension > 84) return 'Line near snapping, ease off'
    return 'Line steady'
  }
  function press() {
    g.press(clock,gear && !shoal.hidden && gear.onShoal())
    paint()
  }
  function release() {
    g.release()
    paint()
  }
  function cancel() {
    g.cancel(clock)
    paint()
  }

  for (const control of [main,water]) {
    on(control, 'pointerdown', event => {
      if (event.isPrimary===false || event.button>0) return
      if(control===water && gear && !g.view().active){
        const bank=gear.aim(event)
        if(bank===null)return
        if(bank!==undefined){
          spot.selectedIndex=bank
          g.choose(bank,bait.selectedIndex)
        }
      }
      control.setPointerCapture?.(event.pointerId)
      press()
    })
    for (const type of ['pointerup','pointercancel','lostpointercapture']) on(control,type,release)
  }
  // Assistive activation arrives as a click. Real pointer taps are suppressed
  // so they never act twice; a click while reeling eases the line instead.
  on(main, 'click', event => {
    const at = timeOf(event)
    if (event.detail > 0 || event.pointerType || at - keyAt < 600) return
    if (g.phase === 'reel' && g.view().reeling) {
      g.release()
      paint()
    } else {
      press()
    }
  })
  on(stop, 'click', cancel)
  on(spot, 'change', choose)
  on(bait, 'change', choose)
  on(water,'pointermove',event=>{
    if(!gear || event.pointerType!=='mouse' || g.phase!=='idle')return
    aimAt(gear.aim(event))
  })
  on(main, 'keydown', event => {
    // The host leaves Enter on focused buttons to the browser.
    if (event.key === 'Enter') {
      event.preventDefault()
      if (!event.repeat) press()
    }
  })
  on(main, 'keyup', event => { if (event.key === 'Enter') release() })
  if (typeof window !== 'undefined') on(window,'blur',release)
  if (typeof document !== 'undefined' && document.hidden) g.pause(clock)

  paint()
  const api = {
    pose:gear && (()=>gear.pose(g.phase==='landed')),
    view(data,w,h){
      let staged=data
      if(gear&&ctx.leader!=null&&data.player!==actor){
        // The lake frame is a clone. Swap staged transforms, never account ownership.
        function swap(buffer,start,count){
          const a=start+data.player*count,b=start+actor*count
          const saved=buffer.slice(a,a+count)
          buffer.copyWithin(a,b,b+count)
          buffer.set(saved,b)
        }
        swap(data.actors,0,4)
        swap(data.instances,data.scene[34]*16,96)
        swap(data.instances,data.scene[26]*16,16)
        staged={...data,player:actor}
      }
      gear?.view(staged,w,h,g.view(),clock)
      if(staged!==data)data.parts=staged.parts
    },
    key(event) {
      if (!event || event.ctrlKey || event.metaKey || event.altKey) return false
      if (gear && event.type==='keydown' && !shoal.hidden && !event.target?.closest?.('select,summary')) {
        const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.code]
        if (dir) {
          aimAt(gear.nudge(...dir))
          return true
        }
      }
      const primary = event.code === 'Space' || event.key === ' ' || event.code === 'Enter' || event.key === 'Enter'
      if (!primary) return false
      if (event.target === stop || event.target === spot || event.target === bait ||
          (event.target !== main && event.target?.closest?.('button,summary,select'))) return false
      keyAt = timeOf(event)
      if (event.type === 'keyup') {
        release()
        return true
      }
      if (event.repeat) return false
      press()
      return true
    },
    point(x, z, commit) {
      if (!Number.isFinite(x) || !Number.isFinite(z)) return false
      const {x:cx,z:cz}=ctx.geometry??POND
      if (Math.hypot(x - cx, z - cz) > POND.r + .6) return false
      if (commit) press()
      return true
    },
    frame(nowMs) {
      if (!Number.isFinite(nowMs)) return
      const isHidden = typeof document !== 'undefined' && document.hidden
      if (isHidden) {
        if (!hidden) { hidden = true; g.pause(clock) }
        clock = Math.max(clock, nowMs)
        return
      }
      if (hidden) { hidden = false; g.resume(Math.max(clock, nowMs)) }
      clock = Math.max(clock, nowMs)
      g.step(clock)
      paint()
    },
    dispose() {
      g.cancel(clock)
      for (const [target, type, fn] of unwire) {
        try { target.removeEventListener?.(type, fn) } catch {}
      }
      unwire.length = 0
      root.innerHTML = ''
    }
  }
  return api
}
