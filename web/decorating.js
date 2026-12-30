import {keepPiece} from './save-compat.js'

const version = 1
const cap = 24
const kinds = ['chair', 'table', 'lamp', 'vase']
export const kindNames = {chair: 'Chair', table: 'Table', lamp: 'Lamp', vase: 'Vase'}
const names = ['Kevin', 'Helen', 'Filippe', 'Harry']
const themes = {
  pine: {chair: 0x357766, table: 0x326556, lamp: 0xf0c069, vase: 0x7c9a7a, bouquet: 0x37947a},
  cranberry: {chair: 0xb33b55, table: 0x99334c, lamp: 0xff9080, vase: 0xaa5262, bouquet: 0xc65065},
  moonlit: {chair: 0x6269ae, table: 0x565e98, lamp: 0xa6c5ff, vase: 0x7687b1, bouquet: 0x9183ce}
}
const themeOf = value => typeof value === 'string' && Object.hasOwn(themes, value) ? value : 'pine'
const tint = (state, piece) => themes[themeOf(state.theme)][piece.bouquet ? 'bouquet' : piece.kind]
const glyphs = {
  chair: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5v7.5M8 4.5c2.8-1 5.4-.4 7 .7v6.8M6 12h12M7 12v7.5M17 12v7.5M7 15.5h10"/></svg>',
  table: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 9h15M6.5 9v9.5M17.5 9v9.5M4.5 9l1.2 2.5h12.6L19.5 9M9 5.5h6"/></svg>',
  lamp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4.5h6l2.5 4.8h-11zM12 9.3v9.2M9 20h6M12 6.5v.8"/><path d="M3.5 7.5c-1.6.8-2.7 2.2-3 4M20.5 7.5c1.6.8 2.7 2.2 3 4" opacity=".55"/></svg>',
  vase: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 4h5l-.6 3.4c2.4 1.3 3.6 3.7 3.1 6.2-.5 2.5-2.7 4.2-5 4.2s-4.5-1.7-5-4.2c-.5-2.5.7-4.9 3.1-6.2zM9.7 5.5h4.6M8 20h8"/><path d="M12 4c-2.5-1-4.6-1.3-6.5-.8M12 4c2.2-1.2 4.4-1.5 6.4-.9" opacity=".75"/><circle cx="6.2" cy="3.4" r=".8" fill="currentColor" stroke="none"/><circle cx="17.6" cy="3.3" r=".8" fill="currentColor" stroke="none"/></svg>'
}

const integer = value => Number.isInteger(value)
const keyOf = (x, z) => x + ',' + z
const inBounds = (x, z) => integer(x) && integer(z) && x >= -4 && x <= 4 && z >= -3 && z <= 3
const kitchen = (x, z) => Math.hypot(x + 3, z + 3) <= 2

// The central aisle, entrance, kitchen and the player's own tile stay free.
function reserved(x, z) {
  if (x === 0) return 'the central aisle'
  if (z >= 2) return 'the entrance'
  if (z === -3) return 'the rear fixtures'
  if ((x < 0 && z <= -2) || kitchen(x, z)) return 'the kitchen'
  return null
}

export const finish = state => Object.keys(themes).indexOf(themeOf(state.theme))

function validPiece(item) {
  if (!item || typeof item !== 'object') return null
  if (!kinds.includes(item.kind)) return null
  if (!inBounds(item.x, item.z) || reserved(item.x, item.z)) return null
  const turn = integer(item.turn) && item.turn >= 0 && item.turn <= 3 ? item.turn : 0
  const piece = {kind: item.kind, x: item.x, z: item.z, turn}
  if (item.kind === 'vase' && item.bouquet === true) piece.bouquet = true
  return piece
}

export function restore(raw) {
  const source = raw && Array.isArray(raw.pieces) ? raw.pieces : []
  const pieces = []
  const used = new Set()
  const limit = Math.min(source.length, 256)
  for (let i = 0; i < limit && pieces.length < cap; i++) {
    const piece = validPiece(source[i])
    if (!piece) continue
    const key = keyOf(piece.x, piece.z)
    if (used.has(key)) continue
    used.add(key)
    pieces.push(keepPiece(piece,source[i]))
  }
  return {version, pieces, theme: themeOf(raw?.theme)}
}

