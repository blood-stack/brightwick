// Brightwick courtyard paving editor.
// Owns no DOM at module load and writes no storage directly; the host supplies
// ctx.save, ctx.preview, ctx.allowed and the world renderer.

const LIMIT = 160
const PATTERNS = ['Stone', 'Round', 'Columns', 'Rows']

function pattern(tile) {
  return Number.isInteger(tile?.turn) && tile.turn > 0 && tile.turn < PATTERNS.length ? tile.turn : 0
}

const MIN = -11
const MAX = 11

export const PALETTE = Object.freeze([
  {value: 0xd9a45f, name: 'Honey stone'},
  {value: 0x3f6b57, name: 'Pine green'},
  {value: 0xeaf3f7, name: 'Snow quartz'},
  {value: 0xa8553d, name: 'Brick clay'},
  {value: 0x7c8792, name: 'Slate grey'},
  {value: 0x8a5570, name: 'Heather'}
])

const WALKERS = ['Kevin', 'Helen', 'Filippe', 'Harry']

// Existing courtyard fixtures. Squares cover the cottages and bench; circles
// cover the tree, pond, snowmen and their snow piles.
const FIXTURES = [
  {x: -7, z: -7, rx: 2.7, rz: 2.4},
  {x: 0, z: -8, rx: 2.7, rz: 2.4},
  {x: 7, z: -7, rx: 2.7, rz: 2.4},
  {x: 0, z: 10, r: 1.7},
  {x: 6, z: 3, r: 2.8},
  {x: -5, z: 2, rx: 1.9, rz: 0.9},
  // Keep both thresholds and the cells in front of them walkable.
  {x: -7, z: -5, rx: 1.2, rz: 1.2},
  {x: 0, z: -6, rx: 1.2, rz: 1.2}
]

const SNOWMEN = [
  [-3.85, -1.35, 0.48],
  [3.9, -0.65, 0.48],
  [-4.65, -2.85, 0.85],
  [4.7, -2.7, 1.0],
  [-8.4, 0.1, 1.25],
  [9.2, -0.65, 1.12],
  [-6.3, 7.5, 0.96],
  [6.8, 8.3, 1.2]
]

const PILES = [
  [-4.59, -1.17, 0.5],
  [-3.11, -1.17, 0.5],
  [3.16, -0.47, 0.5],
  [4.64, -0.47, 0.5]
]

function inside(x, z) {
  return Number.isInteger(x) && Number.isInteger(z) && x >= MIN && x <= MAX && z >= MIN && z <= MAX
}

function blocked(x, z) {
  for (const fixture of FIXTURES) {
    const dx = x - fixture.x, dz = z - fixture.z
    if (fixture.r != null) {
      if (dx * dx + dz * dz <= fixture.r * fixture.r) return true
    } else if (Math.abs(dx) <= fixture.rx && Math.abs(dz) <= fixture.rz) return true
  }
  for (const [x0, z0, radius] of [...SNOWMEN, ...PILES]) {
    const dx = x - x0, dz = z - z0, reach = radius + 0.4
    if (dx * dx + dz * dz <= reach * reach) return true
  }
  return false
}

function safeColor(value) {
  return Number.isInteger(value) && value >= 0 && value <= 0xffffff
}

function paletteColor(value) {
  return PALETTE.some(entry => entry.value === value)
}

function clamp(value) {
  return Math.max(MIN, Math.min(MAX, value))
}

function colourHex(value) {
  return '#' + value.toString(16).padStart(6, '0')
}

function usableTile(tile) {
  if (!tile || !inside(tile.x, tile.z) || blocked(tile.x, tile.z) || !safeColor(tile.color)) return false
  return true
}

export function restore(raw) {
  const state = {tiles: [], color: PALETTE[0].value, tool: 'paint'}
  if (raw && typeof raw === 'object') {
    if (safeColor(raw.color) && paletteColor(raw.color)) state.color = raw.color
    if (raw.tool === 'erase') state.tool = 'erase'
  }
  const saved = Array.isArray(raw?.tiles) ? raw.tiles.slice(0, 1024) : []
  for (const tile of saved) {
    if (!usableTile(tile)) continue
    const at = state.tiles.findIndex(item => item.x === tile.x && item.z === tile.z)
    const clean = {x: tile.x, z: tile.z, color: tile.color}
    if (pattern(tile)) clean.turn = tile.turn
    if (at >= 0) state.tiles[at] = clean
    else if (state.tiles.length < LIMIT) state.tiles.push(clean)
  }
  return state
}

export function scenery(state) {
  const tiles = Array.isArray(state?.tiles) ? state.tiles : []
  const seen = new Set()
  const result = []
  for (const tile of tiles) {
    if (result.length >= LIMIT || !usableTile(tile)) continue
    const cell = tile.x + ',' + tile.z
    if (seen.has(cell)) continue
    seen.add(cell)
    result.push({kind: 'path', x: tile.x, z: tile.z, turn: pattern(tile), color: tile.color})
  }
  return result
}

