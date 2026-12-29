// Cooking at the hearth stove. Pure state helpers keep the module importable
// without a DOM; the UI only touches the document after open(ctx).

const INGREDIENTS = [
  {id: 'snowberry', label: 'snowberry', blurb: 'always in the pantry'},
  {id: 'pine', label: 'pine nut', blurb: 'always in the pantry'},
  {id: 'honey', label: 'honey', blurb: 'always in the pantry'},
  {id: 'flower', label: 'frost petal', blurb: 'Greenhouse'},
  {id: 'vegetable', label: 'turnip', blurb: 'Greenhouse'},
  {id: 'fish', label: 'pond fish', blurb: 'Pond'},
]

const IDS = INGREDIENTS.map(item => item.id)
const FREE = new Set(['snowberry', 'pine', 'honey'])
const BASKET = {flower: 'flower', vegetable: 'vegetable', fish: 'fish'}
const LABELS = Object.fromEntries(INGREDIENTS.map(item => [item.id, item.label]))
const DISHES = {
  fish: 'Pond Fish Stew',
  vegetable: 'Turnip Potage',
  flower: 'Frost Petal Tart',
  honey: 'Honeycomb Dumplings',
  pine: 'Pine Nut Porridge',
  snowberry: 'Snowberry Compote',
}
const SPECIALS = {
  'honey,snowberry': 'Snowberry Honey Cakes',
  'pine,snowberry': 'Snowberry Crumble',
  'honey,pine': 'Pine Nut Brittle',
  'honey,pine,snowberry': 'Snowcap Breakfast Buns',
  'flower,honey': 'Frost Blossom Tea',
  'honey,vegetable': 'Honey Roasted Turnip',
  'pine,vegetable': 'Stuffed Turnip',
  'fish,pine': 'Nut-Crusted Fish',
  'fish,vegetable': 'Turnip & Fish Chowder',
  'fish,honey,vegetable': 'Honey-Glazed Fish Bake',
  'fish,snowberry,vegetable': 'Snowberry Pond Fish Stew',
}
const recipeKey = ids => [...ids].sort().join(',')
const LEAD = ['fish', 'vegetable', 'flower', 'honey', 'pine', 'snowberry']
const CHEFS = ['Kevin', 'Helen', 'Filippe', 'Harry']
const ORDERS = ['pine,snowberry', 'honey,pine', 'honey,pine,snowberry', 'honey,snowberry']
const THANKS = ['Thanks! I saved you a seat.', 'Thank you! Just like home.', 'Thanks! I’ll take some on my walk.', 'Thank you! Can I have seconds?']
const ROUNDS = [0.62, 0.38, 0.75, 0.45, 0.55]
const PERIOD = 4000
const HALF = 0.13
const RECIPE_LIMIT = 24
const MEAL_LIMIT = 9999

function cleanName(value) {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 64)
}

export function restore(raw) {
  const meals = Number.isSafeInteger(raw?.meals) && raw.meals > 0 ? Math.min(MEAL_LIMIT, raw.meals) : 0
  const recipes = []
  if (Array.isArray(raw?.recipes)) {
    for (const entry of raw.recipes.slice(0, RECIPE_LIMIT)) {
      const name = cleanName(entry?.name)
      const ingredients = Array.isArray(entry?.ingredients)
        ? [...new Set(entry.ingredients.filter(id => IDS.includes(id)))].slice(0, 3)
        : []
      const stars = Number.isSafeInteger(entry?.stars) ? Math.min(3, Math.max(1, entry.stars)) : 1
      if (name && ingredients.length) recipes.push({name, ingredients, stars})
    }
  }
  // The rolling meal history is also the migration source for older saves.
  const best = {}
  if (raw?.best && typeof raw.best === 'object') {
    for (const key of Object.keys(raw.best).slice(0, 41)) {
      const ids = key.split(',')
      const stars = raw.best[key]
      if (ids.length <= 3 && new Set(ids).size === ids.length && ids.every(id => IDS.includes(id))
          && Number.isInteger(stars) && stars >= 1 && stars <= 3) best[recipeKey(ids)] = stars
    }
  }
  for (const {ingredients, stars} of recipes) {
    const key = recipeKey(ingredients)
    best[key] = Math.max(best[key] || 0, stars)
  }
  return Object.keys(best).length ? {meals, recipes, best} : {meals, recipes}
}

