const VERSION = 1
const POTS = 6
export const GROW_MS = 8000
const MAX_COLOR = 0xffffff
const PINE = 0x6f9b78

// Row-major from the back shelf: x = -2, 0, 2 on each of z = -2, 0.
const CENTRES = [[-2, -2], [0, -2], [2, -2], [-2, 0], [0, 0], [2, 0]]
const PALETTE = [0xbfd9e8, 0xd9a7b4, 0xe6b45f, 0x9fc4a8]
const NAMES = ['Back left', 'Back middle', 'Back right', 'Front left', 'Front middle', 'Front right']
const STAGES = new Set(['dry', 'grow', 'ready'])
const WORDS = {empty: 'Empty pot', dry: 'Seed waiting', grow: 'Sprouting', ready: 'In bloom'}
const ACTION = {empty: 'Plant seed', dry: 'Water', grow: 'Growing', ready: 'Harvest'}
const ACTORS = ['Kevin', 'Helen', 'Filippe', 'Harry']
const SEEDS = {
  frostbell: {name:'Frostbell', color:0x66bcec},
  rose: {name:'Rose', color:0xec5573},
  turnip: {name:'Turnip', color:0xff942e},
  aurora: {name:'Aurora', color:0xb979f4},
}
const flowers = ['frostbell','rose','aurora']
const crossed = state => state.picked.includes('frostbell') && state.picked.includes('rose')

function fresh() {
  return {version: VERSION, picked: [], pots: new Array(POTS).fill(null)}
}

function colour(value, fallback) {
  return Number.isSafeInteger(value) && value >= 0 && value <= MAX_COLOR ? value : fallback
}

function potAt(index) {
  const x = CENTRES[index][0], z = CENTRES[index][1]
  return {kind: 'sprout', x, z, turn: index % 4, color: PINE}
}

// Missing, partial, corrupt and future feature saves all restart from empty pots.
export function restore(raw) {
  const state = fresh()
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return state
  if (raw.version != null && raw.version !== VERSION) return state
  let pots
  try { pots = raw.pots } catch { return state }
  if (!Array.isArray(pots)) return state
  if (Array.isArray(raw.picked)) {
    state.picked = flowers.filter(seed => raw.picked.includes(seed))
    if (!crossed(state)) state.picked = state.picked.filter(seed => seed !== 'aurora')
  }
  for (let i = 0; i < POTS; i++) {
    const pot = pots[i]
    if (!pot || typeof pot !== 'object' || Array.isArray(pot)) continue
    const stage = STAGES.has(pot.stage) ? pot.stage : null
    if (!stage) continue
    const seed = pot.seed
    if (seed !== undefined && (typeof seed !== 'string' || !Object.hasOwn(SEEDS,seed))) continue
    if (seed === 'aurora' && !crossed(state)) continue
    const remaining = stage !== 'grow' ? 0 : Number.isFinite(pot.remaining) && pot.remaining > 0
      ? Math.min(GROW_MS, Math.ceil(pot.remaining)) : GROW_MS
    state.pots[i] = seed ? {stage, remaining, seed, color: SEEDS[seed].color}
      : {stage, remaining, color: colour(pot.color, PALETTE[i % PALETTE.length])}
  }
  return state
}

export function plant(state, index, seed = 'frostbell') {
  if (typeof seed !== 'string' || !Object.hasOwn(SEEDS,seed)) return false
  if (!state || !Number.isInteger(index) || index < 0 || index >= POTS) return false
  if (state.pots[index] || (seed === 'aurora' && !crossed(state))) return false
  state.pots[index] = {stage: 'dry', remaining: 0, seed, color: SEEDS[seed].color}
  return true
}

export function water(state, index) {
  const pot = state?.pots?.[index]
  if (!pot || pot.stage !== 'dry') return false
  pot.stage = 'grow'
  pot.remaining = GROW_MS
  return true
}

