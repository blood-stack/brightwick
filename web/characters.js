// Brightwick characters: a radial, illustrated walker picker.
// No module-load DOM access. The host supplies ctx.root, the clock and storage.
const names=['Kevin','Helen','Filippe','Harry']
const slugs=['kevin','helen','filippe','harry']
const blurbs=[
  'Warm sweater, steady boots. Kevin starts every village story.',
  'Blue wool and a bright laugh. Helen knows the pond by heart.',
  'A scarf-wrapped seal who slides in on quiet flippers.',
  'Golden bear, cream muzzle. Harry always sniffs out the stove first.'
]

// Original hand-drawn winter portraits, one per walker.
const art=[
`<svg class="art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
<circle cx="32" cy="32.5" r="27.5" fill="#f6ead2"/>
<path d="M10.6 8.4v4.6M8.3 10.7h4.6M54 19.4v3.4M52.3 21.1h3.4" stroke="#cdb894" stroke-width="1.6" stroke-linecap="round"/>
<g transform="translate(32 34) scale(1.12) translate(-32 -34)">
<path d="M8 63.5c1.5-9.5 10.5-15 24-15s22.5 5.5 24 15Z" fill="#23212b"/>
<path d="M12 61c3-6.5 10.5-9.5 20-9.5S49 54.5 52 61" fill="none" stroke="#f0ae32" stroke-width="2.4" stroke-dasharray="3.5 2.8" stroke-linecap="round"/>
<ellipse cx="19.6" cy="30.5" rx="2.7" ry="3.5" fill="#ecab8b"/>
<ellipse cx="44.4" cy="30.5" rx="2.7" ry="3.5" fill="#ecab8b"/>
<ellipse cx="32" cy="28.5" rx="12.2" ry="13.2" fill="#f2c6a0"/>
<path d="M20 26.5c.6-8 7-12 12-12 5.6 0 11.4 4 12 12-4.2-4-8-6-12-6s-7.8 2-12 6Z" fill="#2b221c"/>
<path d="M27 24.4c1.6-1.2 3.4-1.7 5-1.7" stroke="#42332a" stroke-width="1.2" stroke-linecap="round" fill="none"/>
<circle cx="27.4" cy="29.6" r="1.7" fill="#3a2a20"/>
<circle cx="36.6" cy="29.6" r="1.7" fill="#3a2a20"/>
<circle cx="28" cy="29" r=".6" fill="#fffaf0"/>
<circle cx="37.2" cy="29" r=".6" fill="#fffaf0"/>
<path d="M29.4 34.6q2.6 2.1 5.2 0" fill="none" stroke="#c4775f" stroke-width="1.7" stroke-linecap="round"/>
</g>
</svg>`,
`<svg class="art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
<circle cx="32" cy="32.5" r="27.5" fill="#f4e8d6"/>
<g transform="translate(32 34) scale(1.12) translate(-32 -34)">
<path d="M8 63.5c1.5-9.5 10.5-15 24-15s22.5 5.5 24 15Z" fill="#5989ba"/>
<path d="M13 60.5c2.8-6 10-9 19-9s16.2 3 19 9" fill="none" stroke="#7098bd" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/>
<ellipse cx="32" cy="29" rx="13.6" ry="15.4" fill="#432a24"/>
<ellipse cx="32" cy="30" rx="9.6" ry="11" fill="#f4c39e"/>
<path d="M22.4 25.5c1-7.2 5.3-10.5 9.6-10.5s8.6 3.3 9.6 10.5c-3-3.2-6-4.4-9.6-4.4s-6.6 1.2-9.6 4.4Z" fill="#4b2f27"/>
<path d="M23.4 15.4c2.6-2.6 5.6-3.7 8.6-3.6" stroke="#5f3d2f" stroke-width="1.2" stroke-linecap="round" fill="none"/>
<circle cx="27.7" cy="30.4" r="1.5" fill="#3b2a22"/>
<circle cx="36.3" cy="30.4" r="1.5" fill="#3b2a22"/>
<circle cx="28.2" cy="29.9" r=".5" fill="#fff"/>
<circle cx="36.8" cy="29.9" r=".5" fill="#fff"/>
<circle cx="24.2" cy="34" r="2" fill="#e6a08f" opacity=".75"/>
<circle cx="39.8" cy="34" r="2" fill="#e6a08f" opacity=".75"/>
<path d="M29.6 35.6q2.4 2 4.8 0" fill="none" stroke="#c4775f" stroke-width="1.6" stroke-linecap="round"/>
<path d="M22.5 42.4c4 2.2 7.4 3.2 9.5 3.2s5.5-1 9.5-3.2" fill="#fffae8" stroke="#b9967a" stroke-width="1.6" stroke-linejoin="round"/>
</g>
</svg>`,
`<svg class="art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
<circle cx="32" cy="32.5" r="27.5" fill="#eaf1f1"/>
<g transform="translate(32 34) scale(1.12) translate(-32 -34)">
<path d="M9 63.5c2-9 10-14 23-14s21 5 23 14Z" fill="#fff9ed"/>
<ellipse cx="32" cy="31" rx="14.6" ry="13.2" fill="#fff9ed"/>
<path d="M17.6 24.5c2.2-8.4 7.8-12.5 14.4-12.5s12.2 4.1 14.4 12.5c-4.6-2.2-9.4-3.3-14.4-3.3s-9.8 1.1-14.4 3.3Z" fill="#241f23"/>
<path d="M18.6 25.2c4.2-2 8.9-3 13.4-3s9.2 1 13.4 3" fill="none" stroke="#3a3438" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="26" cy="29.5" r="1.6" fill="#221719"/>
<circle cx="38" cy="29.5" r="1.6" fill="#221719"/>
<circle cx="26.6" cy="28.9" r=".55" fill="#fff"/>
<circle cx="38.6" cy="28.9" r=".55" fill="#fff"/>
<ellipse cx="32" cy="33.6" rx="2.5" ry="1.9" fill="#241f23"/>
<path d="M32 35.5v1.2M30.6 36.6q1.4 1.2 2.8 0" stroke="#241f23" stroke-width=".9" fill="none" stroke-linecap="round"/>
<path d="M23.6 33.4l-4.2 1M40.4 33.4l4.2 1" stroke="#b9a894" stroke-width=".9" stroke-linecap="round"/>
<rect x="16" y="40" width="32" height="6" rx="2.4" fill="#8d1929"/>
<path d="M16.4 43.1h31.2" stroke="#f0ae32" stroke-width="2.2"/>
<path d="M47 45.6l4.4 5.4-4.6-1.4Z" fill="#8d1929"/>
</g>
</svg>`,
`<svg class="art" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
<circle cx="32" cy="32.5" r="27.5" fill="#f7ecd8"/>
<g transform="translate(32 34) scale(1.12) translate(-32 -34)">
<path d="M8 63.5c1.5-9.5 10.5-15 24-15s22.5 5.5 24 15Z" fill="#fff8ec"/>
<path d="M12.5 61c2.7-6 10-9.5 19.5-9.5S48.3 55 51 61" fill="none" stroke="#e7ccad" stroke-width="3" stroke-dasharray="4 2.6"/>
<circle cx="18.5" cy="17.5" r="6.6" fill="#d49b60"/>
<circle cx="18.5" cy="17.5" r="3.1" fill="#b47749"/>
<circle cx="45.5" cy="17.5" r="6.6" fill="#d49b60"/>
<circle cx="45.5" cy="17.5" r="3.1" fill="#b47749"/>
<circle cx="32" cy="29.5" r="14.6" fill="#d49b60"/>
<ellipse cx="32" cy="34.2" rx="9.2" ry="7.2" fill="#ffdfb0"/>
<ellipse cx="32" cy="32" rx="2.7" ry="2.1" fill="#533327"/>
<path d="M32 34.2v2.2M29.4 36.8q2.6 1.9 5.2 0" fill="none" stroke="#533327" stroke-width="1" stroke-linecap="round"/>
<circle cx="26" cy="27.6" r="1.6" fill="#331f18"/>
<circle cx="38" cy="27.6" r="1.6" fill="#331f18"/>
<circle cx="26.6" cy="27" r=".55" fill="#fff"/>
<circle cx="38.6" cy="27" r=".55" fill="#fff"/>
<path d="M23 24.4q2-1.4 4-1.2M41 24.4q-2-1.4-4-1.2" stroke="#4a3226" stroke-width="1.1" stroke-linecap="round" fill="none"/>
</g>
</svg>`
]