function dishName(ids) {
  const used = [...new Set(ids.filter(id => IDS.includes(id)))].slice(0, 3)
  const special = SPECIALS[recipeKey(used)]
  if (special) return special
  used.sort()
  const lead = LEAD.find(id => used.includes(id)) ?? 'snowberry'
  const extras = used.filter(id => id !== lead).map(id => LABELS[id])
  const name = extras.length ? `${DISHES[lead]} with ${extras.join(' and ')}` : DISHES[lead]
  return cleanName(name)
}

function figure(id) {
  return {
    snowberry: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v6" stroke="#246654" stroke-width="1.6"/><circle cx="8.4" cy="14" r="3.1" fill="#ad4729"/><circle cx="15.6" cy="14" r="3.1" fill="#c8574a"/><circle cx="12" cy="10.2" r="2.5" fill="#d9614d"/><path d="M8.4 14h.1M15.6 14h.1M12 10.2h.1" stroke="#fff7e4" stroke-width=".8"/><path d="M9 6.4c1.8-1.6 4.4-1.6 6 0" stroke="#fff7e4" stroke-width="1.2" fill="none"/></svg>',
    pine: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 16 9l2 5-6 6.5-6-6.5 2-5Z" fill="#b07a43"/><path d="m12 4.5 3.4 4.8L12 14l-3.4-4.7Z" fill="#815138"/><path d="M7 14.5 12 20l5-5.5" stroke="#5d3a24" stroke-width="1.2" fill="none"/></svg>',
    honey: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9h8l1.4 9.5c-1.6 1.5-9 1.5-10.8 0Z" fill="#e8a63a" stroke="#815138" stroke-width="1.4"/><path d="M8.2 12.5c2.4 1.6 5.2 1.6 7.6 0" stroke="#fff7e4" stroke-width="1.2" fill="none"/><path d="M7.4 8.4h9.2L19 6.5" stroke="#246654" stroke-width="1.6" fill="none"/><ellipse cx="19.4" cy="6.2" rx="1.6" ry="1" fill="#c98a2c"/></svg>',
    flower: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 11c-3.2-1-3.5-5 0-5.8 3.5.8 3.2 4.8 0 5.8Zm0 0c1 3.2 5 3.5 5.8 0-.8-3.5-4.8-3.2-5.8 0Zm0 0c3.2 1 3.5 5 0 5.8-3.5-.8-3.2-4.8 0-5.8Zm0 0c-1-3.2-5-3.5-5.8 0 .8 3.5 4.8 3.2 5.8 0Z" fill="#9fc7dd"/><circle cx="12" cy="11" r="2.2" fill="#fff7e4" stroke="#815138" stroke-width="1"/></svg>',
    vegetable: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13C5 5 19 5 19 13Q19 17 12 22Q5 17 5 13" fill="#ffebbf" stroke="#815138"/><path d="M5 13C5 5 19 5 19 13Q12 16 5 13" fill="#d16b84"/><path d="M12 10Q4 9 5 3Q10 2 12 8Q14 1 19 2Q20 8 12 10" fill="#438346"/></svg>',
    fish: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12c3-4 8-5.5 12.6-2.6L20 6l.6 6-.6 6-3.4-3.4C12 17.5 7 16 4 12Z" fill="#8fc4c0" stroke="#815138" stroke-width="1.2"/><circle cx="8.2" cy="11" r="1" fill="#41291d"/><path d="M10 14.6c1.4.8 3 .8 4.4 0" stroke="#246654" stroke-width="1" fill="none"/></svg>',
  }[id] ?? ''
}

