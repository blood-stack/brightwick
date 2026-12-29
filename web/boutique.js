import {cast} from './characters.js'

const looks=[
  ['Heart knit','Pine ranger','Lantern coat'],
  ['Snowflake knit','Berry cape','Aurora dress'],
  ['Dock scarf','Harbor watch','Starlight parade'],
  ['Cream hoodie','Honey scout','Cocoa baker']
]

export function restore(raw) {
  const saved=Array.isArray(raw?.wear)?raw.wear:[]
  return {wear:looks.map((_,i)=>[1,2].includes(saved[i])?saved[i]:0)}
}

export function open(ctx) {
  const {root,state,actor}=ctx
  root.dataset.walker=String(actor)
  const names=looks[actor]
  let selected=state.wear[actor]
  function add(parent,tag,className,text='') {
    const node=root.ownerDocument.createElement(tag)
    node.className=className
    node.textContent=text
    if (tag==='button') node.type='button'
    parent.append(node)
    return node
  }
  const mirror=add(root,'div','boutique-mirror')
  const canvas=add(mirror,'canvas','boutique-model')
  canvas.width=canvas.height=384
  canvas.setAttribute('aria-hidden','true')
  let angle=0,last
  function turn(by) {
    angle+=by
    ctx.portrait(actor,canvas,angle)
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0 || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    last=e.clientX
  }
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId) || !e.isPrimary) return
    turn((e.clientX-last)*Math.PI*2/canvas.clientWidth)
    last=e.clientX
  }
  const controls=add(mirror,'div','boutique-turn')
  function rotate(symbol,label,step) {
    const button=add(controls,'button','boutique-angle',symbol)
    button.setAttribute('aria-label',label)
    button.title=label
    button.onclick=()=>turn(step)
  }
  rotate('↶','Turn left (Q)',-Math.PI/4)
  add(controls,'strong','boutique-caption',cast[actor].name)
  rotate('↷','Turn right (E)',Math.PI/4)
  const status=add(mirror,'span','boutique-status')
  status.setAttribute('aria-live','polite')
  const rail=add(root,'div','boutique-rail')
  const buttons=names.map((name,id)=>{
    const button=add(rail,'button','boutique-look')
    button.dataset.look=String(id)
    add(button,'small','boutique-number',String(id+1))
    add(button,'strong','boutique-name',name)
    if (id===selected) add(button,'small','boutique-current','Worn')
    button.onclick=()=>preview(id)
    return button
  })
  const wear=add(rail,'button','boutique-wear','Wear')
  wear.onclick=()=>{
    state.wear[actor]=selected
    ctx.save()
    ctx.close()
  }

  function preview(id) {
    selected=id
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===id)))
    status.textContent=cast[actor].name+' · '+names[id]
    ctx.tryOn(id)
    wear.textContent=id===state.wear[actor]?'Keep':'Wear'
    turn(0)
  }
  preview(selected)
  return {
    key({code}) {
      if (code==='KeyQ'||code==='KeyE') {
        turn(code==='KeyQ'?-Math.PI/4:Math.PI/4)
        return true
      }
      if (code==='ArrowRight'||code==='ArrowDown') preview((selected+1)%3)
      else if (code==='ArrowLeft'||code==='ArrowUp') preview((selected+2)%3)
      else if (/^Digit[123]$/.test(code)) preview(Number(code.at(-1))-1)
      else return false
      wear.focus()
      return true
    }
  }
}