export function open(ctx) {
  if (!ctx || typeof ctx !== 'object') throw Error('Paving needs an activity context')
  const state = ctx.state && typeof ctx.state === 'object' ? ctx.state : restore(null)
  ctx.state = state
  if (!Array.isArray(state.tiles)) state.tiles = []
  state.tiles.length = Math.min(state.tiles.length, LIMIT)
  if (!safeColor(state.color) || !paletteColor(state.color)) state.color = PALETTE[0].value
  if (state.tool !== 'erase') state.tool = 'paint'

  const history = []
  let turn = 0
  let stroke = null
  let active = true
  let clearArmed = false
  let mounted

  const position = ctx.position && Number.isFinite(ctx.position.x) && Number.isFinite(ctx.position.z)
    ? ctx.position : {x: 0, z: 3}
  let cursor = {x: clamp(Math.round(position.x)), z: clamp(Math.round(position.z))}

  function find(x, z) {
    return state.tiles.findIndex(tile => tile.x === x && tile.z === z)
  }

  function permitted(x, z) {
    if (typeof ctx.allowed !== 'function') return true
    try { return ctx.allowed(x, z) === true } catch { return false }
  }

  function canPaint(x, z) {
    if (!inside(x, z) || blocked(x, z) || !permitted(x, z)) return false
    return find(x, z) >= 0 || state.tiles.length < LIMIT
  }

  function canErase(x, z) {
    return inside(x, z) && !blocked(x, z) && permitted(x, z) && find(x, z) >= 0
  }

  function persist() {
    try { ctx.save?.() } catch { /* Keep playing in memory when storage is denied. */ }
  }

  function update() {
    if (!mounted) return
    mounted.shape.textContent = PATTERNS[turn] + ' ↻'
    mounted.shape.setAttribute('aria-label', 'Change pattern, currently ' + PATTERNS[turn])
    mounted.undo.disabled = history.length === 0
    mounted.paint.setAttribute('aria-pressed', String(state.tool === 'paint'))
    mounted.erase.setAttribute('aria-pressed', String(state.tool === 'erase'))
    for (const entry of mounted.colors) {
      entry.button.setAttribute('aria-pressed', String(entry.value === state.color))
    }
    mounted.count.textContent = `${state.tiles.length} / ${LIMIT}`
    mounted.clear.textContent = clearArmed ? 'Tap again to clear' : 'Clear paths'
    mounted.clear.setAttribute('aria-label', clearArmed ? 'Tap again to clear' : 'Clear paths')
    mounted.clear.setAttribute('data-armed', String(clearArmed))
    mounted.clear.disabled = state.tiles.length === 0 && !clearArmed
  }

  function showPreview() {
    if (!active) return
    const index = find(cursor.x, cursor.z)
    const valid = state.tool === 'erase' ? canErase(cursor.x, cursor.z) : canPaint(cursor.x, cursor.z)
    const prop = {
      kind: 'path',
      x: cursor.x,
      z: cursor.z,
      turn: state.tool === 'erase' ? pattern(state.tiles[index]) : turn,
      color: state.tool === 'erase' ? (state.tiles[index]?.color ?? state.color) : state.color
    }
    if (!valid) prop.invalid = true
    try { ctx.preview?.(prop) } catch { /* The host owns preview rendering. */ }
  }

  function setTool(tool) {
    if (tool !== 'paint' && tool !== 'erase') return false
    if (state.tool === tool) {
      update()
      showPreview()
      return true
    }
    state.tool = tool
    clearArmed = false
    persist()
    update()
    showPreview()
    return true
  }

  function selectColor(value) {
    if (!paletteColor(value)) return false
    if (state.color === value) return true
    state.color = value
    clearArmed = false
    persist()
    update()
    showPreview()
    return true
  }

  function clearPaths() {
    if (!state.tiles.length) {
      clearArmed = false
      update()
      return false
    }
    if (!clearArmed) {
      clearArmed = true
      update()
      return false
    }
    remember()
    state.tiles = []
    return finishEdit()
  }

  function beginStroke() {
    stroke = {recorded: false}
  }

  function endStroke() {
    stroke = null
  }

  function remember() {
    if (stroke?.recorded) return
    if (stroke) stroke.recorded = true
    if (history.length === LIMIT) history.shift()
    history.push(state.tiles.slice())
  }

  function undoEdit() {
    if (!active || !history.length) return false
    endStroke()
    state.tiles = history.pop()
    return finishEdit()
  }

  function finishEdit() {
    clearArmed = false
    persist()
    update()
    showPreview()
    return true
  }

  function apply(x, z, action) {
    const erase = action === 'erase'
    if (erase ? !canErase(x, z) : !canPaint(x, z)) return false
    const at = find(x, z)
    if (!erase && state.tiles[at]?.color === state.color && pattern(state.tiles[at]) === turn) return true
    remember()
    // Replace the tile so earlier snapshots keep their original colour.
    if (erase) state.tiles.splice(at, 1)
    else {
      const tile = {x, z, color: state.color}
      if (turn) tile.turn = turn
      if (at >= 0) state.tiles[at] = tile
      else state.tiles.push(tile)
    }
    return finishEdit()
  }

  function move(dx, dz) {
    cursor = {x: clamp(cursor.x + dx), z: clamp(cursor.z + dz)}
    clearArmed = false
    update()
    showPreview()
  }

  function point(x, z, commit) {
    if (!active || !Number.isFinite(x) || !Number.isFinite(z)) return false
    cursor = {x: Math.round(x), z: Math.round(z)}
    if (clearArmed) {
      clearArmed = false
      update()
    }
    if (!commit) {
      showPreview()
      return true
    }
    const applied = apply(cursor.x, cursor.z, state.tool)
    if (!applied) showPreview()
    return applied
  }

  function key(event) {
    if (!active || !event) return false
    const name = event.key ?? ''
    const code = event.code ?? ''
    if (name === 'z' || code === 'KeyZ') {
      if (!event.repeat) undoEdit()
      return true
    }
    if (name === 'ArrowLeft' || code === 'ArrowLeft') { move(-1, 0); return true }
    if (name === 'ArrowRight' || code === 'ArrowRight') { move(1, 0); return true }
    if (name === 'ArrowUp' || code === 'ArrowUp') { move(0, -1); return true }
    if (name === 'ArrowDown' || code === 'ArrowDown') { move(0, 1); return true }
    if (name === 'Enter' || code === 'Enter' || code === 'NumpadEnter') {
      clearArmed = false
      if (!apply(cursor.x, cursor.z, state.tool)) showPreview()
      return true
    }
    if (name === 'Backspace' || name === 'Delete' || code === 'Backspace' || code === 'Delete') {
      clearArmed = false
      if (!apply(cursor.x, cursor.z, 'erase')) showPreview()
      return true
    }
    if (/^[1-6]$/.test(name)) {
      selectColor(PALETTE[Number(name) - 1].value)
      return true
    }
    return false
  }

  function dispose() {
    if (!active) return
    active = false
    try { ctx.preview?.(null) } catch { /* Host cleanup is best-effort. */ }
    try { ctx.root?.replaceChildren?.() } catch { /* Keep dispose idempotent. */ }
    mounted = undefined
  }

  const doc = ctx.root?.ownerDocument ?? (typeof document === 'undefined' ? undefined : document)
  if (doc?.createElement && typeof ctx.root?.replaceChildren === 'function') {
    const element = (tag, className, text) => {
      const node = doc.createElement(tag)
      if (className) node.className = className
      if (text != null) node.textContent = text
      return node
    }
    const button = (label, text) => {
      const node = element('button', 'pp-button', text)
      node.type = 'button'
      node.setAttribute('aria-label', label)
      return node
    }

    const wrap = element('div', 'pp-wrap')
    const who = element('div', 'pp-who', `${WALKERS[ctx.actor] ?? 'The village'} is laying paths`)

    const tools = element('div', 'pp-tools')
    tools.setAttribute('role', 'group')
    tools.setAttribute('aria-label', 'Path tools')
    const paint = button('Paint paths', 'Paint')
    paint.className += ' pp-tool'
    const erase = button('Erase paths', 'Erase')
    erase.className += ' pp-tool'
    paint.addEventListener('click', () => setTool('paint'))
    erase.addEventListener('click', () => setTool('erase'))
    const undo = button('Undo last path edit', 'Undo')
    undo.addEventListener('click', undoEdit)
    tools.append(paint, erase, undo)

    const palette = element('div', 'pp-palette')
    palette.setAttribute('role', 'group')
    palette.setAttribute('aria-label', 'Path colours')
    const colors = []
    for (const entry of PALETTE) {
      const swatch = button(entry.name + ' path colour', '')
      swatch.className += ' pp-color'
      const chip = doc.createElement('i')
      chip.className = 'pp-swatch'
      chip.style.background = colourHex(entry.value)
      const label = element('strong', 'pp-name', entry.name)
      swatch.append(chip, label)
      swatch.addEventListener('click', () => selectColor(entry.value))
      palette.append(swatch)
      colors.push({button: swatch, value: entry.value})
    }

    const footer = element('div', 'pp-footer')
    const count = element('div', 'pp-count')
    count.setAttribute('aria-live', 'polite')
    const clear = button('Clear paths', 'Clear paths')
    clear.className += ' pp-clear'
    clear.addEventListener('click', clearPaths)
    const shape = button('Change pattern', '')
    shape.className += ' pp-pattern'
    shape.addEventListener('click', () => {
      turn = (turn + 1) % PATTERNS.length
      clearArmed = false
      setTool('paint')
    })
    footer.append(shape, count, clear)

    const help = element('div', 'pp-help', 'Tap a courtyard tile, or use the arrow keys and Enter. Z undoes an edit.')

    wrap.append(who, tools, palette, footer, help)
    ctx.root.replaceChildren(wrap)
    mounted = {paint, erase, undo, colors, count, clear, shape}
  }

  update()
  showPreview()

  return {key, point, beginStroke, endStroke, dispose}
}