export function scenery(state) {
  const source = state && Array.isArray(state.pieces) ? state.pieces : []
  const result = []
  const used = new Set()
  const limit = Math.min(source.length, 256)
  for (let i = 0; i < limit && result.length < cap; i++) {
    const piece = validPiece(source[i])
    if (!piece) continue
    const key = keyOf(piece.x, piece.z)
    if (used.has(key)) continue
    used.add(key)
    result.push({kind: piece.kind, x: piece.x, z: piece.z, turn: piece.turn, color: tint(state, piece)})
  }
  return result
}

export function open(ctx) {
  if (!ctx || !ctx.root) throw Error('Decorating needs a root element')
  const doc = ctx.root.ownerDocument
  if (!doc) throw Error('Decorating needs an owner document')

  if (!ctx.state || typeof ctx.state !== 'object') ctx.state = {}
  const clean = restore(ctx.state)
  ctx.state.version = version
  ctx.state.theme = clean.theme
  ctx.state.pieces = clean.pieces

  const root = ctx.root
  let done = false
  let kind = 'chair', turn = 0
  let selected = null
  let moving = false
  let message = 'Chair ready. Tap the floor to place.'
  let cursor = null
  let statusNode = null
  let paletteNode = null
  let gridNode = null
  let floor
  let cells = new Map()
  const actions = {}

  const actorName = () => names[ctx.actor] ?? 'Kevin'
  const pieceAt = (x, z) => ctx.state.pieces.find(piece => piece.x === x && piece.z === z) ?? null
  const blockedReason = (x, z) => {
    const zone = reserved(x, z)
    if (zone) return zone
    if (ctx.position && integer(Math.round(ctx.position.x)) && Math.round(ctx.position.x) === x && Math.round(ctx.position.z) === z) {
      return 'where you stand'
    }
    return null
  }
  const hostAllows = (x, z) => !ctx.allowed || ctx.allowed(x, z) !== false
  const canPlace = (x, z) => inBounds(x, z) && !blockedReason(x, z) && !pieceAt(x, z) && hostAllows(x, z)

  function startCell() {
    const px = Number.isFinite(ctx.position?.x) ? ctx.position.x : 0
    const pz = Number.isFinite(ctx.position?.z) ? ctx.position.z : 3
    let best = null
    let distance = Infinity
    for (let z = -3; z <= 3; z++) {
      for (let x = -4; x <= 4; x++) {
        if (!canPlace(x,z)) continue
        const next = (x - px) * (x - px) + (z - pz) * (z - pz)
        if (next < distance) {
          distance = next
          best = {x, z}
        }
      }
    }
    return best ?? {x: -1, z: -1}
  }

  function el(tag, cls, text) {
    const node = doc.createElement(tag)
    if (cls) for (const name of cls.split(' ')) if (name) node.classList.add(name)
    if (text != null) node.textContent = text
    return node
  }

  function labelFor(x, z, piece, zone) {
    const base = `Floor x ${x}, z ${z}`
    if (zone) return `${base}: reserved for ${zone}`
    if (piece) return `${base}: ${kindNames[piece.kind].toLowerCase()}, turn ${piece.turn}`
    return `${base}: empty`
  }

  function previewProp() {
    if (!cursor) return null
    const there = pieceAt(cursor.x, cursor.z)
    if (moving && selected) {
      const invalid = there !== selected && !canPlace(cursor.x, cursor.z)
      return {kind: selected.kind, x: cursor.x, z: cursor.z, turn: selected.turn, color: tint(ctx.state, selected), invalid, occupied: there===selected}
    }
    if (there) return {kind: there.kind, x: there.x, z: there.z, turn: there.turn, color: tint(ctx.state, there), invalid: false, occupied:true}
    return {kind, x: cursor.x, z: cursor.z, turn, color: tint(ctx.state, {kind}), invalid: ctx.state.pieces.length >= cap || !canPlace(cursor.x, cursor.z)}
  }

  function publishPreview() {
    ctx.preview?.(previewProp())
  }

  function setMessage(text) {
    message = text
    if (statusNode) statusNode.textContent = text
  }

  function paint() {
    for (const [key, cell] of cells) {
      const [x, z] = key.split(',').map(Number)
      const there = pieceAt(x, z)
      const active = cursor && cursor.x === x && cursor.z === z
      cell.classList.toggle('decor-cursor', Boolean(active))
      cell.classList.toggle('decor-selected', Boolean(there && there === selected))
      const invalid = active && !canPlace(x, z) && !there
      cell.classList.toggle('decor-invalid', Boolean(invalid))
      cell.setAttribute('aria-current', active ? 'true' : 'false')
      cell.setAttribute('tabindex', active ? '0' : '-1')
    }
    for (const [name, button] of Object.entries(actions)) {
      button.disabled = name !== 'rotate' && !selected
      if (name === 'move') {
        button.setAttribute('aria-pressed', String(moving))
        button.textContent = moving ? 'Cancel move' : 'Move'
      }
    }
    if (paletteNode) {
      for (const button of paletteNode.children) button.setAttribute('aria-pressed', String(button.dataset.kind === kind))
    }
    publishPreview()
  }

  function render() {
    root.textContent = ''
    const header = el('div', 'decor-actor', 'Furnishing for ' + actorName())
    root.appendChild(header)
    const choices = el('div', 'decor-themes')
    choices.setAttribute('role', 'group')
    choices.setAttribute('aria-label', 'Furniture theme')
    for (const theme of Object.keys(themes)) {
      const button = el('button', 'decor-theme', theme[0].toUpperCase() + theme.slice(1))
      button.type = 'button'
      button.dataset.theme = theme
      button.setAttribute('aria-pressed', String(ctx.state.theme === theme))
      button.addEventListener('click', () => {
        if (done || ctx.state.theme === theme) return
        ctx.state.theme = theme
        ctx.save?.()
        for (const choice of choices.children) choice.setAttribute('aria-pressed', String(choice === button))
        publishPreview()
      })
      choices.appendChild(button)
    }
    root.appendChild(choices)

    paletteNode = el('div', 'decor-palette')
    paletteNode.setAttribute('role', 'group')
    paletteNode.setAttribute('aria-label', 'Furniture pieces')
    for (const name of kinds) {
      const button = el('button', 'decor-kind')
      button.type = 'button'
      button.dataset.kind = name
      button.setAttribute('aria-label', kindNames[name])
      button.setAttribute('aria-pressed', String(name === kind))
      button.innerHTML = glyphs[name]
      button.appendChild(el('div', 'decor-kind-label', kindNames[name]))
      button.addEventListener('click', () => chooseKind(name))
      paletteNode.appendChild(button)
    }
    root.appendChild(paletteNode)

    gridNode = el('div', 'decor-grid')
    gridNode.setAttribute('role', 'group')
    gridNode.setAttribute('aria-label', 'House floor: 9 columns by 7 rows')
    cells = new Map()
    for (let z = -3; z <= 3; z++) {
      for (let x = -4; x <= 4; x++) {
        const cell = el('button', 'decor-cell')
        cell.type = 'button'
        cell.dataset.x = String(x)
        cell.dataset.z = String(z)
        const zone = blockedReason(x, z)
        const there = pieceAt(x, z)
        if (zone) {
          cell.dataset.zone = zone
          cell.classList.add('decor-blocked')
        }
        if (there) {
          cell.dataset.piece = there.kind
          cell.classList.add('decor-occupied')
          cell.innerHTML = glyphs[there.kind]
        }
        cell.setAttribute('aria-label', labelFor(x, z, there, zone))
        cell.setAttribute('aria-current', cursor && cursor.x === x && cursor.z === z ? 'true' : 'false')
        cell.setAttribute('tabindex', cursor && cursor.x === x && cursor.z === z ? '0' : '-1')
        cell.addEventListener('click', () => {
          if (done) return
          cursor = {x, z}
          commitCell(x, z)
        })
        cell.addEventListener('pointerenter', () => {
          if (done) return
          cursor = {x, z}
          paint()
        })
        cell.addEventListener('focus', () => {
          if (done) return
          cursor = {x, z}
          paint()
        })
        cells.set(keyOf(x, z), cell)
        gridNode.appendChild(cell)
      }
    }
    const wasOpen = floor?.open
    floor = el('details', 'decor-floor')
    floor.open = Boolean(wasOpen)
    floor.appendChild(el('summary', '', 'Floor map'))
    floor.appendChild(gridNode)


    const bar = el('div', 'decor-actions')
    bar.setAttribute('role', 'group')
    bar.setAttribute('aria-label', 'Selected piece actions')
    for (const [name, text] of [['rotate', 'Rotate'], ['move', 'Move'], ['remove', 'Remove']]) {
      const button = el('button', 'decor-action', text)
      button.type = 'button'
      button.dataset.act = name
      button.setAttribute('aria-label', `${text} selected piece`)
      button.addEventListener('click', () => runAction(name))
      actions[name] = button
      bar.appendChild(button)
    }
    root.appendChild(bar)
    root.appendChild(floor)
    if (selected?.kind === 'vase' && !moving && (selected.bouquet || ctx.bag?.flower > 0)) {
      const arrange = el('button', 'decor-action decor-arrange', selected.bouquet ? 'Winter blooms' : 'Add your flowers')
      arrange.type = 'button'
      arrange.addEventListener('click', () => {
        if (done || selected?.kind !== 'vase') return
        if (selected.bouquet) delete selected.bouquet
        else if (ctx.bag?.flower > 0) selected.bouquet = true
        else return
        saved(selected.bouquet ? 'Greenhouse blooms arranged. Flower kept.' : 'Winter blooms restored.')
      })
      root.appendChild(arrange)
    }

    statusNode = el('div', 'decor-status', message)
    statusNode.setAttribute('role', 'status')
    statusNode.setAttribute('aria-live', 'polite')
    root.appendChild(statusNode)
    root.appendChild(el('small', 'decor-foot', 'Arrows move the cursor. Enter places. R rotates, M moves, Delete removes.'))

    paint()
    focusCursor()
  }

  function focusCursor() {
    if (!cursor || !floor.open) return
    const cell = cells.get(keyOf(cursor.x, cursor.z))
    cell?.focus?.()
  }

  function saved(text) {
    ctx.save?.()
    message = text
    render()
  }

  function chooseKind(name) {
    if (done || !kindNames[name]) return false
    const hadVase = selected?.kind === 'vase'
    kind = name
    if (!cursor || pieceAt(cursor.x,cursor.z)) cursor = startCell()
    turn = 0
    selected = null
    moving = false
    setMessage(`${kindNames[name]} ready. Tap the floor to place.`)
    if (hadVase) render()
    else paint()
    return true
  }

  function rotate() {
    if (done) return false
    if (!selected) {
      turn = (turn + 1) & 3
      if (!cursor || pieceAt(cursor.x,cursor.z)) cursor=startCell()
      paint()
      return true
    }
    selected.turn = (selected.turn + 1) & 3
    saved(`Turned the ${kindNames[selected.kind].toLowerCase()}.`)
    return true
  }

  function toggleMove() {
    if (done) return false
    if (!selected) {
      setMessage('Tap a piece to select it, then move it.')
      return true
    }
    moving = !moving
    setMessage(moving ? `Tap an empty tile to move the ${kindNames[selected.kind].toLowerCase()}.` : 'Move cancelled.')
    render()
    return true
  }

  function remove() {
    if (done) return false
    if (!selected) {
      setMessage('Tap a piece to select it, then remove it.')
      return true
    }
    const index = ctx.state.pieces.indexOf(selected)
    if (index >= 0) ctx.state.pieces.splice(index, 1)
    const name = kindNames[selected.kind].toLowerCase()
    selected = null
    moving = false
    saved(`Removed the ${name}.`)
    return true
  }

  function runAction(name) {
    if (name === 'rotate') rotate()
    else if (name === 'move') toggleMove()
    else if (name === 'remove') remove()
  }

  function commitCell(x, z) {
    if (done) return false
    if (!inBounds(x, z)) {
      setMessage('Choose a tile inside the warm floor.')
      return false
    }
    const there = pieceAt(x, z)
    if (moving && selected) {
      if (there && there !== selected) {
        setMessage('That tile is taken. Pick an empty spot.')
        paint()
        return false
      }
      if (there === selected) {
        moving = false
        setMessage('That piece is already here.')
        render()
        return false
      }
      const zone = blockedReason(x, z)
      if (zone) {
        setMessage(`That tile is reserved for ${zone}.`)
        paint()
        return false
      }
      if (!hostAllows(x, z)) {
        setMessage('That tile is blocked in the room.')
        paint()
        return false
      }
      selected.x = x
      selected.z = z
      moving = false
      saved(`${kindNames[selected.kind]} moved.`)
      return true
    }
    if (there) {
      selected = there
      moving = false
      setMessage(there.kind === 'vase' && !there.bouquet && !ctx.bag?.flower
        ? 'Harvest a greenhouse flower to unlock a bouquet.'
        : `${kindNames[there.kind]} selected. `)
      render()
      return true
    }
    const zone = blockedReason(x, z)
    if (zone) {
      setMessage(`That tile is reserved for ${zone}.`)
      paint()
      return false
    }
    if (!hostAllows(x, z)) {
      setMessage('That tile is blocked in the room.')
      paint()
      return false
    }
    if (ctx.state.pieces.length >= cap) {
      setMessage(`The room holds ${cap} pieces. Remove one first.`)
      paint()
      return false
    }
    const piece = {kind, x, z, turn}
    ctx.state.pieces.push(piece)
    selected = piece
    cursor = {x, z}
    saved(`${kindNames[kind]} placed.`)
    return true
  }

  function step(dx, dz) {
    floor.open = true
    if (!cursor) cursor = startCell()
    cursor = {
      x: Math.max(-4, Math.min(4, cursor.x + dx)),
      z: Math.max(-3, Math.min(3, cursor.z + dz))
    }
    paint()
    focusCursor()
  }

  cursor = startCell()
  render()

  return {
    key(event) {
      if (done || !event || event.ctrlKey || event.metaKey || event.altKey) return false
      const code = event.code
      const control = ['BUTTON', 'SUMMARY'].includes(event.target?.tagName?.toUpperCase())
      if (control && (code === 'Enter' || code === 'NumpadEnter' || code === 'Space')) return false
      let handled = true
      if (code === 'ArrowLeft') step(-1, 0)
      else if (code === 'ArrowRight') step(1, 0)
      else if (code === 'ArrowUp') step(0, -1)
      else if (code === 'ArrowDown') step(0, 1)
      else if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space') {
        if (cursor) commitCell(cursor.x, cursor.z)
        else { cursor=startCell(); paint() }
      }
      else if (code === 'KeyR') rotate()
      else if (code === 'KeyM') toggleMove()
      else if (code === 'Delete' || code === 'Backspace') remove()
      else if (code === 'Digit1' || code === 'Digit2' || code === 'Digit3' || code === 'Digit4') chooseKind(kinds[Number(code.slice(-1)) - 1])
      else handled = false
      if (handled) event.preventDefault?.()
      return handled
    },
    point(x, z, commit) {
      if (done || !integer(x) || !integer(z)) return false
      if (!inBounds(x, z)) {
        if (!commit) {
          cursor = null
          paint()
        }
        return false
      }
      cursor = {x, z}
      if (commit) return commitCell(x, z)
      paint()
      return true
    },
    frame() {
      return false
    },
    dispose() {
      done = true
      moving = false
      selected = null
      ctx.preview?.(null)
    }
  }
}