const STOVE = '<svg viewBox="0 0 96 96" role="img" aria-label="A cast-iron stove with a copper pot">' +
  '<path d="M9 82h78" stroke="#815138" stroke-width="4" stroke-linecap="round" fill="none"/>' +
  '<path d="M20 46h56v34H20Z" fill="#236451" stroke="#815138" stroke-width="4" stroke-linejoin="round"/>' +
  '<rect x="28" y="57" width="18" height="16" rx="3" fill="#ffdb8c" stroke="#815138" stroke-width="3"/>' +
  '<path d="M31 66c3 3 9 3 12 0" stroke="#ad4729" stroke-width="2.4" fill="none"/>' +
  '<circle cx="60" cy="64" r="3.4" fill="#fff7e4" stroke="#815138" stroke-width="2"/>' +
  '<circle cx="70" cy="64" r="2.2" fill="#fff7e4" stroke="#815138" stroke-width="1.6"/>' +
  '<path d="M24 46c2-8 12-10 24-10s22 2 24 10" fill="#e8804b" stroke="#815138" stroke-width="4" stroke-linejoin="round"/>' +
  '<path d="M24 40h48" stroke="#815138" stroke-width="3"/>' +
  '<ellipse cx="48" cy="40" rx="22" ry="6" fill="#d9614d" stroke="#815138" stroke-width="3.4"/>' +
  '<path class="cook-spoon" d="M47 40 66 14" stroke="#815138" stroke-width="5" stroke-linecap="round"/>' +
  '<path d="M40 23c-3-4 3-6 0-10M48 23c-3-4 3-6 0-10M56 23c-3-4 3-6 0-10" class="cook-steam" stroke="#b47b51" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
  '<path d="M14 60c-2-2-2-5 0-7M82 60c2-2 2-5 0-7" stroke="#9fc7dd" stroke-width="2" fill="none"/>' +
  '</svg>'

const STARS = ['', '★☆☆', '★★☆', '★★★']

