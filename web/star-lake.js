import * as fishing from './fishing.js'
import {sit} from './bench.js'
import * as canoe from './canoe.js'
import {frameActivity,modelAt} from './scene.js'

export const enabled=true
export const catalog=[
  {name:'Glass sprat',color:0x67d7da,spot:0,rarity:'Common'},
  {name:'Peach dace',color:0xe68b68,spot:1,rarity:'Common'},
  {name:'Iris bream',color:0x878de5,spot:0,rarity:'Uncommon'},
  {name:'Fern bass',color:0x51b689,spot:1,rarity:'Uncommon'},
  {name:'Sunburst tench',color:0xf8bb49,spot:0,rarity:'Rare'},
  {name:'Rosefin carp',color:0xdf78ae,spot:1,rarity:'Rare'}
]
export function restore(raw){
  return {version:1,...fishing.restore(raw,catalog)}
}

export function apply(state,{kind,species,bank,grams,castId}){
  if(kind!=='catch'||state.version!==1||!Number.isSafeInteger(castId)||castId<1||
    !Number.isInteger(species)||!catalog[species]||catalog[species].spot!==bank||
    !Number.isInteger(grams)||grams<1||grams>9999)return false
  state.total=Math.min(9999,state.total+1)
  state.catches.push({kind:species,grams})
  Object.assign(state,restore(state))
  return true
}

const banks=[-6,5]
export const lakeQuests=[
  {id:'pier',feature:'fish',bank:0,room:8,x:banks[0],z:-4.4,label:'Fish at the pier',tip:'Walk out between the two lanterns'},
  {id:'reeds',feature:'fish',bank:1,room:8,x:banks[1],z:-4.4,label:'Fish by the reeds',tip:'Walk to the cattails on the right bank'},
  {id:'seats',feature:'sit',room:8,x:0,z:0,label:'Sit together',tip:'Meet under the string lights'}
]
const seatX=i=>(i-1.5)*.76
export function nearby(x,z){
  if(banks.some(b=>Math.abs(x-b)<=.96)&&z>=-5.12&&z<=-3.22)return 'fish'
  if(Math.abs(x)<=1.52&&z>=-.35&&z<=.68)return 'sit'
  if(canoe.nearby(x,z))return 'canoe'
  return null
}
export function target(x,z){
  switch(nearby(x,z)){
    case 'fish':return x<0?0:1
    case 'sit':return Math.min(3,Math.floor(x/.76+2))
    default:return null
  }
}

// Village supplies cloned actor and instance buffers. Keep the six joints and shadow together.
function stand(frame,id,x,z,yaw,lift=0){
  const {instances,actors,scene}=frame
  const {matrix}=modelAt(null,x,lift,z,1,yaw)
  for(let j=0;j<6;j++)instances.set(matrix,scene[34]*16+id*96+j*16)
  actors.set([x,z,yaw,0],4*id)
  const shadow=(scene[26]+id)*16
  instances[shadow+12]=x
  instances[shadow+14]=z
}

// Raise a paw or mitten around its shoulder in local space.
function reach(frame,id,angle,arm=2){
  const m=frame.instances,k=frame.scene[34]*16+id*96+arm*16
  const c=Math.cos(angle),s=Math.sin(angle),height=[1,.94,.38,.38][id]
  for(let i=k;i<k+3;i++){
    const y=m[i+4],z=m[i+8]
    m[i+4]=c*y-s*z
    m[i+8]=s*y+c*z
    m[i+12]+=(y-m[i+4])*height
  }
}

// Move knees and boots past the raised front slat and rest each body on the incline.
const chairDepth=[-.98,-.95,-1.21,-1.03]
const chairRise=[.126,.108,.095,.112]

function portrait(ctx){
  const {root,leader,target}=ctx
  root.innerHTML=`<div style="position:absolute;bottom:max(16px,env(safe-area-inset-bottom));inset-inline:0;display:flex;justify-content:center;gap:8px">
    <button type="button" style="min-height:44px" aria-keyshortcuts="F">Stand</button>
    <button type="button" style="min-height:44px" aria-keyshortcuts="V">Photo</button></div>`
  const toggle=root.querySelector('button'),photo=root.querySelector('button:last-child')
  let seated=true
  function view(frame,w,h){
    const ms=ctx.elapsed()
    for(let i=0;i<4;i++){
      const id=(leader+i-target+4)%4,x=seatX(i)
      stand(frame,id,x,seated?-.96:.16,0)
      if(seated)sit(frame,id,x,chairDepth[id],ms,ctx.reducedMotion,(i-1.5)*.13,chairRise[id])
    }
    frame.photoCenter=[0,1.25,seated?-.96:.16]
    frameActivity(frame.camera,w,h,frame.photoCenter,[5.55,3.85],{tilt:.29,top:54,bottom:78})
  }
  toggle.onclick=()=>{
    seated=!seated
    toggle.textContent=seated?'Stand':'Cuddle'
  }
  photo.onclick=()=>ctx.groupPhoto(view,8)
  return {tableau:8,view,key(e){
    if(e.repeat)return false
    if(e.code==='KeyV')photo.click()
    else if(e.code==='KeyF'||e.code==='Space'&&!e.target?.closest('button'))toggle.click()
    else if(e.code==='KeyG')ctx.close()
    else return false
    return true
  }}
}

const cache=new WeakMap()
function mesh(ctx,family,id){
  if(!cache.has(ctx.model))cache.set(ctx.model,{})
  return cache.get(ctx.model)[family+id]??=ctx.model(family,id)
}

