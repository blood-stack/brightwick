import {frameActivity} from './scene.js'
import {cast} from './characters.js'
import {retired} from './looks-retired.js'

export const looks=[
  ['Heart knit','OVO Canada','Tokyo Originals','Crooks & Castles','Hoodrich','Bred Jordans',
    'Outrun','Reissue','Gridlock','Downpour','Night Market',
    'Strip Lights','Desert Rose','Golden Hour',
    'Apex','Pace Note','Feint','Moray','Drafting'],
  ['Snowflake knit','Speak Now cardigan','Folklore cardigan','Red cardigan','Lover sweater','Rose Air',
    'Sweetpea','Edamame','Limonaia','Fresco','Wisteria',
    'Midnight Dots','Cherry Soda','Marigold',
    'Last Light','Torch Ginger','Taffy','Soubrette','Mignonette'],
  ['Dock scarf','Adidas Triple Stripe','Nike Baby Air','Mustard Club','Bubblegum','Snow Day',
    'Counterlight','Thermocline','Faceoff','Cold Front','Swerve',
    'Neon Tide','Redline','Gold Rush',
    'Hydrofoil','Lapwing','Thermals','Chicane','Mainspring'],
  ['Cream hoodie','Gingerbread','Little Elf','Christmas Jordans','Hot Cocoa','Santa’s Helper',
    'Tall Story','Apiary','Tea Cosy','Sunbreak','Fairlead',
    'Sunshine','Little Ace','Blue Skies',
    'Gondola','Dovetail','Canelé','Gouache','Amaro']
]

const family=['Kevin','Helen','Filippe','Harry Pawter']

function known(id,names) {
  return Number.isInteger(id) && id>=0 && id<names.length
}

export function restore(raw) {
  const saved=Array.isArray(raw?.wear)?raw.wear:[]
  const held=Array.isArray(raw?.archived)?raw.archived:[]
  return {
    wear:looks.map((names,i)=>known(saved[i],names)?saved[i]:0),
    archived:looks.map((names,i)=>[...new Set(
      (Array.isArray(held[i])?held[i]:[]).filter(id=>known(id,names))
    )])
  }
}

export function isRetired(actor,id) {
  return retired[actor]?.includes(looks[actor]?.[id])===true
}

// A removed model must never reach the wardrobe bitfield. Wear the first live
// look instead of leaving a ghost on the family.
export function resolveWear(wear) {
  return looks.map((names,actor)=>{
    const id=known(wear?.[actor],names)?wear[actor]:0
    if(!isRetired(actor,id)) return id
    const live=names.findIndex((_,look)=>!isRetired(actor,look))
    return live<0?0:live
  })
}

