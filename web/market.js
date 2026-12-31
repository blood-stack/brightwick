import {stall,yardKinds} from './landmarks.js'
import {freePlot} from './paving.js'
import {actions as festival} from './festival-play.js'
import {actions as trinkets} from './trinket-play.js'
import {frameActivity} from './scene.js'
import {keepPiece} from './save-compat.js'

const names=['Garland arch','Pavilion','Wishing well','Swing','Windmill','Lantern','Parcels','Flower box','Toadstool','Mailbox','Birdhouse','Sleigh','Little fir']
const paints=[['Berry',0xb33552],['Pine',0x217568],['Honey',0xeeae49],['Sky',0x5889c8],['Plum',0x88598e]]
export const items=yardKinds.map((kind,i)=>({
  kind,name:names[i],family:i<5?'festival':'trinkets',id:i<5?i+1:i-5,
  verb:i<5?festival[i+1]:trinkets[i-5]
}))
const find=kind=>items[yardKinds.indexOf(kind)]
const shapes=[[1.52,.44],[1.62,1.62],[1,1],[1.55,.75],[1.45,1.2]]
export function size(piece){
  const id=yardKinds.indexOf(piece.kind)
  const [w,d]=shapes[id]??(id===7?[.72,.4]:id===11?[.45,.72]:[.48,.48])
  return piece.turn%2?[d,w]:[w,d]
}

export function marketSpot(piece,x,z,gap=0) {
  const [w,d]=size(piece)
  return Math.abs(piece.x-x)<=w+gap && Math.abs(piece.z-z)<=d+gap
}

export function visit(pieces,x,z) {
  if(Math.abs(x-stall.x)<stall.rx+1.17 && Math.abs(z-stall.z)<stall.rz+1.17)
    return {kind:'market',verb:'Free decorations',x:stall.x,z:stall.z}
  let nearest,dist=Infinity
  for(const piece of pieces) {
    const d=Math.hypot(piece.x-x,piece.z-z)
    if(d<dist && marketSpot(piece,x,z,1.15)) {
      dist=d
      nearest=piece
    }
  }
  if(nearest) return {kind:'yard',piece:nearest,verb:find(nearest.kind).verb,x:nearest.x,z:nearest.z}
}

export function canPlace(p,pieces,occupants=[]) {
  const {x,z}=p
  if(!Number.isInteger(x) || !Number.isInteger(z) || !find(p.kind))return false
  const [w,d]=size(p)
  if(Math.abs(x)+w>17.35 || Math.abs(z)+d>17.35) return false
  if(occupants.some(a=>marketSpot(p,a.x,a.z,a.radius??.65))) return false
  // Reserve the plaza, the gate and walking routes, both snowmen and the party.
  if(Math.abs(x)<3.6+w && z+d>-11 && z-d<8.3) return false
  if(Math.abs(x)<10.5+w && z+d>-6 && z-d<1.45) return false
  if(Math.abs(x-11)<1.5+w && z+d> -9 && z-d< -1) return false
  if(Math.abs(x-3)<1.55+w && z+d>6) return false
  if(x-w< -2 && x+w> -11 && z+d>4.6 && z-d<8.3) return false
  if(x-w< -8 && x+w> -15 && z+d>7.5 && z-d<11.9) return false
  if(Math.abs(x-stall.x)<2.9+w && Math.abs(z-stall.z)<2.35+d) return false
  for(let i=-Math.ceil(w);i<=Math.ceil(w);i++) for(let j=-Math.ceil(d);j<=Math.ceil(d);j++){
    if(!freePlot(x+i,z+j)) return false
  }
  return !pieces.some(other=>{
    const [a,b]=size(other)
    return Math.abs(x-other.x)<w+a+1.7 && Math.abs(z-other.z)<d+b+1.7
  })
}

export function nearest(p,pieces,occupants) {
  let best, distance=Infinity
  for(let z=-17;z<=17;z++) for(let x=-17;x<=17;x++){
    const score=(p.x-x)**2+(p.z-z)**2
    if(score>=distance) continue
    const candidate={...p,x,z}
    if(!canPlace(candidate,pieces,occupants)) continue
    best=candidate
    distance=score
  }
  return best
}

