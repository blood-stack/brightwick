import {frameActivity} from './scene.js'
import {cast} from './characters.js'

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

export function restore(raw) {
  const saved=Array.isArray(raw?.wear)?raw.wear:[]
  return {wear:looks.map((names,i)=>Number.isInteger(saved[i]) && saved[i]>=0 && saved[i]<names.length?saved[i]:0)}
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
  const label=add(rail,'strong','boutique-label')
  const buttons=names.map((name,id)=>{
    const button=add(rail,'button','boutique-look')
    button.dataset.look=String(id)
    const thumb=add(button,'i','boutique-preview')
    thumb.setAttribute('aria-hidden','true')
    thumb.setAttribute('style','background-position:'+id*100/(names.length-1)+'% '+actor*100/3+'%')
    add(button,'small','boutique-number',String(id+1))
    button.title=name
    button.setAttribute('aria-label',name+(id===selected?', worn':''))
    button.onclick=()=>preview(id)
    return button
  })
  const wear=add(rail,'button','boutique-wear','Wear')
  wear.onclick=()=>{
    state.wear[actor]=selected
    ctx.cue?.('fabric_rustle')
    ctx.save()
    ctx.close()
  }

  function preview(id) {
    selected=id
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===id)))
    status.textContent=cast[actor].name+' · '+names[id]
    label.textContent=names[id]
    ctx.tryOn(id)
    wear.textContent=id===state.wear[actor]?'Keep':'Wear'
    turn(0)
  }
  preview(selected)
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
      if (code==='ArrowRight'||code==='ArrowDown') preview((selected+1)%names.length)
      else if (code==='ArrowLeft'||code==='ArrowUp') preview((selected+names.length-1)%names.length)
      else if (/^Digit[0-9]$/.test(code)) preview((Number(code.at(-1)) + 9) % 10)
      else if (code==='Minus') preview(10)
      else if (code==='Equal') preview(11)
      else if (code==='BracketLeft') preview(12)
      else if (code==='BracketRight') preview(13)
      else if (['KeyA','KeyS','KeyD','KeyF','KeyG'].includes(code)) preview(14+'ASDFG'.indexOf(code.at(-1)))
      else return false
      wear.focus()
      return true
    }
  }
}
