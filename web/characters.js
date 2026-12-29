// Brightwick characters: choose a walker from the live 3D cast.
// No module-load DOM access. The host supplies ctx.root, the clock and storage.
const names=['Kevin','Helen','Filippe','Harry']
const slugs=['kevin','helen','filippe','harry']
const favorites=['vegetable','flower','fish','meal']
const roles=['Dad','Mom','Big brother · 4','Little brother · 3']
const blurbs=[
  'we only need one stone. Maybe a bridge, too.',
  'shall we grow a buttonhole for Snowball?',
  'I taught Harry to whistle. We’re both still practicing.',
  'Filippe held my paw! Now it’s warm all over!'
]
const replies=[
  'I’ll chop. Save a carrot for Snowball’s nose!',
  'a flower! Shall we let Snowball wear it?',
  'Harry gets to name this one. I named the last six.',
  'two spoons! One for me and one for Filippe!'
]

export function address(speaker,listener){
  return speaker>=2 && listener<2 ? roles[listener] : names[listener]
}

export function greeting(speaker,listener,bag){
  let line=bag?.[favorites[speaker]]>0?replies[speaker]:blurbs[speaker]
  if(speaker===2 && listener===3) line=bag?.fish?'look, a fish! I named it after you.':'hold my hand. I know the best puddles.'
  if(speaker===3 && listener===2) line=bag?.meal?'I saved you the squishy middle!':'I love you a whole sky! Bear hug?'
  if(speaker===0 && listener===1 && !bag?.vegetable) line='remember when the boys both fit in my coat?'
  if(speaker===1 && listener===0 && !bag?.flower) line='the boys saved us a dance. Both feet ready?'
  return speaker!==listener && names[listener] ? address(speaker,listener)+', '+line
    : line[0].toUpperCase()+line.slice(1)
}

const limit=9999

export const cast=Object.freeze(names.map((name,id)=>Object.freeze({id,slug:slugs[id],name,role:roles[id],blurb:blurbs[id]})))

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
  ring.setAttribute('aria-label','Choose a family member')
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
    const model=studio('canvas','art')
    model.setAttribute('aria-hidden','true')
    portrait.append(model)
    ctx.portrait(id,model)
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
  const large=studio('canvas','art')
  medallion.append(large)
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
  const role=studio('small','role')
  preview.append(name,role,blurb,status,walk)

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
    ctx.portrait(focus,large)
    name.textContent=character.name
    role.textContent=character.role
    blurb.textContent=greeting(focus,actor,ctx.bag)
    if(!reduced && !settled) large.animate?.(
      [{transform:'translateY(3%) scale(.96)'},{transform:'translateY(-2%)'},{transform:'none'}],
      {duration:240,easing:'ease-out'}
    )
    status.textContent=character.name+' selected. '+blurb.textContent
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