function peerGear(frame,ctx,cast,x,z,id){
  const t=ctx.reducedMotion?0:ctx.now*.006
  const parts=frame.parts??=[]
  if(cast.phase==='landed'){
    parts.push(modelAt(mesh(ctx,'lake',cast.species),x+.65,1.13,z,1,.1,.11*Math.sin(t)))
    return
  }
  const bite=cast.phase==='bite',reel=cast.phase==='reel'
  parts.push(modelAt(mesh(ctx,'tackle',2),x+.23,id<2?.79:.35,z+.21,.77,1.57))
  const bx=x+(reel?1.33:2.5),by=cast.phase==='cast'?.73:bite?-.08+.09*Math.sin(3*t):-.04
  parts.push(modelAt(mesh(ctx,'tackle',0),bx,by,z,.82))
  if(cast.phase!=='cast')parts.push(modelAt(mesh(ctx,'tackle',1),bx,-.05,z,(bite?1.1:.68)+.1*Math.sin(t)))
}

export function water(frame,ctx,impacts=[]){
  const time=ctx.now/1000
  frame.lakeWater={time,reduced:!!ctx.reducedMotion,impacts:impacts.filter(hit=>time-hit.at<1.5)}
}

function splash(hits,bank,now,power){
  if(hits.length===10)hits.shift()
  hits.push({x:banks[bank]+2.5,z:-4.4,at:now/1000,power})
}

let peerPhase,peerBank
const peerHits=[]
export function draw(frame,ctx){
  const peer=ctx.casts[1-ctx.actor]
  if(!peer)peerHits.length=0
  else if((peer.phase==='bite'||peer.phase==='landed')&&(peer.phase!==peerPhase||peer.bank!==peerBank))
    splash(peerHits,peer.bank,ctx.now,.9)
  peerPhase=peer?.phase
  peerBank=peer?.bank
  water(frame,ctx,peerHits)
  if(!frame.staged&&ctx.model)canoe.moor(frame,ctx)
  if(frame.staged||!peer)return
  const x=banks[peer.bank]
  if(peer.leader>=2){
    stand(frame,peer.leader,x,-4.4,1.57)
    reach(frame,peer.leader,peer.phase==='landed'?2.35:1.1)
  }
  peerGear(frame,ctx,peer,x,-4.4,peer.leader)
}

// A dip net made from the tackle line and hoop, with a tapered pocket.
function net(frame,ctx,x,y,z){
  const line=mesh(ctx,'tackle',3)
  frame.parts.push(modelAt(line,x,y,z,1,0,-Math.PI/2))
  frame.parts.push(modelAt(mesh(ctx,'tackle',1),x+1.27,y,z,.63))
  for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const strand=modelAt(line,x+1.27,y-.31,z,1,a)
    strand.matrix.set([.28*Math.cos(a),.31,-.28*Math.sin(a)],4)
    frame.parts.push(strand)
  }
}

export function open(ctx){
  if(ctx.action==='canoe')return canoe.open(ctx)
  if(ctx.action==='sit')return portrait(ctx)
  const x=banks[ctx.bank],z=-4.4
  const geometry={x:x+1.97,z:z+.04,water:-.06,deck:0}
  const casting=[]
  const clock=()=>ctx.now??performance.now()
  let turn=0,wasLanded=false
  const rod=fishing.open({...ctx,catalog,geometry,castPhase(phase,bank){
    if(phase==='cast'){
      turn++
      splash(casting,bank,clock(),1)
    }else if(phase==='bite')splash(casting,bank,clock(),.7)
    return ctx.castPhase(phase,bank)
  }})
  return {...rod,view(frame,w,h){
    rod.view(frame,w,h)
    const now=ctx.elapsed(),t=ctx.reducedMotion?0:now*.006
    const peer=ctx.casts()[1-ctx.actor]
    const landedCast=ctx.root.getAttribute('data-phase')==='landed'
    // A confirmed landing updates the panel without a castPhase callback.
    const ms=clock()
    if(landedCast&&!wasLanded)splash(casting,ctx.bank,ms,1.2)
    wasLanded=landedCast
    water(frame,{now:ms,reducedMotion:ctx.reducedMotion},casting.concat(frame.lakeWater?.impacts??[]))
    const landed=landedCast||peer?.phase==='landed'
    const helpers=[0,1,2,3].filter(id=>id!==ctx.leader)
    if(peer){
      // Keep both anglers in the close-up even when fishing opposite banks.
      const id=helpers.includes(peer.leader)?peer.leader:helpers[0]
      helpers.splice(helpers.indexOf(id),1)
      stand(frame,id,x,z-1,1.57)
      reach(frame,id,landed?2.35:1.1)
      peerGear(frame,{...ctx,now},peer,x,z-1,id)
    }
    const jump=landed ? .2*Math.abs(Math.sin(t)) : 0
    if(landed)reach(frame,ctx.leader,2.3+.15*Math.sin(t),landedCast?2:3)
    const spot=helpers[turn%helpers.length],holder=helpers[(turn+1)%helpers.length]
    stand(frame,spot,x-.82,z-.57,1.32,jump)
    reach(frame,spot,landed?2.4:1.15)
    stand(frame,holder,x-.43,z+.98,1.75,jump)
    reach(frame,holder,.75)
    if(landed)reach(frame,holder,2.35,3)
    net(frame,ctx,x-.16,(holder<2?.53:.29)+jump,z+.98)
    frame.parts.push(modelAt(mesh(ctx,'tackle',1),x+1.48,-.05,z-.55,.54+.08*Math.cos(t)))
    if(!peer){
      const cheer=helpers[(turn+2)%3]
      stand(frame,cheer,x-.91,z+.29,.68,jump||.06*Math.abs(Math.sin(t)))
      reach(frame,cheer,2.35+.24*Math.sin(t))
    }
  }}
}
