import {frameActivity} from './scene.js'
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
  if(ctx.stage) draggable(add(root,'div','boutique-stage'))
  const dock=ctx.stage ? add(root,'div','boutique-dock') : root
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
  add(controls,'strong','boutique-caption',cast[actor].name)
  rotate('↷','Turn right (E)',Math.PI/4)
  const status=add(mirror,'span','boutique-status')
  status.setAttribute('aria-live','polite')
  const rail=add(dock,'div','boutique-rail')
  const label=ctx.stage && add(rail,'strong','boutique-label')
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
    if(label) label.textContent=names[id]
    ctx.tryOn(id)
    wear.textContent=id===state.wear[actor]?'Keep':'Wear'
    turn(0)
  }
  preview(selected)
  function view(frame,width,height) {
    const side=width>height && width>=480
    frameActivity(frame.camera,width,height,[0,.84,0],[2.75,2.85],
      side ? {right:218,tilt:.48} : {top:34,bottom:184,tilt:.48})
  }
  return {
    view:ctx.stage ? view : undefined,
    pose:ctx.stage ? ()=>[0,0,angle] : undefined,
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