export function grow(state, ms) {
  const opened = []
  if (!state || !Number.isFinite(ms) || ms <= 0) return opened
  const step = Math.min(ms, 60000)
  for (let i = 0; i < POTS; i++) {
    const pot = state.pots[i]
    if (pot?.stage !== 'grow') continue
    pot.remaining -= step
    if (pot.remaining <= 0) {
      pot.stage = 'ready'
      pot.remaining = 0
      opened.push(i)
    }
  }
  return opened
}

export function advance(state, elapsedMs) {
  return grow(state, elapsedMs).length > 0
}

function doubleYield(state, index) {
  const pot = state.pots[index]
  if (index % 3 !== 1 || pot?.seed !== 'turnip' || pot.stage !== 'ready' || !state.picked.includes('aurora')) return false
  return [index-1,index+1].every(i => state.pots[i]?.stage === 'ready' && state.pots[i].seed !== 'turnip')
}

export function harvest(state, index, bag) {
  const pot = state?.pots?.[index]
  if (!pot || pot.stage !== 'ready') return false
  const seed = pot.seed ?? 'frostbell'
  const yieldCount = doubleYield(state,index) ? 2 : 1
  const item = seed === 'turnip' ? 'vegetable' : 'flower'
  if (item === 'flower' && !state.picked.includes(seed)) state.picked.push(seed)
  state.pots[index] = null
  if (bag && typeof bag === 'object') {
    const count = Number.isSafeInteger(bag[item]) && bag[item] > 0 ? bag[item] : 0
    bag[item] = Math.min(9999, count + yieldCount)
  }
  return true
}

export function scenery(state) {
  const props = []
  for (let i = 0; i < POTS; i++) {
    const pot = state?.pots?.[i]
    if (!pot) continue
    const base = potAt(i)
    props.push(pot.stage === 'ready'
      ? {...base, kind: pot.seed === 'turnip' ? 'vegetable' : 'bloom', color: colour(pot.color, PALETTE[i % PALETTE.length])}
      : pot.stage === 'grow' ? {...base, color: pot.color} : base)
  }
  return props
}