export function open(ctx) {
  if (!ctx?.root) throw Error('Cooking needs a content root')
  const root = ctx.root
  const doc = root.ownerDocument
  const bag = ctx.bag ?? (ctx.bag = {flower: 0, vegetable: 0, fish: 0, meal: 0})
  // Repair the host's restored state in place so the host keeps saving the same object.
  let state
  if (ctx.state && typeof ctx.state === 'object') {
    const clean = restore(ctx.state)
    ctx.state.meals = clean.meals
    ctx.state.recipes = clean.recipes
    ctx.state.best = clean.best ?? {}
    state = ctx.state
  } else state = ctx.state = restore(undefined)
  const recipeBook = state.recipes
  const best = state.best ??= {}

  const picks = new Set(['snowberry'])
  let picksView = ['snowberry']
  let phase = 'idle'
  let elapsed = 0
  let last
  let round = 0
  let target = ROUNDS[0]
  let hot = false
  let disposed = false
  let note = ''
  const order = () => ORDERS[state.meals % ORDERS.length]
  const guest = () => ((ctx.actor ?? 0) + 1 + state.meals % 3) % CHEFS.length

  const make = (tag, className, text) => {
    const node = doc.createElement(tag)
    if (className) node.className = className
    if (text != null) node.textContent = text
    return node
  }

  // --- panel ---------------------------------------------------------------
  const panel = make('div', 'cook')
  const hero = make('div', 'cook-hero')
  const art = make('div', 'cook-art')
  art.innerHTML = STOVE
  const intro = make('div', 'cook-intro')
  const chef = make('strong', 'cook-chef', '')
  const sub = make('div', 'cook-sub', 'Pick up to three ingredients.')
  intro.append(chef, sub)
  const badge = make('div', 'cook-badge', '')
  intro.append(badge)
  hero.append(art, intro)

  const request = make('button', 'cook-request')
  request.type = 'button'
  request.addEventListener('click', () => {
    if (disposed || phase === 'cooking') return
    picks.clear()
    for (const id of order().split(',')) picks.add(id)
    note = 'Ingredients ready. Light the stove to begin.'
    sync()
    action.focus?.()
  })

  const pantry = make('div', 'cook-group-label', 'Free pantry')
  const strip = make('div', 'cook-picks')
  const basketLabel = make('div', 'cook-group-label', 'Basket')
  const basket = make('div', 'cook-picks cook-picks-bag')
  const chips = new Map()
  for (const item of INGREDIENTS) {
    const chip = make('button', `cook-chip cook-chip-${item.id}`)
    chip.type = 'button'
    chip.setAttribute('aria-pressed', String(picks.has(item.id)))
    const icon = make('div', 'cook-icon')
    icon.innerHTML = figure(item.id)
    const words = make('div', 'cook-words')
    const name = make('div', 'cook-name', item.label)
    const noteLine = make('div', 'cook-small', item.blurb)
    words.append(name)
    if (BASKET[item.id]) words.append(noteLine)
    chip.append(icon, words)
    chip.addEventListener('click', () => toggle(item.id))
    if (BASKET[item.id]) basket.append(chip)
    else strip.append(chip)
    chips.set(item.id, {chip, note: noteLine})
  }

  const dish = make('div', 'cook-dish')
  const dishLabel = make('div', 'cook-small', 'Tonight')
  dish.append(dishLabel)

  const lane = make('button', 'cook-track')
  lane.type = 'button'
  lane.setAttribute('aria-label', 'Stir the pot. Stop when the ladle reaches the golden band.')
  lane.addEventListener('click', () => stop())
  const band = make('div', 'cook-band')
  band.setAttribute('aria-hidden', 'true')
  const marker = make('div', 'cook-marker')
  marker.setAttribute('aria-hidden', 'true')
  lane.append(band, marker)

  const actions = make('div', 'cook-actions')
  const action = make('button', 'cook-action', 'Light the stove')
  action.type = 'button'
  action.addEventListener('click', () => phase === 'cooking' ? stop() : start())
  const cancel = make('button', 'cook-cancel', 'Step away')
  cancel.type = 'button'
  cancel.hidden = true
  cancel.addEventListener('click', () => walkAway())
  actions.append(action, cancel)

  const noteLine = make('div', 'cook-note', note)
  noteLine.setAttribute('role', 'status')
  noteLine.setAttribute('aria-live', 'polite')

  const shelf = make('div', 'cook-shelf')
  const shelfTitle = make('div', 'cook-shelf-title', 'Recipe book')
  const shelfHint = make('div', 'cook-small', 'Your latest dishes stay here between visits.')
  const recipes = doc.createElement('ol')
  recipes.className = 'cook-recipes'
  shelf.append(shelfTitle, shelfHint, recipes)

  panel.append(hero, request, pantry, strip, basketLabel, basket, dish, lane, actions, noteLine, shelf)
  root.replaceChildren(panel)

  // --- rendering -----------------------------------------------------------
  function bagCount(id) {
    const count = bag?.[id]
    return Number.isSafeInteger(count) && count > 0 ? Math.min(MEAL_LIMIT, count) : 0
  }

  function available(id) {
    return FREE.has(id) || bagCount(BASKET[id]) > 0
  }

  function position() {
    const part = (elapsed % PERIOD) / PERIOD
    return part < 0.5 ? part * 2 : 2 - part * 2
  }

  function sync() {
    picksView = [...picks]
    request.textContent = `Prepare ${dishName(order().split(','))} for ${CHEFS[guest()]}`
    request.setAttribute('aria-pressed', String(recipeKey(picks) === order()))
    panel.className = phase === 'cooking' ? 'cook is-cooking' : 'cook'
    const previous = best[recipeKey(picks)]
    dishLabel.textContent = previous ? `Best ${STARS[previous]}` : 'New recipe'
    chef.textContent = `${CHEFS[ctx.actor] ?? CHEFS[0]} at the hearth`
    badge.textContent = recipeBook.length === 0 && state.meals === 0
      ? 'No meals yet'
      : `${state.meals} ${state.meals === 1 ? 'meal' : 'meals'} cooked`
    for (const [id, entry] of chips) {
      const can = available(id)
      entry.chip.disabled = !can || phase === 'cooking'
      entry.chip.setAttribute('aria-pressed', String(picks.has(id)))
      if (BASKET[id]) {
        const count = bagCount(BASKET[id])
        entry.note.textContent = count ? `${count} left` : INGREDIENTS.find(item => item.id === id).blurb
      }
    }
    dish.replaceChildren(dishLabel, make('strong', 'cook-dish-name', picks.size ? dishName(picksView) : 'Choose ingredients or start with snowberry'))
    action.textContent = phase === 'cooking' ? 'Stir and serve' : phase === 'done' ? 'Cook another meal' : phase === 'miss' ? 'Stir again' : 'Light the stove'
    action.className = `cook-action${phase === 'cooking' ? ' is-stir' : ''}`
    cancel.hidden = phase !== 'cooking'
    lane.setAttribute('aria-disabled', String(phase !== 'cooking'))
    lane.className = `cook-track${phase === 'cooking' ? ' is-live' : ''}${hot && phase === 'cooking' ? ' is-hot' : ''}`
    noteLine.textContent = note
    recipes.replaceChildren()
    const keys = Object.keys(best)
    shelfTitle.textContent = `Recipe book · ${keys.length} / 41`
    shelfHint.textContent = 'Your best ratings'
    if (!keys.length) recipes.append(make('li', 'cook-empty', 'Serve a dish to save its recipe.'))
    else for (const key of keys.reverse()) {
      const ids = key.split(',')
      const missing = ids.filter(id => !available(id))
      const row = make('li', 'cook-recipe')
      const title = make('strong', 'cook-recipe-name', dishName(ids))
      const stars = make('small', 'cook-recipe-stars', STARS[best[key]])
      stars.setAttribute('aria-label', `${best[key]} of 3 stars`)
      const extras = make('small', 'cook-recipe-fixings', ids.map(id => LABELS[id]).join(' + ') + (missing.length ? ' · Gather ' + missing.map(id => LABELS[id]).join(' and ') : ''))
      const repeat = make('button', 'cook-repeat', missing.length ? 'Missing ingredients' : 'Cook again')
      repeat.type = 'button'
      repeat.disabled = missing.length > 0
      repeat.setAttribute('aria-label', `${repeat.textContent} · ${title.textContent}`)
      repeat.addEventListener('click', () => {
        if (disposed || phase === 'cooking' || !ids.every(available)) return
        picks.clear()
        for (const id of ids) picks.add(id)
        start()
        action.focus?.()
      })
      row.append(title, stars, extras, repeat)
      recipes.append(row)
    }
    // Hiding or emptying a control that had focus must not drop the keyboard.
    const active = doc.activeElement
    if (active && (active === cancel || active === action || active === lane || [...chips.values()].some(entry => entry.chip === active))) {
      if (active.hidden || active.disabled) action.focus?.()
    }
  }

  function paint() {
    const pos = position()
    marker.style.left = `${(pos * 100).toFixed(2)}%`
    band.style.left = `${((target - HALF) * 100).toFixed(2)}%`
    band.style.width = `${(HALF * 2 * 100).toFixed(2)}%`
    if (phase !== 'cooking') return
    const inside = Math.abs(pos - target) <= HALF
    if (inside !== hot) {
      hot = inside
      noteLine.textContent = inside ? 'Stir now!' : note
      lane.className = `cook-track is-live${hot ? ' is-hot' : ''}`
    }
  }

  // --- timing --------------------------------------------------------------
  function advance(now) {
    if (phase !== 'cooking' || disposed || !Number.isFinite(now)) return
    if (doc.hidden) { last = undefined; return }
    if (last === undefined) { last = now; return }
    const delta = now - last
    last = now
    if (delta <= 0) return
    // A hidden tab or a stalled host must not teleport the ladle.
    elapsed += Math.min(delta, 100)
  }

  // --- actions -------------------------------------------------------------
  function toggle(id) {
    if (phase === 'cooking' || disposed || !available(id)) return
    if (picks.has(id)) picks.delete(id)
    else if (picks.size < 3) picks.add(id)
    note = picks.size === 3 ? 'Three ingredients selected. Remove one to swap.' : 'Aim for the center of the gold band for three stars.'
    sync()
  }

  function start() {
    if (disposed || doc.hidden || phase === 'cooking') return
    for (const id of [...picks]) if (!available(id)) picks.delete(id)
    if (!picks.size) picks.add('snowberry')
    round++
    target = ROUNDS[(state.meals + round) % ROUNDS.length]
    phase = 'cooking'
    elapsed = 0
    last = undefined
    hot = false
    note = 'Stir when the marker reaches gold.'
    sync()
    root.closest?.('dialog')?.scrollTo(0, 0)
    paint()
  }

  function stop() {
    if (disposed || doc.hidden || phase !== 'cooking') return
    const pos = position()
    if (Math.abs(pos - target) > HALF) {
      phase = 'miss'
      hot = false
      note = (pos < target - HALF) === (elapsed % PERIOD < PERIOD / 2)
        ? 'A little early — the band was still ahead. Nothing lost; stir when you are ready.'
        : 'A little late — the band slipped past. Nothing lost; stir when you are ready.'
      sync()
      paint()
      action.focus?.()
      noteLine.scrollIntoView?.({block: 'nearest'})
      return
    }
    serve(pos)
  }

  function serve(pos) {
    const gap = Math.abs(pos - target)
    const stars = gap <= 0.03 ? 3 : gap <= 0.06 ? 2 : 1
    const used = [...picks]
    for (const id of used) {
      if (!BASKET[id]) continue
      const left = bagCount(BASKET[id]) - 1
      bag[BASKET[id]] = Math.max(0, left)
      if (!left) picks.delete(id)
    }
    const name = dishName(used)
    const thanks = recipeKey(used) === order() ? `${CHEFS[guest()]} · “${THANKS[guest()]}”` : ''
    state.meals = Math.min(MEAL_LIMIT, state.meals + 1)
    bag.meal = Math.min(MEAL_LIMIT, bagCount('meal') + 1)
    const key = recipeKey(used)
    const rating = Math.max(best[key] || 0, stars)
    delete best[key]
    best[key] = rating
    if (!picks.size) picks.add('snowberry')
    recipeBook.unshift({name, ingredients: used.slice(0, 3), stars})
    recipeBook.splice(RECIPE_LIMIT)
    phase = 'done'
    hot = false
    note = `${STARS[stars]} ${name} · ${thanks || (stars === 3 ? 'Perfect stir!' : 'Aim for the center for three stars.')}`
    save()
    sync()
    paint()
    action.focus?.()
    noteLine.scrollIntoView?.({block: 'nearest'})
  }

  function walkAway() {
    if (disposed || phase !== 'cooking') return
    phase = 'idle'
    elapsed = 0
    hot = false
    note = 'You step back from the stove. Nothing was lost.'
    sync()
    paint()
    action.focus?.()
    noteLine.scrollIntoView?.({block: 'nearest'})
  }

  function save() {
    try { ctx.save?.() } catch { /* play continues in memory */ }
  }

  function key(event) {
    if (disposed || !event || event.repeat) return false
    const code = event.code || event.key
    if (code !== 'Space' && code !== ' ' && code !== 'Enter' && code !== 'NumpadEnter') return false
    let node = event.target
    for (let depth = 0; depth < 6 && node; depth++) {
      if (/^(BUTTON|INPUT|SELECT|TEXTAREA|A)$/.test(String(node.tagName))) return false
      node = node.parentElement
    }
    if (phase === 'cooking') stop()
    else start()
    return true
  }

  function frame(now) {
    if (disposed) return null
    if (phase === 'cooking') {
      advance(now)
      paint()
    }
    return {phase, pos: position(), target, elapsed, picks: picksView, note}
  }

  function dispose() {
    if (disposed) return
    disposed = true
    doc.removeEventListener?.('visibilitychange', visibility)
    root.replaceChildren?.()
  }

  function visibility() {
    // Elapsed time only runs while the stove is visible.
    last = undefined
  }

  doc.addEventListener?.('visibilitychange', visibility)
  sync()
  paint()

  return {key, frame, dispose}
}