// Protect unchanged plots before finding the closest open cell for each mover.
// If a large piece no longer fits, keep it packed at the stall.
export function moveYard(raw){
  if(!Array.isArray(raw?.pieces))return
  const kept=[],movers=[]
  for(const p of raw.pieces.slice(0,256)){
    if(!p||!find(p.kind)||!Number.isInteger(p.x)||!Number.isInteger(p.z)||
        Math.abs(p.x)>17||Math.abs(p.z)>17)continue
    if(canPlace(p,kept))kept.push(p)
    else movers.push(p)
    if(kept.length+movers.length===24)break
  }
  const placed=kept.slice()
  for(const p of movers){
    const next=nearest(p,placed)
    if(!next){
      if(!Array.isArray(raw.boxed))raw.boxed=[]
      raw.boxed.push(p)
      raw.pieces=raw.pieces.filter(item=>item!==p)
      continue
    }
    Object.assign(p,next)
    placed.push(p)
  }
}

export function restore(raw) {
  const pieces=[]
  if(Array.isArray(raw?.pieces)) for(const item of raw.pieces.slice(0,256)){
    if(!item || !find(item.kind)) continue
    const {x,z,kind}=item
    const color=Number.isInteger(item.color) && item.color>=0 && item.color<=0xffffff?item.color:paints[0][1]
    const piece={kind,x,z,turn:[0,1,2,3].includes(item.turn)?item.turn:0,color}
    if(canPlace(piece,pieces)) pieces.push(keepPiece(piece,item))
    if(pieces.length===24) break
  }
  const state={version:1,pieces}
  if(Array.isArray(raw?.boxed)){
    state.boxed=[]
    for(const item of raw.boxed.slice(0,24-pieces.length)){
      if(!find(item?.kind)||!Number.isInteger(item.x)||!Number.isInteger(item.z))continue
      const turn=[0,1,2,3].includes(item.turn)?item.turn:0
      const color=Number.isInteger(item.color)&&item.color>=0&&item.color<=0xffffff?item.color:paints[0][1]
      state.boxed.push(keepPiece({kind:item.kind,x:item.x,z:item.z,color,turn},item))
    }
  }
  return state
}

export const scenery=(state,replace)=>state.pieces.filter(piece=>piece!==replace)

