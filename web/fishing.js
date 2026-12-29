// Winter pond fishing. The pure loop below owns no DOM so the host can pause,
// cancel and reload it; open() builds the small illustrated panel around it.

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

const CAST_MS = 620
const BITE_WINDOW = 1300
const SLACK = 16
const SNAP = 100
const LAND = 100
const RESULT_HOLD = {landed:2400, early:1800, late:1800, snapped:2000}

function integer(value, max) {
  return Number.isSafeInteger(value) && value > 0 ? Math.min(max, value) : 0
}

export function restore(raw) {
  const total = integer(raw?.total, 9999)
  const best = integer(raw?.best, 9999)
  const records = FISH.map((_,i) => integer(Array.isArray(raw?.records) && raw.records[i],9999))
  const catches = []
  for (const entry of Array.isArray(raw?.catches) ? raw.catches : []) {
    const kind = entry?.kind
    const grams = integer(entry?.grams, 9999)
    if (!Number.isSafeInteger(kind) || kind < 0 || kind >= FISH.length || !grams) continue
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

export function game(state, sink = () => {}, actor = 0) {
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
  function beginCast(t) {
    P.cast++
    // Step through all 100 rolls, including after reopening a successful cast.
    const roll = ((seed + P.cast - 1) * 61) % 100
    const tier = roll < (bait ? 35 : 60) ? 0 : roll < (bait ? 75 : 90) ? 1 : 2
    P.fish = tier * 2 + spot
    P.phase = 'cast'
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
    P.at = t
    P.biteAt = t + delayFor(P.cast) + bait * 1100
    P.message = 'Watch the float. Wait for the tug.'
    P.note = 'Too early now will scare the fish.'
  }
  function beginBite(t) {
    P.phase = 'bite'
    P.at = t
    P.biteUntil = P.biteAt + BITE_WINDOW
    P.message = 'A bite! Hook it now.'
    P.note = 'Press Space or tap the pond to set the hook.'
  }
  function beginReel(t) {
    P.phase = 'reel'
    P.at = t
    P.hookAt = t
    P.tension = 34
    P.progress = 0
    P.reeling = true
    P.message = 'A fish is on. Hold to reel it in.'
    P.note = 'Release before the line sings, then reel again.'
  }
  function land(t) {
    const info = FISH[P.fish]
    const grams = 260 + Math.floor(P.fish/2)*400 + ((P.cast * 173 + state.total * 97) % 780)
    P.phase = 'landed'
    P.at = t
    P.reeling = false
    P.tension = 0
    P.progress = LAND
    P.result = {kind:P.fish, name:info.name, grams, color:info.color}
    state.total = Math.min(9999, state.total + 1)
    state.best = Math.max(state.best, grams)
    state.records[P.fish] = Math.max(state.records[P.fish],grams)
    state.catches.push({kind:P.fish, grams})
    if (state.catches.length > 8) state.catches.splice(0, state.catches.length - 8)
    P.message = `${info.name}, ${grams} g. ${info.rarity} catch!`
    P.note = line
    sink(P.result)
  }
  function fail(phase, t, message, note) {
    P.phase = phase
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
        active:['cast','wait','bite','reel'].includes(P.phase),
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
    press(now) {
      if (pausedAt !== null) return null
      const t = local(now)
      switch (P.phase) {
        case 'idle':
          beginCast(t)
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
        case 'landed': case 'early': case 'late': case 'snapped':
          beginCast(t)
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

function portrait(kind) {
  const fish = FISH[kind]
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
  <svg class="fw-scene" viewBox="0 0 320 156" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="fw-water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#488695"/><stop offset=".55" stop-color="#32707e"/><stop offset="1" stop-color="#24515c"/>
      </linearGradient>
      <linearGradient id="fw-snow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8eaf5"/>
      </linearGradient>
    </defs>
    <rect width="320" height="156" fill="#dceef9"/>
    <circle cx="272" cy="26" r="14" fill="#fff8de" opacity=".85"/>
    <path d="M0 112q38-24 78-17t86 6 78-2 78 11V156H0Z" fill="url(#fw-snow)"/>
    <path d="M0 112q38-24 78-17t86 6 78-2 78 11" fill="none" stroke="#bfd9ea" stroke-width="2.5" stroke-linejoin="round"/>
    <g fill="#236451" stroke="#184d46" stroke-width="2.5" stroke-linejoin="round">
      <path d="M24 104 40 54l16 50z"/><path d="M40 54 55 43l-4 15-11 4z" fill="#f4fbff"/>
      <path d="M282 108 297 64l15 44z"/><path d="M297 64 310 54l-3 14-10 3z" fill="#f4fbff"/>
    </g>
    <path d="M62 100q68-64 150-44l14 40H58z" fill="#f6fdff" stroke="#cfe2f0" stroke-width="2.5" stroke-linejoin="round"/>
    <g transform="translate(150 38)" stroke-linejoin="round">
      <path d="M-18 8-3-4l16 12z" fill="#815138"/><path d="M-18 8-3-4l16 12 2 2-18-1z" fill="#f7fdff" opacity=".9"/>
      <rect x="-15" y="8" width="28" height="18" rx="2" fill="#fff7e4" stroke="#815138" stroke-width="2"/>
      <rect x="-6" y="12" width="11" height="8" rx="2" fill="#ffdb8c" stroke="#de8d21" stroke-width="1.5"/>
      <path d="M-.5 12v8M-6 16h11" stroke="#815138" stroke-width="1"/>
      <path d="M10 8V2h5v6" fill="#613625" stroke="#613625" stroke-width="2"/>
    </g>
    <ellipse cx="184" cy="110" rx="118" ry="37" fill="url(#fw-water)" stroke="#f4fbff" stroke-width="3.5"/>
    <ellipse cx="184" cy="110" rx="111" ry="30" fill="none" stroke="#8fc4cf" stroke-width="1.2" opacity=".55"/>
    <g fill="none" stroke="#b6dbe2" stroke-width="1.6" opacity=".7">
      <path d="M100 106q20-8 40-2t42 2 44-3"/>
      <path d="M196 122q16-6 32-1t34 1 30-2"/>
      <path d="M228 98q12-4 24 0"/>
    </g>
    <path d="M166 126c10-4 22-3 28 2 4 4-6 8-14 5-10-4-14-6-14-7z" fill="#8fd0d8" opacity=".3"/>
    <ellipse cx="244" cy="100" rx="26" ry="7" fill="#fff8de" opacity=".14"/>
    <g stroke="#815138" stroke-width="2.5" stroke-linejoin="round">
      <rect x="2" y="126" width="100" height="13" rx="5" fill="#8d5c3c" transform="rotate(-5 52 132)"/>
      <rect x="26" y="141" width="88" height="12" rx="5" fill="#815138" transform="rotate(-5 70 147)"/>
      <path d="M30 137v19M104 126v19" stroke="#613625" stroke-width="5"/>
      <rect x="16" y="121" width="70" height="8" rx="4" fill="#fff7e4" transform="rotate(-5 51 125)"/>
    </g>
    <g transform="translate(112 132)" stroke="#613625" stroke-width="1.6" stroke-linejoin="round">
      <path d="M-13 0h26l-4 20h-18z" fill="#de8d21"/>
      <path d="M-11 4h22M-10 9h20M-9 14h18" stroke="#ad4729" stroke-width="2.4"/>
      <path d="M-9 0q3-9 9-10t9 10" fill="#ffdb8c"/>
    </g>
    <g class="fw-lantern" stroke="#55372a" stroke-width="2">
      <path d="M38 120V94" stroke-width="5"/><rect x="30" y="78" width="16" height="19" rx="2" fill="#ffc553"/>
      <path d="M26 78 38 68 50 78Z" fill="#b75236"/><path d="M38 81V94" stroke="#ffef9f" stroke-width="5"/>
    </g>
    <g class="fw-reeds" stroke-linecap="round" fill="none">
      <path d="M269 132l-6-31m12 30 1-39m4 37 8-23" stroke="#526e40" stroke-width="3"/>
      <path d="M263 102l-2-9m15 0v-9m12 22 3-8" stroke="#955330" stroke-width="6"/>
    </g>
    <path d="M82 124c14-18 32-50 42-80" fill="none" stroke="#734b33" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M124 44c8-10 15-12 20-11" fill="none" stroke="#613625" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M124 44c26 22 74 28 108 34" fill="none" stroke="#fff7e4" stroke-width="1.6" stroke-dasharray="5 4" stroke-linecap="round" opacity=".85"/>
    <ellipse class="fw-ring" cx="236" cy="80" rx="18" ry="8" fill="none" stroke="#d9f2f6" stroke-width="1.6" opacity="0"/>
    <ellipse class="fw-ring fw-ring-b" cx="236" cy="80" rx="11" ry="5" fill="none" stroke="#d9f2f6" stroke-width="1.6" opacity="0"/>
    <g transform="translate(236 80)"><g transform="scale(1.22)"><g class="fw-float">
      <path d="M0-9v6" stroke="#613625" stroke-width="2" stroke-linecap="round"/>
      <path d="M0-3a6 6 0 0 0-8 0v8h8z" fill="#ad4729"/>
      <path d="M-8 0h16a8 8 0 0 1-16 0z" fill="#fff7e4"/>
      <path d="M-8 0h16" stroke="#815138" stroke-width="1.6"/>
    </g></g></g>
    <circle cx="292" cy="22" r="2" fill="#fff" opacity=".85"/>
    <circle cx="256" cy="12" r="1.4" fill="#fff" opacity=".7"/>
    <circle cx="58" cy="24" r="1.6" fill="#fff" opacity=".75"/>
    <circle cx="146" cy="14" r="1.2" fill="#fff" opacity=".6"/>
    <circle cx="206" cy="34" r="1.5" fill="#fff" opacity=".55"/>
  </svg>
  <p class="fw-status" role="status" aria-live="polite" aria-atomic="true">The water is still. Cast when you are ready.</p>
  <div class="fw-setup">
    <label>Fishing spot<select class="fw-spot">${SPOTS.map(name=>`<option>${name}</option>`).join('')}</select></label>
    <label>Bait<select class="fw-bait"><option>Bread · Free</option><option>Gold lure · Free</option></select></label>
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
  <p class="fw-note">Space or a pond tap casts. The winter pond asks for no bait.</p>
  <p class="fw-log" aria-label="Catch log">No fish yet — the pond is patient.</p>
  <details class="fw-book"><summary></summary><div class="fw-pages"></div></details>
  <span class="fw-alert" role="alert"></span>
</div>`

const ACTIONS = {
  idle:'Cast', cast:'Casting…', wait:'Wait for the bite', bite:'Hook!', reel:'Hold to reel'
}

export function open(ctx) {
  const root = ctx.root
  const state = ctx.state
  const bag = ctx.bag
  const actor = Number.isInteger(ctx.actor) ? Math.max(0, Math.min(3, ctx.actor)) : 0
  const save = typeof ctx.save === 'function' ? ctx.save : () => false
  const sink = () => {
    const count = Number.isSafeInteger(bag?.fish) && bag.fish > 0 ? bag.fish : 0
    if (bag) bag.fish = Math.min(9999, count + 1)
    save()
  }
  const g = game(state, sink, actor)
  root.innerHTML = PANEL
  const $ = selector => root.querySelector(selector)
  const status = $('.fw-status'), main = $('.fw-main'), stop = $('.fw-stop')
  const tension = $('.fw-tension'), tensionBar = $('.fw-tension-track')
  const tensionFill = $('.fw-tension-fill'), safe = $('.fw-safe')
  const catchValue = $('.fw-catch'), catchBar = $('.fw-catch-track')
  const catchFill = $('.fw-catch-fill'), note = $('.fw-note'), log = $('.fw-log'), alert = $('.fw-alert')
  if (!status || !main || !stop || !tensionBar || !catchBar || !alert) throw Error('Fishing panel did not mount')
  const spot = $('.fw-spot'), bait = $('.fw-bait'), book = $('.fw-book')
  const setup = $('.fw-setup'), meters = $('.fw-meters')
  spot.selectedIndex = ctx.position?.x > POND.x ? 1 : 0
  function journal() {
    $('summary').textContent = `Fish journal · ${state.records.filter(Boolean).length} of ${FISH.length}${state.best ? ` · Best ${state.best} g` : ''}`
    $('.fw-pages').innerHTML = FISH.map((fish,i)=>`<div>${portrait(i)}<div>${fish.name}<small>${fish.rarity} · ${SPOTS[fish.spot]}</small></div>${state.records[i] ? `${state.records[i]} g` : '—'}</div>`).join('')
  }
  function choose() {
    g.choose(spot.selectedIndex,bait.selectedIndex)
    $('.fw-reeds').style.display = spot.selectedIndex ? '' : 'none'
    $('.fw-lantern').style.display = spot.selectedIndex ? 'none' : ''
    note.textContent = bait.selectedIndex ? 'Gold lure · Slower bite, 25% chance of a rare fish.' : 'Bread · Quick bite, 10% chance of a rare fish.'
  }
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
      root.setAttribute('data-phase', v.phase)
      status.textContent = v.message
      main.textContent = ACTIONS[v.phase] ?? 'Cast again'
      main.setAttribute('aria-label', `${main.textContent}. ${v.phase === 'reel' ? 'Hold to reel, release to ease the line.' : 'Space or Enter casts, hooks and reels.'}`)
      main.setAttribute('aria-disabled', String(v.phase === 'cast'))
      stop.hidden = !v.active
      note.textContent = v.note || ''
      setup.hidden = book.hidden = log.hidden = v.active
      meters.hidden = !v.active
      if (v.active) book.open = false
      else {
        journal()
        log.textContent = catchLog()
        if (v.phase === 'idle') choose()
        if (v.result) {
          const {kind} = v.result
          const image = ctx.catchPortrait ? '<canvas class="fw-portrait" width="208" height="136" aria-hidden="true"></canvas>' : portrait(kind)
          status.innerHTML = image + v.message + `<small>Personal best · ${state.records[kind]} g</small>`
          ctx.catchPortrait?.(kind,$('.fw-portrait'))
        }
      }
      alert.textContent = v.phase === 'bite' ? 'A bite! Hook it now.' : ''
    }
    if (root.getAttribute('data-reeling') !== String(v.reeling)) root.setAttribute('data-reeling', String(v.reeling))
    if (root.getAttribute('data-tension') !== tensionClass) root.setAttribute('data-tension', tensionClass)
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
    const recent = state.catches.slice(-2).map(entry => `${FISH[entry.kind].name} ${entry.grams} g`).join(' · ')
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
    g.press(clock)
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

  for (const control of [main,$('.fw-scene')]) {
    on(control, 'pointerdown', event => {
      if (event.isPrimary===false || event.button>0) return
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
    key(event) {
      if (!event || event.ctrlKey || event.metaKey || event.altKey) return false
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
      if (Math.hypot(x - POND.x, z - POND.z) > POND.r + .6) return false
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