const limit=9999

export const cast=Object.freeze(names.map((name,id)=>Object.freeze({id,slug:slugs[id],name,blurb:blurbs[id]})))

// Keep only bounded walk counts from a genuine array; drop anything else the save may contain.
export function restore(raw){
  const saved=Array.isArray(raw?.walks)?raw.walks:[]
  const walks=slugs.map((_,id)=>{
    const count=saved[id]
    return Number.isSafeInteger(count)&&count>0?Math.min(limit,count):0
  })
  return {walks}
}

// The picker never places world scenery.
export function scenery(){
  return []
}

export function open(ctx){
  const root=ctx.root
  if(!root) throw Error('Character picker needs ctx.root')
  const doc=root.ownerDocument??globalThis.document
  if(!doc) throw Error('Character picker needs a document')

  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches??false
  let state=ctx.state
  if(!state||typeof state!=='object') state=ctx.state={}
  state.walks=restore(state).walks

  const actor=Number.isInteger(ctx.actor)&&ctx.actor>=0&&ctx.actor<cast.length?ctx.actor:0
  let focus=actor, settled=false, disposed=false, lastSpin=-Infinity
  const bound=[]

  function listen(element,type,handler){
    element.addEventListener(type,handler)
    bound.push([element,type,handler])
  }
  function studio(tag,className){
    const element=doc.createElement(tag)
    element.className=className
    return element
  }

  root.replaceChildren()
  root.className=root.className?root.className+' characters':'characters'

  const ring=studio('div','ring')
  ring.setAttribute('role','group')
  ring.setAttribute('aria-label','Choose a walker')
  const beacon=studio('div','beacon')
  beacon.setAttribute('aria-hidden','true')
  ring.append(beacon)

  const seats=[], stamps=[], nows=[]
  for(const character of cast){
    const id=character.id
    const seat=studio('button','seat')
    seat.type='button'
    seat.dataset.id=String(id)
    seat.setAttribute('aria-label','Walk as '+character.name)
    seat.setAttribute('aria-pressed','false')
    const portrait=studio('div','portrait')
    portrait.innerHTML=art[id]
    const plate=studio('small','plate')
    plate.textContent=character.name
    const stamp=studio('small','stamp')
    stamp.hidden=true
    stamp.setAttribute('aria-hidden','true')
    const now=studio('small','now')
    now.textContent='you'
    now.hidden=true
    now.setAttribute('aria-hidden','true')
    seat.append(portrait,plate,stamp,now)
    listen(seat,'click',()=>press(id))
    seats.push(seat)
    stamps.push(stamp)
    nows.push(now)
    ring.append(seat)
  }

  const medallion=studio('div','medallion')
  medallion.setAttribute('aria-hidden','true')
  ring.append(medallion)

  const preview=studio('div','preview')
  const name=studio('strong','name')
  const blurb=studio('div','blurb')
  const status=studio('div','status')
  status.setAttribute('aria-live','polite')
  status.setAttribute('aria-atomic','true')
  const walk=studio('button','walk')
  walk.type='button'
  listen(walk,'click',()=>commit(focus))
  preview.append(name,blurb,status,walk)

  const hint=studio('div','hint')
  hint.innerHTML='Pick with <kbd>1</kbd>–<kbd>4</kbd>, arrows or a tap. <kbd>Enter</kbd> walks.'
  root.append(ring,preview,hint)

  function render(){
    for(const id of seats.keys()){
      const seat=seats[id]
      const on=id===focus
      seat.className='seat'+(on?' on':'')+(id===actor?' current':'')
      seat.setAttribute('aria-pressed',String(on))
      if(id===actor) seat.setAttribute('aria-current','true')
      else seat.removeAttribute('aria-current')
      const count=state.walks[id]
      stamps[id].textContent=count>0?String(count):''
      stamps[id].hidden=count<1
      nows[id].hidden=id!==actor
    }
    const character=cast[focus]
    medallion.innerHTML=art[focus]
    name.textContent=character.name
    blurb.textContent=character.blurb
    status.textContent=character.name+' selected.'
    walk.textContent='Walk as '+character.name
    walk.setAttribute('aria-label','Walk as '+character.name)
  }

  function move(step){
    if(disposed||settled) return
    focus=(focus+step+cast.length)%cast.length
    render()
  }
  function press(id){
    if(disposed||settled) return
    focus=id
    render()
    commit(id)
  }
  function commit(id){
    if(disposed||settled) return
    settled=true
    focus=id
    state.walks[id]=Math.min(limit,state.walks[id]+1)
    render()
    try {
      ctx.choose?.(id)
    } finally {
      try { ctx.save?.() } catch {
        // Denied storage keeps this choice in memory; the host owns recovery.
      }
    }
  }
  function digit(code,key){
    const table={Digit1:1,Digit2:2,Digit3:3,Digit4:4,Numpad1:1,Numpad2:2,Numpad3:3,Numpad4:4}
    const byKey=key==='1'||key==='2'||key==='3'||key==='4'?Number(key):0
    const value=table[code]??byKey
    return value>=1&&value<=cast.length?value:0
  }
  function key(event){
    if(disposed||settled||!event) return false
    const {code,key}=event
    const number=digit(code,key)
    if(number){
      event.preventDefault?.()
      press(number-1)
      return true
    }
    if(code==='ArrowRight'||code==='ArrowDown'||key==='ArrowRight'||key==='ArrowDown'){
      event.preventDefault?.()
      move(1)
      return true
    }
    if(code==='ArrowLeft'||code==='ArrowUp'||key==='ArrowLeft'||key==='ArrowUp'){
      event.preventDefault?.()
      move(-1)
      return true
    }
    if(code==='Enter'||code==='NumpadEnter'||key==='Enter'||code==='Space'||key===' '){
      event.preventDefault?.()
      press(focus)
      return true
    }
    return false
  }
  function frame(nowMs){
    if(disposed||reduced) return
    const now=Number.isFinite(nowMs)?nowMs:0
    if(now-lastSpin<80) return
    lastSpin=now
    root.style.setProperty('--spin',((now*.06)%360).toFixed(2)+'deg')
  }
  function dispose(){
    if(disposed) return
    disposed=true
    settled=true
    for(const [element,type,handler] of bound) element.removeEventListener(type,handler)
    bound.length=0
  }

  render()
  return {key,frame,dispose}
}