// The draft stays separate from the saved array until Place or Move.
export function open(ctx){
  const {root,state,position,occupants}=ctx
  root.innerHTML=`
    <div class="market-row stock">
      <button id="stock-prev" aria-label="Previous decoration">‹</button>
      <button id="stock-item" title="Switch size"></button>
      <button id="stock-next" aria-label="Next decoration">›</button>
    </div>
    <div class="market-row choices">
      <button id="stock-color"></button>
      <button id="stock-turn">↻ Turn</button>
      <button id="stock-map">Map</button>
    </div>
    <div class="market-row buy">
      <button id="stock-back" aria-label="Undo last change">Undo</button>
      <button id="stock-apply"></button>
      <button id="stock-remove" hidden>Return</button>
    </div>
    <div id="stock-tip" role="status"></div>`
  const $=id=>root.querySelector('#stock-'+id)
  const history=[]
  let current,draft,editing,packed,center,overview=false
  function others(){return state.pieces.filter(piece=>piece!==editing)}
  const inPlace=()=>editing && draft.x===editing.x && draft.z===editing.z
  const repaint=()=>inPlace() && draft.turn===editing.turn
  const allowed=()=>repaint() || canPlace(draft,others(),occupants)
  function refresh(message){
    const same=repaint() && draft.color===editing.color
    const full=!editing && !packed && state.pieces.length+(state.boxed?.length??0)>=24
    const valid=!full && allowed()
    const selected=paints.find(([_,c])=>c===draft.color)
    $('item').textContent=current.name
    $('item').setAttribute('aria-label',current.name+'. Show '+(current.family==='festival'?'small decorations':'structures'))
    $('item').dataset.kind=draft.kind
    $('color').textContent=selected?.[0]??'Color'
    $('color').style.setProperty('--paint','#'+draft.color.toString(16).padStart(6,'0'))
    $('color').setAttribute('aria-label','Change paint, '+$('color').textContent)
    $('turn').setAttribute('aria-label','Turn, currently '+draft.turn*90+' degrees')
    $('map').textContent=overview?'Close-up':'Map'
    $('map').setAttribute('aria-pressed',String(overview))
    $('back').disabled=!history.length
    $('remove').hidden=!editing
    $('apply').disabled=Boolean(same||full)
    const apply=repaint()?'Repaint':inPlace()?'Turn here':editing?'Move here':packed?'Unpack':'Place · Free'
    $('apply').textContent=same?'Placed ✓':full?'Full':!valid?'Find space':apply
    $('tip').textContent=message || (overview?'Tap the map to zoom in':full?'Tap a decoration to return it':!valid?'Leave room to walk':same?'Tap a spot to move it':'Tap snow to choose a spot')
    if(!message && packed)$('tip').textContent=valid?'Saved decoration · Choose a spot':'Saved decoration · Make room first'
    const replace=valid && !same && inPlace()?editing:undefined
    ctx.preview({...draft,family:current.family,id:current.id,footprint:size(draft),invalid:!valid,occupied:same,replace})
  }
  function focus(p){center={x:p.x,z:p.z};overview=false}
  function select(p){
    packed=null
    editing=p
    draft={...p}
    current=find(p.kind)
    focus(p)
    refresh()
  }
  function browse(index,origin=draft){
    current=items[(index+items.length)%items.length]
    packed=state.boxed?.find(p=>p.kind===current.kind)
    const p=packed??{kind:current.kind,x:Math.round(origin.x),z:Math.round(origin.z),turn:0,color:origin.color??paints[0][1]}
    editing=null
    draft=nearest(p,state.pieces,occupants)??{...p}
    focus(draft)
    refresh()
  }
  function cycle(n){browse(yardKinds.indexOf(current.kind)+n)}
  function remember(){
    if(history.length===24) history.shift()
    history.push([state.pieces.slice(),state.boxed?.slice()])
  }
  $('prev').onclick=()=>cycle(-1)
  $('next').onclick=()=>cycle(1)
  $('item').onclick=()=>browse(current.family==='festival'?5:0)
  $('map').onclick=()=>{overview=!overview;refresh()}
  $('color').onclick=()=>{
    draft.color=paints[(paints.findIndex(([_,c])=>c===draft.color)+1)%paints.length][1]
    refresh()
  }
  $('turn').onclick=()=>{draft.turn=(draft.turn+1)%4;refresh()}
  $('apply').onclick=()=>{
    if($('apply').disabled) return
    if(!allowed()){
      const free=nearest(draft,others(),occupants)
      if(free){draft=free;focus(draft)}
      refresh(free?'Try this open spot':'Return a decoration first')
      return
    }
    remember()
    const next=keepPiece({...draft},editing??packed)
    if(packed)state.boxed=state.boxed.filter(p=>p!==packed)
    if(editing) state.pieces[state.pieces.indexOf(editing)]=next
    else state.pieces.push(next)
    ctx.save()
    select(next)
  }
  $('remove').onclick=()=>{
    if(!editing)return
    remember()
    state.pieces=others()
    ctx.save()
    browse(yardKinds.indexOf(current.kind))
    refresh('Returned · Undo to restore')
  }
  $('back').onclick=()=>{
    if(!history.length)return
    const [pieces,boxed]=history.pop()
    state.pieces=pieces
    if(boxed)state.boxed=boxed
    ctx.save()
    const restored=state.pieces.find(p=>marketSpot(p,draft.x,draft.z))
    if(restored) select(restored)
    else browse(yardKinds.indexOf(current.kind))
    refresh('Last change undone')
  }
  if(ctx.landmark?.piece) select(ctx.landmark.piece)
  else browse(state.boxed?.length?yardKinds.indexOf(state.boxed[0].kind):0,position)
  return {
    point(x,z,commit,dragging) {
      if(!commit && !dragging) return
      const found=state.pieces.find(p=>marketSpot(p,x,z,.18))
      if(found && commit) return select(found)
      draft.x=x
      draft.z=z
      if(commit && overview) focus(draft)
      refresh()
    },
    key(e){
      const shortcut={KeyR:'turn',KeyZ:'back',KeyM:'map',KeyQ:'prev',KeyE:'next',KeyF:'apply',Delete:'remove',Enter:'apply'}[e.code]
      if(shortcut) { if(!e.repeat) $(shortcut).click(); return true }
      const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code]
      if(!delta)return false
      draft.x=Math.max(-17,Math.min(17,draft.x+delta[0]))
      draft.z=Math.max(-17,Math.min(17,draft.z+delta[1]))
      if(!overview && Math.hypot(center.x-draft.x,center.z-draft.z)>3)focus(draft)
      refresh()
      return true
    },
    view(frame,w,h){
      const dock=ctx.dock()
      const margins=dock?.left>w*.35?{right:w-dock.left+12}:{bottom:dock?h-dock.top+8:0}
      const target=overview?[0,0,0]:[center.x,1.1,center.z]
      frameActivity(frame.camera,w,h,target,overview?[38,37]:[9,7.6],{tilt:overview?1.34:.79,...margins})
    },
    dispose(){ctx.preview(null)}
  }
}
