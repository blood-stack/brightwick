// Greenhouse: six clay pots on two sunny shelves. Plant free frostbell seeds,
// water once, watch the sprouts wake, then gather one bloom per pot and replant.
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
const LINES = [
  'tends the shelf with cold hands and warm soil.',
  'tucks each pot in before the watering can.',
  'lines the shelf and counts every bloom.',
  'keeps the aisle clear and the kettle warm.',
]

function fresh() {
  return {version: VERSION, pots: new Array(POTS).fill(null)}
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
  for (let i = 0; i < POTS; i++) {
    const pot = pots[i]
    if (!pot || typeof pot !== 'object' || Array.isArray(pot)) continue
    const stage = STAGES.has(pot.stage) ? pot.stage : null
    if (!stage) continue
    const fallback = PALETTE[i % PALETTE.length]
    if (stage === 'ready') {
      state.pots[i] = {stage, remaining: 0, color: colour(pot.color, fallback)}
    } else if (stage === 'dry') {
      state.pots[i] = {stage, remaining: 0, color: colour(pot.color, fallback)}
    } else {
      // A damaged timer must never hand out a finished bloom.
      const left = Number.isFinite(pot.remaining) && pot.remaining > 0
        ? Math.min(GROW_MS, Math.round(pot.remaining))
        : GROW_MS
      state.pots[i] = {stage, remaining: left, color: colour(pot.color, fallback)}
    }
  }
  return state
}

export function plant(state, index) {
  if (!state || !Number.isInteger(index) || index < 0 || index >= POTS) return false
  if (state.pots[index]) return false
  state.pots[index] = {stage: 'dry', remaining: 0, color: PALETTE[index % PALETTE.length]}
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

export function harvest(state, index, bag) {
  const pot = state?.pots?.[index]
  if (!pot || pot.stage !== 'ready') return false
  state.pots[index] = null
  if (bag && typeof bag === 'object') {
    const count = Number.isSafeInteger(bag.flower) && bag.flower > 0 ? bag.flower : 0
    bag.flower = Math.min(9999, count + 1)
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
      ? {...base, kind: 'bloom', color: colour(pot.color, PALETTE[i % PALETTE.length])}
      : base)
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
  ready: `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <path d="M10 31h28l-3 12q-1 3-4 3H17q-3 0-4-3z" fill="#c8794b"/>
    <path d="M34 31l-3 12q-1 3-4 3h-3l2-15z" fill="#a75f39"/>
    <rect x="9" y="26" width="30" height="6" rx="3" fill="#d99a6b"/>
    <ellipse cx="24" cy="30" rx="12" ry="3" fill="#4b3125"/>
    <path d="M24 29q-2-9 0-14" stroke="#6f9b78" stroke-width="2.4" fill="none"/>
    <path d="M23.5 22q-8 0-9-6 7 1 9 6z" fill="#7fae85"/>
    <path d="M24 18q-5-2-4-8 6 2 4 8z" fill="#95bf92"/>
    <ellipse cx="24" cy="12" rx="5.5" ry="4.5" fill="#bfd9e8"/>
    <path d="M23 8q2-2 4-1-1 2-4 1z" fill="#f3f8fb"/>
    <circle cx="24" cy="14" r="1.6" fill="#e6b45f"/>
    <circle cx="21.5" cy="11" r=".9" fill="#ffffff8f"/>
  </svg>`,
}

function stageAt(state, index) {
  return state.pots[index]?.stage ?? 'empty'
}

function label(state, index) {
  const stage = stageAt(state, index)
  const timer = stage === 'grow'
    ? `, ${secondsLeft(state.pots[index])} seconds left` : ''
  return `${NAMES[index]} pot, ${WORDS[stage].toLowerCase()}${timer}. ${ACTION[stage]}`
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
  lead.append(who, doc.createTextNode(' · ' + LINES[actor % 4]))

  const shelf = doc.createElement('div')
  shelf.className = 'gh-shelf'
  shelf.setAttribute('role', 'group')
  shelf.setAttribute('aria-label', 'Six clay pots, two shelves')

  const bagLine = doc.createElement('p')
  bagLine.className = 'gh-bag'
  const bagCount = doc.createElement('strong')
  bagCount.className = 'gh-count'
  bagLine.append(doc.createTextNode('Bag: '), bagCount)

  const live = doc.createElement('p')
  live.className = 'gh-live'
  live.setAttribute('role', 'status')
  live.setAttribute('aria-live', 'polite')
  live.textContent = 'One free frostbell seed for every empty pot.'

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
  hint.textContent = 'Plant free, water once, then harvest. Arrows move between pots; Enter works one.'

  root.append(lead, shelf, bagLine, live, hint)
  ctx.root.replaceChildren(root)

  function say(text) {
    live.textContent = text
  }

  function updateBag() {
    const count = Number.isSafeInteger(bag.flower) && bag.flower > 0 ? bag.flower : 0
    bagCount.textContent = String(count)
    bagLine.setAttribute('aria-label', `Bag holds ${count} frostbell${count === 1 ? '' : 's'}`)
  }

  function paint(index) {
    const stage = stageAt(state, index)
    const button = buttons[index]
    button.dataset.stage = stage
    button.setAttribute('aria-label', label(state, index))
    button.disabled = stage === 'grow'
    button.innerHTML = `<div class="gh-art">${ART[stage]}</div>
      <div class="gh-copy">
        <strong class="gh-name">${NAMES[index]}</strong>
        <div class="gh-state">${WORDS[stage]}</div>
        <div class="gh-action">${stage === 'grow' ? `${secondsLeft(state.pots[index])}s` : ACTION[stage]}</div>
      </div>`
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
    if (!Number.isInteger(index) || index < 0 || index >= POTS) return false
    active = index
    const stage = stageAt(state, index)
    let changed = false
    if (stage === 'empty') {
      changed = plant(state, index)
      say(changed ? `A frostbell seed settles into ${NAMES[index].toLowerCase()}. Water it next.` : 'That pot is already taken.')
    } else if (stage === 'dry') {
      changed = water(state, index)
      say(changed ? 'The seed drinks. Keep the shelf warm while it sprouts.' : 'That pot is already watered.')
    } else if (stage === 'ready') {
      changed = harvest(state, index, bag)
      say(changed ? 'One frostbell gathered for the bag. Replant whenever you like.' : 'This bloom is already gathered.')
    } else {
      say(`${secondsLeft(state.pots[index])} seconds until the frostbell opens.`)
    }
    if (changed) {
      try { ctx.save() } catch { /* keep playing in memory */ }
      persistedAt = last ?? 0
      paint(index)
      updateBag()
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
        paint(index)
        say(`The ${NAMES[index].toLowerCase()} frostbell opened. Harvest when ready.`)
      }
      if (opened.length) persist()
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