export function open(ctx) {
  const {root,state,actor}=ctx
  root.dataset.walker=String(actor)
  const names=looks[actor]
  if (!Array.isArray(state.archived)) state.archived=[]
  if (!Array.isArray(state.archived[actor]))
    state.archived=looks.map((_,i)=>Array.isArray(state.archived[i])?state.archived[i]:[])
  const archived=state.archived[actor]
  const held=id=>archived.includes(id)
  const gone=id=>isRetired(actor,id)
  const worn=state.wear[actor]
  // Open on the wardrobe, or on the archived shelf when the worn look moved there.
  let mode=held(worn)||gone(worn)?'archived':'active'
  let selected=known(worn,names)?worn:0
  function add(parent,tag,className,text='') {
    const node=root.ownerDocument.createElement(tag)
    node.className=className
    node.textContent=text
    if (tag==='button') node.type='button'
    parent.append(node)
    return node
  }
  draggable(add(root,'div','boutique-stage'))
  const dock=add(root,'div','boutique-dock')
  const mirror=add(dock,'div','boutique-mirror')
  const canvas=add(mirror,'canvas','boutique-model')
  canvas.width=canvas.height=384
  canvas.setAttribute('aria-hidden','true')
  let angle=0,last
  function turn(by) {
    angle+=by
    ctx.portrait(actor,canvas,angle)
  }
  function draggable(area) {
    area.onpointerdown=e=>{
      if(e.button!==0 || !e.isPrimary) return
      area.setPointerCapture(e.pointerId)
      last=e.clientX
    }
    area.onpointermove=e=>{
      if(!area.hasPointerCapture(e.pointerId) || !e.isPrimary) return
      turn((e.clientX-last)*Math.PI*2/Math.min(440,area.clientWidth))
      last=e.clientX
    }
  }
  draggable(canvas)
  const controls=add(mirror,'div','boutique-turn')
  function rotate(symbol,label,step) {
    const button=add(controls,'button','boutique-angle',symbol)
    button.setAttribute('aria-label',label)
    button.title=label
    button.onclick=()=>turn(step)
  }
  rotate('↶','Turn left (Q)',-Math.PI/4)
  rotate('↷','Turn right (E)',Math.PI/4)
  const status=add(mirror,'span','boutique-status')
  status.setAttribute('aria-live','polite')
  const rail=add(dock,'div','boutique-rail')
  const head=add(rail,'div','boutique-head')
  const label=add(head,'strong','boutique-label')
  const filter=add(head,'button','boutique-filter')
  const copy=add(head,'button','boutique-copy','Copy')
  copy.title='Copy archived looks for the model cleanup'
  copy.setAttribute('aria-label','Copy the archived looks list')
  const buttons=names.map((name,id)=>{
    const button=add(rail,'button','boutique-look')
    button.dataset.look=String(id)
    const thumb=add(button,'i','boutique-preview')
    thumb.setAttribute('aria-hidden','true')
    thumb.setAttribute('style','background-position:'+id*100/(names.length-1)+'% '+actor*100/3+'%')
    add(button,'small','boutique-number',String(id+1))
    add(button,'small','boutique-badge')
    button.title=name
    button.setAttribute('aria-label',name+(id===worn?', worn':''))
    button.onclick=()=>preview(id)
    return button
  })
  const wear=add(rail,'button','boutique-wear','Wear')
  wear.onclick=()=>{
    if(gone(selected)) return
    state.wear[actor]=selected
    ctx.cue?.('fabric_rustle')
    ctx.save()
    ctx.close()
  }
  const archive=add(rail,'button','boutique-archive','Archive')
  archive.onclick=()=>{
    if(gone(selected)) return
    if(held(selected)) archived.splice(archived.indexOf(selected),1)
    else archived.push(selected)
    ctx.save?.()
    refresh()
    if(visible(selected)) return preview(selected)
    settle()
  }

  function isShown(id) {
    return mode==='active' ? !held(id)&&!gone(id) : held(id)||gone(id)
  }
  function visible(id) { return known(id,names) && isShown(id) }
  function firstVisible() { return names.map((_,id)=>id).find(visible) }
  function pick(id) { return visible(id)?id:firstVisible() }
  function others() { return names.map((_,id)=>id).filter(id=>held(id)||gone(id)) }
  // After archiving or unarchiving, land on the worn look, the next visible
  // one, or the other shelf instead of leaving a blank rail.
  function settle() {
    let next=pick(worn)
    if(next===undefined){
      mode=mode==='active'?'archived':'active'
      refresh()
      next=pick(worn)
    }
    preview(next??0)
    if(!visible(next??0)) status.textContent=cast[actor].name+' · Nothing here yet'
  }

  function refresh() {
    buttons.forEach((button,id)=>{
      button.hidden=!isShown(id)
      button.dataset.archived=String(held(id))
      button.dataset.deleted=String(gone(id))
      const badge=all(button).find(node=>node.className==='boutique-badge')
      if(badge) badge.textContent=gone(id)?'Deleted':held(id)?'Archived':''
    })
    const count=others().length
    filter.textContent=mode==='active'?`Archived (${count})`:'Back to wardrobe'
    filter.title=mode==='active'?'Show archived and deleted looks':'Return to the live wardrobe'
    copy.hidden=mode!=='archived'
    copy.disabled=count===0
  }
  function all(node){ return [node,...Array.from(node.children??[]).flatMap(all)] }

  function copyText() {
    return looks.map((names,index)=>{
      const ids=names.map((_,id)=>id).filter(id=>
        (Array.isArray(state.archived[index])&&state.archived[index].includes(id))||isRetired(index,id))
      if(!ids.length) return null
      return family[index]+': '+ids.map(id=>
        `${id+1}. ${names[id]}${isRetired(index,id)?' [deleted]':''}`).join('; ')
    }).filter(Boolean).join('\n')
  }
  copy.onclick=()=>{
    const text=copyText()
    const manual=()=>{
      status.textContent=text||'No archived looks'
      if(text && typeof window!=='undefined' && typeof window.prompt==='function')
        window.prompt('Copy this archived looks list',text)
    }
    if(text && typeof navigator!=='undefined'&&navigator.clipboard?.writeText)
      navigator.clipboard.writeText(text).then(
        ()=>{status.textContent='Copied archived looks'},manual)
    else manual()
  }

  function preview(id) {
    if(!visible(id)) return
    const dead=gone(id)
    selected=id
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===id)))
    status.textContent=cast[actor].name+' · '+names[id]+(dead?' · Deleted':held(id)?' · Archived':'')
    label.textContent=names[id]
    if(!dead) ctx.tryOn(id)
    wear.textContent=dead?'Deleted':id===state.wear[actor]?'Keep':'Wear'
    wear.disabled=dead
    archive.textContent=dead?'Deleted':held(id)?'Unarchive':'Archive'
    archive.disabled=dead
    archive.setAttribute('aria-label',archive.textContent+' '+names[id])
    turn(0)
  }
  filter.onclick=()=>{
    if(mode==='active'&&others().length===0){
      status.textContent=cast[actor].name+' · Nothing archived yet'
      return
    }
    mode=mode==='active'?'archived':'active'
    refresh()
    const next=pick(selected)??firstVisible()
    if(next===undefined) return settle()
    preview(next)
  }

  function step(from,delta) {
    const ids=names.map((_,id)=>id).filter(visible)
    if(!ids.length) return from
    const at=ids.indexOf(from)
    if(at<0) return delta>0?ids[0]:ids[ids.length-1]
    return ids[(at+delta+ids.length)%ids.length]
  }

  refresh()
  preview(pick(selected)??0)
  function view(frame,width,height) {
    const side=width>height && width>=480
    frameActivity(frame.camera,width,height,[0,actor<2?.82:.5,0],actor<2?[2.18,2.40]:[1.82,1.77],
      side ? {right:270,tilt:.48} : {top:34,bottom:299,tilt:.48})
  }
  return {
    view,
    pose:()=>[0,0,angle],
    key({code}) {
      if (code==='KeyQ'||code==='KeyE') {
        turn(code==='KeyQ'?-Math.PI/4:Math.PI/4)
        return true
      }
      const digit=/^Digit[0-9]$/.test(code)?(Number(code.at(-1))+9)%10:
        code==='Minus'?10:code==='Equal'?11:
        code==='BracketLeft'?12:code==='BracketRight'?13:
        ['KeyA','KeyS','KeyD','KeyF','KeyG'].includes(code)?14+'ASDFG'.indexOf(code.at(-1)):-1
      if (code==='ArrowRight'||code==='ArrowDown') preview(step(selected,1))
      else if (code==='ArrowLeft'||code==='ArrowUp') preview(step(selected,-1))
      else if (digit>=0) { if(visible(digit)) preview(digit) }
      else return false
      wear.focus()
      return true
    }
  }
}