const ART = {
  empty: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M10 31h28l-3 12q-1 3-4 3H17q-3 0-4-3z" fill="#c8794b"/>
    <path d="M34 31l-3 12q-1 3-4 3h-3l2-15z" fill="#a75f39"/>
    <rect x="9" y="26" width="30" height="6" rx="3" fill="#d99a6b"/>
    <ellipse cx="24" cy="31" rx="12" ry="3" fill="#4b3125"/>
    <path d="M9 27q6-4 15-1 9 3 15 2v-3q-6 1-15-2-9-2-15 1z" fill="#f3f8fb"/>
  </svg>`,
  dry: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M10 31h28l-3 12q-1 3-4 3H17q-3 0-4-3z" fill="#c8794b"/>
    <path d="M34 31l-3 12q-1 3-4 3h-3l2-15z" fill="#a75f39"/>
    <rect x="9" y="26" width="30" height="6" rx="3" fill="#d99a6b"/>
    <path d="M12 30q12-8 24 0v4H12z" fill="#5a3b29"/>
    <circle cx="19" cy="29" r="1.2" fill="#e8c27a"/>
    <circle cx="24" cy="30.5" r="1.2" fill="#e8c27a"/>
    <circle cx="29" cy="29" r="1.2" fill="#e8c27a"/>
    <path d="M38 19q3 4 0 6-3-2 0-6z" fill="#a9d3e8"/>
  </svg>`,
  grow: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M10 31h28l-3 12q-1 3-4 3H17q-3 0-4-3z" fill="#c8794b"/>
    <path d="M34 31l-3 12q-1 3-4 3h-3l2-15z" fill="#a75f39"/>
    <rect x="9" y="26" width="30" height="6" rx="3" fill="#d99a6b"/>
    <ellipse cx="24" cy="30" rx="12" ry="3" fill="#4b3125"/>
    <path d="M24 29q-1-8 0-11" stroke="#6f9b78" stroke-width="2.4" fill="none"/>
    <path d="M23.5 20q-7-1-8-7 7 0 8 7z" fill="#7fae85"/>
    <path d="M24.5 22q7-2 8-8-7 1-8 8z" fill="#95bf92"/>
    <path d="M15 14q5-4 11-2-5 4-11 2z" fill="#f3f8fb" opacity=".8"/>
  </svg>`,
}

function botanical(seed, potted = false) {
  const color = '#' + SEEDS[seed].color.toString(16)
  const petals = seed === 'aurora' ? 8 : seed === 'rose' ? 5 : 6
  const radius = seed === 'aurora' ? 3 : seed === 'rose' ? 6 : 5
  const head = seed === 'turnip'
    ? `<path fill="#68a248" d="M24 15Q8 14 9 3Q21 2 24 15Q26 1 39 3Q37 15 24 15"/>
       <path fill="${color}" d="M12 18C12 7 36 7 36 18Q36 25 24 32Q12 25 12 18"/>
       <path fill="#fff2b3" d="M14 21Q24 25 34 21L24 32Z"/>`
    : `<path fill="#488856" d="M23 32V15H25V27Q31 20 37 23Q34 30 25 30V32M24 29Q13 29 11 21Q19 19 24 29"/>
       ${Array.from({length:petals},(_,i)=>`<ellipse transform="rotate(${360*i/petals} 24 14)" cx="24" cy="7" rx="${radius}" ry="6" fill="${color}"/>`).join('')}
       <circle cx="24" cy="14" r="5" fill="#ffca50"/>
       <circle cx="23" cy="12" r="2" fill="#fff0ae"/>`
  if (potted) return ART.empty.replace('</svg>', `<g transform="translate(2 0) scale(.92)">${head}</g></svg>`)
  return `<svg viewBox="0 0 48 34" aria-hidden="true">${head}</svg>`
}

function crop(pot) {
  return SEEDS[pot.seed ?? 'frostbell'].name
}

function stageAt(state, index) {
  return state.pots[index]?.stage ?? 'empty'
}

function label(state, index) {
  const stage = stageAt(state, index)
  const timer = stage === 'grow'
    ? `, ${amount(secondsLeft(state.pots[index]), 'second')} left` : ''
  const pot = state.pots[index]
  const words = stage === 'ready' && pot.seed === 'turnip' ? 'ripe' : WORDS[stage].toLowerCase()
  return `${NAMES[index]} pot, ${pot ? crop(pot) + ', ' : ''}${words}${timer}. ${doubleYield(state,index) ? 'Harvest 2' : ACTION[stage]}`
}

function amount(count, noun) {
  return `${count} ${noun}${count === 1 ? '' : 's'}`
}

function secondsLeft(pot) {
  return Math.max(1, Math.ceil((pot?.remaining ?? GROW_MS) / 1000))
}

export function open(ctx) {
  if (!ctx || !ctx.root) throw Error('Greenhouse needs a content root')
  const doc = ctx.root.ownerDocument ?? globalThis.document
  const state = ctx.state ?? restore(undefined)
  const bag = ctx.bag ?? {flower: 0}
  let last, persistedAt = 0, hovered, active = 0, dead = false

  const root = doc.createElement('div')
  root.className = 'gh'

  const lead = doc.createElement('p')
  lead.className = 'gh-lead'
  const actor = Number.isInteger(ctx.actor) ? ctx.actor : 0
  const who = doc.createElement('strong')
  who.textContent = ACTORS[actor % 4]
  lead.append(who, ' · Free seeds')
  let selected = 'frostbell'
  const tray = doc.createElement('div')
  tray.className = 'gh-seeds'
  tray.setAttribute('role','group')
  tray.setAttribute('aria-label','Free seeds')
  for (const [seed, {name}] of Object.entries(SEEDS)) {
    const button = doc.createElement('button')
    button.type = 'button'
    button.dataset.seed = seed
    button.innerHTML = botanical(seed) + name
    button.addEventListener('click', () => {
      if (dead || button.disabled) return
      selected = seed
      updateBag()
      say(`${name} selected. Tap an empty pot.`)
    })
    tray.append(button)
  }

  const shelf = doc.createElement('div')
  shelf.className = 'gh-shelf'
  shelf.setAttribute('role', 'group')
  shelf.setAttribute('aria-label', 'Six pots, back row then front row')

  const bagLine = doc.createElement('p')
  bagLine.className = 'gh-bag'
  const bagCount = doc.createElement('strong')
  bagCount.className = 'gh-count'
  bagLine.append('Bag ', bagCount)

  const live = doc.createElement('p')
  live.className = 'gh-live'
  live.setAttribute('role', 'status')
  live.setAttribute('aria-live', 'polite')
  live.textContent = doubleYield(state,1) || doubleYield(state,4) ? 'Pick the middle turnip first for two!'
    : state.pots.some(p => p?.stage === 'ready') ? 'Tap a golden pot to harvest.'
    : state.pots.some(p => p?.stage === 'dry') ? 'Tap a blue pot to water it.'
    : 'Choose a free seed, then tap a pot.'

  const buttons = []
  for (let i = 0; i < POTS; i++) {
    const button = doc.createElement('button')
    button.type = 'button'
    button.className = 'gh-pot'
    button.dataset.pot = String(i)
    button.addEventListener('click', () => act(i))
    button.addEventListener('pointerenter', () => mark(i))
    button.addEventListener('focus', () => { active = i })
    shelf.append(button)
    buttons.push(button)
  }

  const hint = doc.createElement('p')
  hint.className = 'gh-hint'
  hint.setAttribute('aria-live','polite')
  root.append(lead, tray, shelf, live, hint, bagLine)
  ctx.root.replaceChildren(root)

  function say(text) {
    live.textContent = text
  }

  function updateBag() {
    bagCount.textContent = `${amount(bag.flower ?? 0, 'flower')} · ${amount(bag.vegetable ?? 0, 'vegetable')}`
    for (const button of tray.children) {
      const seed = button.dataset.seed
      button.disabled = seed === 'aurora' && !crossed(state)
      button.setAttribute('aria-pressed', String(selected === seed))
      button.dataset.picked = String(state.picked.includes(seed))
      button.setAttribute('aria-label', SEEDS[seed].name + (state.picked.includes(seed) ? ', collected' : ''))
    }
    hint.textContent = state.picked.includes('aurora') ? 'Bouquet complete! Pick a ripe turnip between two blooms for double yield.'
      : crossed(state) ? 'Grow and pick Aurora to finish your bouquet.'
      : `Pick Frostbell + Rose to unlock Aurora · ${state.picked.length}/2`
  }

  function paint(index) {
    const stage = stageAt(state, index)
    const button = buttons[index]
    button.dataset.stage = stage
    button.setAttribute('aria-label', label(state, index))
    button.disabled = stage === 'grow'
    const pot = state.pots[index]
    const art = stage === 'ready' ? botanical(pot.seed ?? 'frostbell', true) : ART[stage]
    const action = stage === 'grow' ? `${secondsLeft(pot)}s`
      : doubleYield(state,index) ? 'Harvest 2' : stage === 'empty' ? 'Plant' : ACTION[stage]
    button.innerHTML = `<div class="gh-art">${art}</div>
      <div class="gh-copy"><strong>${pot ? crop(pot) : 'Empty'}</strong>
        <div class="gh-action">${action}</div></div>`
    if (index === hovered) button.dataset.hover = 'true'
  }

  function paintAll() {
    for (let i = 0; i < POTS; i++) paint(i)
    updateBag()
  }

  function mark(index) {
    if (hovered === index) return
    if (hovered != null && hovered >= 0) delete buttons[hovered].dataset.hover
    hovered = index
    if (index != null && index >= 0) buttons[index].dataset.hover = 'true'
  }

  function act(index) {
    if (dead) return false
    if (!Number.isInteger(index) || index < 0 || index >= POTS) return false
    active = index
    const stage = stageAt(state, index)
    let changed = false
    if (stage === 'empty') {
      changed = plant(state, index, selected)
      say(changed ? `${SEEDS[selected].name} planted. Tap again to water.` : 'That pot is already taken.')
    } else if (stage === 'dry') {
      changed = water(state, index)
      say(changed ? 'Watered! Ready in 8 seconds.' : 'That pot is already watered.')
    } else if (stage === 'ready') {
      const name = doubleYield(state,index) ? 'Two turnips' : crop(state.pots[index])
      changed = harvest(state, index, bag)
      say(changed ? `${name} added to your bag.` : 'This bloom is already gathered.')
    } else {
      say(`${amount(secondsLeft(state.pots[index]), 'second')} until harvest.`)
    }
    if (changed) {
      persist()
      paintAll()
    }
    return changed
  }

  function persist() {
    try { ctx.save() } catch { /* keep playing in memory */ }
    persistedAt = last ?? 0
  }

  function frame(now) {
    if (dead) return
    if (doc.hidden || (typeof document !== 'undefined' && document.hidden)) {
      last = undefined
      return
    }
    if (!Number.isFinite(now)) return
    const delta = last == null ? 0 : Math.min(250, Math.max(0, now - last))
    last = now
    if (delta > 0) {
      const opened = grow(state, delta)
      for (const index of opened) {
        say(`${crop(state.pots[index])} ready in the ${NAMES[index].toLowerCase()} pot.`)
      }
      if (opened.length) {
        if (doubleYield(state,1) || doubleYield(state,4)) say('Pick the middle turnip first for two!')
        paintAll()
        persist()
      }
      else if (state.pots.some(pot => pot?.stage === 'grow') &&
        now - persistedAt >= 1000) {
        persist()
        for (let i = 0; i < POTS; i++) {
          if (state.pots[i]?.stage === 'grow') paint(i)
        }
      }
    }
  }

  function point(x, z, commit) {
    if (dead) return false
    let index = -1
    for (let i = 0; i < POTS; i++) {
      if (Math.abs(x - CENTRES[i][0]) <= 0.75 && Math.abs(z - CENTRES[i][1]) <= 0.75) {
        index = i
        break
      }
    }
    mark(index)
    if (index < 0) return false
    if (commit) act(index)
    else active = index
    return true
  }

  function focusAt(index) {
    const button = buttons[index]
    if (button && !button.disabled) {
      button.focus()
      active = index
    }
  }

  function neighbour(from, keyName) {
    if (keyName === 'ArrowLeft' || keyName === 'ArrowRight') {
      const row = Math.floor(from / 3), col = from % 3
      const next = row * 3 + col + (keyName === 'ArrowLeft' ? -1 : 1)
      if (col + (keyName === 'ArrowLeft' ? -1 : 1) < 0 ||
        col + (keyName === 'ArrowLeft' ? -1 : 1) > 2) return -1
      return buttons[next].disabled ? -1 : next
    }
    const next = from + (keyName === 'ArrowUp' ? -3 : 3)
    return next >= 0 && next < POTS && !buttons[next].disabled ? next : -1
  }

  function key(event) {
    if (dead) return false
    const keyName = event.key
    if (keyName !== 'ArrowLeft' && keyName !== 'ArrowRight' &&
      keyName !== 'ArrowUp' && keyName !== 'ArrowDown') return false
    event.preventDefault?.()
    const from = buttons.indexOf(doc.activeElement ?? null)
    const next = neighbour(from < 0 ? active : from, keyName)
    if (next >= 0) focusAt(next)
    return true
  }

  function dispose() {
    if (dead) return
    dead = true
    if (state.pots.some(pot => pot?.stage === 'grow') && last != null) {
      persist()
    }
    hovered = undefined
    root.remove?.()
    if (ctx.root.contains(root)) ctx.root.replaceChildren()
  }

  paintAll()
  return {key, point, frame, dispose}
}
