import {anchor, frameActivity, modelAt} from './scene.js'

// Cooking at the hearth stove. Pure state helpers keep the module importable
// without a DOM; the UI only touches the document after open(ctx).

export const INGREDIENTS = [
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
export const recipeKey = ids => [...ids].sort().join(',')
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
  const clean = {meals, recipes}
  if (Object.keys(best).length) clean.best = best
  const bounded = value => Number.isSafeInteger(value) ? Math.max(0, Math.min(meals, value)) : 0
  const streak = bounded(raw?.streak)
  const record = Math.max(streak, bounded(raw?.bestStreak))
  if (record) Object.assign(clean, {streak, bestStreak: record})
  return clean
}

export function dishName(ids) {
  const used = [...new Set(ids.filter(id => IDS.includes(id)))].slice(0, 3)
  const special = SPECIALS[recipeKey(used)]
  if (special) return special
  used.sort()
  const lead = LEAD.find(id => used.includes(id)) ?? 'snowberry'
  const extras = used.filter(id => id !== lead).map(id => LABELS[id])
  const name = extras.length ? `${DISHES[lead]} with ${extras.join(' and ')}` : DISHES[lead]
  return cleanName(name)
}

function plate(ids) {
  const key=recipeKey(ids)
  if(key==='honey,snowberry') return 8
  if(key==='honey,pine,snowberry') return 9
  if(key==='flower,honey') return 12
  if(key==='fish,pine' || key==='fish,honey,vegetable') return 13
  if(ids.includes('fish') || ids.includes('vegetable')) return 11
  if(ids.includes('flower') || ids.includes('snowberry')) return 10
  return 14
}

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
    ctx.state.streak = clean.streak ?? 0
    ctx.state.bestStreak = clean.bestStreak ?? 0
    state = ctx.state
  } else state = ctx.state = {meals:0, recipes:[], streak:0, bestStreak:0}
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

  const models=ctx.model && Array.from({length:8},(_,id)=>ctx.model('kitchen',id))
  const panel = make('div', 'cook')
  const chef = make('strong', 'cook-chef spoken', CHEFS[ctx.actor] ?? CHEFS[0])
  const guestFace = make('canvas','cook-guest')
  guestFace.setAttribute('aria-hidden','true')
  const pot = make('button','cook-pot')
  pot.type='button'
  let supper
  const sides = []
  pot.addEventListener('click',()=>phase==='cooking' ? stop() : start())
  const request = make('button', 'cook-request')
  request.type = 'button'
  request.addEventListener('click', () => {
    if (disposed || phase === 'cooking') return
    picks.clear()
    for (const id of order().split(',')) picks.add(id)
    phase = 'idle'
    note = ''
    shelf.open = false
    sync()
    action.focus?.()
  })

  const strip = make('div','cook-picks')
  const chips = new Map()
  for (const item of INGREDIENTS) {
    const chip = make('button', `cook-chip cook-chip-${item.id}`)
    chip.type = 'button'
    chip.setAttribute('aria-pressed', String(picks.has(item.id)))
    const noteLine = make('small','cook-count')
    chip.append(noteLine)
    chip.title = item.label
    chip.addEventListener('click', () => toggle(item.id))
    strip.append(chip)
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

  const bar = make('div', 'cook-bar')
  const actions = make('div', 'cook-actions')
  const action = make('button', 'cook-action', 'Light the stove')
  action.type = 'button'
  action.addEventListener('click', () => phase === 'cooking' ? stop() : start())
  const cancel = make('button', 'cook-cancel', 'Step away')
  cancel.type = 'button'
  cancel.hidden = true
  cancel.addEventListener('click', () => walkAway())
  const change = make('button','cook-change','Ingredients')
  change.type='button'
  change.addEventListener('click',()=>{
    phase='idle'
    note=''
    sync()
    action.focus?.()
  })
  actions.append(change, cancel, action)

  const noteLine = make('div', 'cook-note', note)
  noteLine.setAttribute('role', 'status')
  noteLine.setAttribute('aria-live', 'polite')

  const shelf = make('details', 'cook-shelf')
  const shelfTitle = make('summary', 'cook-shelf-title')
  const recipes = make('ol','cook-recipes')
  shelf.append(shelfTitle, recipes)
  bar.append(dish, noteLine, lane, actions)
  panel.append(chef, request, strip, pot, bar, shelf)
  root.replaceChildren(panel)

  // --- rendering -----------------------------------------------------------
  function bagCount(id) {
    const count = bag?.[id]
    return Number.isSafeInteger(count) && count > 0 ? count : 0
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
    const offer=dishName(order().split(','))
    request.textContent = CHEFS[guest()]+' · '+offer
    const run = state.streak ? `, ${state.streak} in a row` : ''
    request.setAttribute('aria-label', 'Prepare '+offer+' for '+CHEFS[guest()]+run)
    request.setAttribute('data-run', state.streak ? String(state.streak) : '')
    if(ctx.portrait) {
      request.append(guestFace)
      ctx.portrait(guest(),guestFace)
    }
    request.setAttribute('aria-pressed', String(recipeKey(picks) === order()))
    panel.className = phase === 'cooking' ? 'cook is-cooking' : 'cook'
    const previous = best[recipeKey(picks)]
    dishLabel.textContent = previous ? `Best ${STARS[previous]}` : 'New recipe'
    panel.setAttribute('data-step',phase)
    pot.setAttribute('aria-label',phase==='cooking' ? 'Stir the pot' : 'Light the stove')
    change.hidden=phase!=='done'
    for (const item of INGREDIENTS) {
      const {id}=item, {chip, note: badge}=chips.get(id)
      const count=bagCount(BASKET[id])
      chip.disabled = !available(id) || phase === 'cooking'
      chip.setAttribute('aria-pressed', String(picks.has(id)))
      chip.setAttribute('aria-label',item.label+', '+(FREE.has(id) ? 'free' : count ? count+' left' : 'find at the '+item.blurb))
      badge.textContent=picks.has(id) ? '✓' : FREE.has(id) ? '+' : String(count)
    }
    dish.replaceChildren(dishLabel, make('strong', 'cook-dish-name', picks.size ? dishName(picksView) : 'Pick up to three'))
    action.textContent = phase === 'cooking' ? 'Stir and serve' : phase === 'done' ? 'Again' : phase === 'miss' ? 'Stir again' : 'Light the stove'
    action.className = `cook-action${phase === 'cooking' ? ' is-stir' : ''}`
    cancel.hidden = phase !== 'cooking'
    lane.setAttribute('aria-disabled', String(phase !== 'cooking'))
    lane.className = `cook-track${phase === 'cooking' ? ' is-live' : ''}${hot && phase === 'cooking' ? ' is-hot' : ''}`
    noteLine.textContent = note
    recipes.replaceChildren()
    const keys = Object.keys(best)
    shelfTitle.textContent = `Recipe book · ${keys.length} / 41`
    shelfTitle.title='Recipe book'
    if(phase==='cooking') shelf.open=false
    if (state.bestStreak) recipes.append(make('li','cook-record',`Guest orders · Best run ${state.bestStreak}`))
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
    phase = 'idle'
    shelf.open=false
    if (picks.has(id)) picks.delete(id)
    else if (picks.size < 3) picks.add(id)
    note = picks.size === 3 ? 'Full. Tap one to swap.' : ''
    sync()
  }

  function start() {
    if (disposed || doc.hidden || phase === 'cooking') return
    for (const id of [...picks]) if (!available(id)) picks.delete(id)
    if (!picks.size) picks.add('snowberry')
    round++
    target = ROUNDS[(state.meals + round) % ROUNDS.length]
    ctx.cue?.('bubbles')
    phase = 'cooking'
    elapsed = 0
    last = undefined
    hot = false
    note = 'Tap on gold'
    sync()
    paint()
  }

  function stop() {
    if (disposed || doc.hidden || phase !== 'cooking') return
    const pos = position()
    if (Math.abs(pos - target) > HALF) {
      ctx.cue?.('steam_hiss',.5)
      phase = 'miss'
      if (state.streak) {
        state.streak = 0
        save()
      }
      hot = false
      note = (pos < target - HALF) === (elapsed % PERIOD < PERIOD / 2)
        ? 'Too early. Try again.'
        : 'Too late. Try again.'
      sync()
      paint()
      action.focus?.()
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
    state.streak = thanks ? Math.min(state.meals, state.streak + 1) : 0
    state.bestStreak = Math.max(state.bestStreak, state.streak)
    bag.meal = Math.min(Number.MAX_SAFE_INTEGER, bagCount('meal') + 1)
    const key = recipeKey(used)
    const rating = Math.max(best[key] || 0, stars)
    delete best[key]
    best[key] = rating
    if (!picks.size) picks.add('snowberry')
    recipeBook.unshift({name, ingredients: used.slice(0, 3), stars})
    recipeBook.splice(RECIPE_LIMIT)
    if(models){
      const id=plate(used)
      supper=models[id]??=ctx.model('kitchen',id)
      // Display earlier orders alongside the new plate without awarding extra meals.
      sides.length = 0
      for (let i=1; i<Math.min(3,state.streak,recipeBook.length); i++) {
        const side = plate(recipeBook[i].ingredients)
        sides.push(models[side] ??= ctx.model('kitchen',side))
      }
    }
    ctx.cue?.('glass_tap')
    phase = 'done'
    hot = false
    note = `${STARS[stars]} ${name} · ${thanks || (stars === 3 ? 'Perfect stir!' : 'Aim for gold.')}`
    save()
    sync()
    paint()
    action.focus?.()
  }

  function walkAway() {
    if (disposed || phase !== 'cooking') return
    phase = 'idle'
    elapsed = 0
    hot = false
    note = 'Ingredients saved.'
    sync()
    paint()
    action.focus?.()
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

  let layout
  function view(data,width,height) {
    const live=phase==='cooking', served=phase==='done'
    const side=width>height && height<530
    const inset=side ? {left:6,right:186,top:8,bottom:8} : {top:68,bottom:128}
    const pixels=frameActivity(data.camera,width,height,
      live ? [-2.54,1.37,-2.66] : [-2.53,1.06,-2.04],
      live ? [3.28,2.55] : [4.78,3.42],{...inset,tilt:live?.86:1.02})
    const current=width+','+height+','+live
    if(layout!==current){
      layout=current
      anchor(pot,data.camera,-3,1.59,-3.12)
      pot.style.width=pot.style.height=Math.max(48,pixels*1.05)+'px'
      strip.style.setProperty('--plate-width',Math.max(44,pixels*.97)+'px')
      strip.style.setProperty('--plate-height',Math.max(44,pixels*.72)+'px')
      IDS.forEach((id,i)=>anchor(chips.get(id).chip,data.camera,-3+(i%3-1)*1.12,1.04,i<3?-2.03:-1.17))
    }
    const parts=data.parts=[]
    if(live) {
      const t=ctx.reducedMotion ? 0 : elapsed*Math.PI/1000
      parts.push(modelAt(models[6],-3+.16*Math.cos(t),1.55,-3.12+.15*Math.sin(t),.88,-t*.5))
    } else {
      parts.push(modelAt(models[7],-3,.84,-1.60))
      if(served) {
        parts.push(modelAt(supper,-3,.84,-1.6,1.65))
        if (sides[0]) parts.push(modelAt(sides[0],-4.19,.84,-1.68,1.16))
        if (sides[1]) parts.push(modelAt(sides[1],-1.81,.84,-1.68,1.16))
      } else IDS.forEach((id,i)=>{
        const x=-3+(i%3-1)*1.12,z=i<3?-2.03:-1.17
        parts.push(modelAt(models[i],x,.84+(picks.has(id)?.07:0),z,available(id)?1:.82))
      })
    }
  }
  return {key,frame,dispose,view,pose:()=>phase==='cooking' ? [-1.87,-2.05,-1.63] : [-.82,-1.48,-1.2]}

}
