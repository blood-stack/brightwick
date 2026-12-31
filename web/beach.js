import * as fishing from './fishing.js'
import {joint,modelAt} from './scene.js'

export const enabled=true
export const shells=['Coral','Iris','Jade','Amber','Rose']
export const spots=[
  {x:1,z:-6.5,kind:0},{x:-4,z:-5,kind:1},{x:7,z:-4,kind:2},
  {x:-8,z:-1,kind:3},{x:3,z:-1,kind:4},{x:-2,z:2,kind:2},
  {x:1,z:1.8,kind:1},{x:7,z:2,kind:0}
]
export const catalog=[
  {name:'Mint anchovy',color:0x26bfb5,spot:0,rarity:'Common'},
  {name:'Cinder snapper',color:0xff794e,spot:1,rarity:'Common'},
  {name:'Tideglass wrasse',color:0x547add,spot:0,rarity:'Uncommon'},
  {name:'Orchid rayfin',color:0xcb68be,spot:1,rarity:'Uncommon'},
  {name:'Honeycomb tang',color:0xffbc34,spot:0,rarity:'Rare'},
  {name:'Nightfall grouper',color:0x8350d5,spot:1,rarity:'Rare'}
]

const count=n=>Number.isSafeInteger(n)&&n>0?n:0
export function restore(raw){
  const counts=Array.isArray(raw?.shells)?raw.shells:[]
  return {version:1,shells:shells.map((_,i)=>count(counts[i])),
    total:count(raw?.total),catches:fishing.restore(raw,catalog).catches}
}

export function apply(state,action){
  if(state?.version!==1||!action)return false
  const {kind,spot,species,bank,grams,castId}=action
  if(kind==='shell'){
    if(!Number.isInteger(spot)||!spots[spot])return false
    const index=spots[spot].kind
    if(state.shells[index]>=Number.MAX_SAFE_INTEGER)return false
    state.shells[index]++
    return true
  }
  if(kind!=='catch'||!count(castId)||!Number.isInteger(species)||!catalog[species]||
    catalog[species].spot!==bank||!count(grams)||grams>9999||state.total>=Number.MAX_SAFE_INTEGER)return false
  state.total++
  state.catches.push({kind:species,grams})
  if(state.catches.length>8)state.catches.shift()
  return true
}

// Village arranges a new scene on room entry. Picked spots last only for this visit.
let revision
const picked=new Set()
const models=new WeakMap()
export function draw(frame,{model}){
  if(frame.revision!==revision){
    revision=frame.revision
    picked.clear()
  }
  // Stagger followers on the narrow deck without moving their walking checkpoints.
  const {actors,instances,scene,player}=frame
  if(!frame.staged&&actors&&actors[player*4+1]>3){
    let side=-1
    for(let id=0;id<4;id++){
      if(id===player)continue
      const x=actors[id*4],z=actors[id*4+1]
      const blend=Math.max(0,Math.min(1,actors[player*4+1]-3,z-1.5,1-Math.abs(x+5)))
      const dx=side*.76*blend
      side=-side
      actors[id*4]+=dx
      for(let j=0;j<6;j++)instances[(scene[34]+id*6+j)*16+12]+=dx
      instances[(scene[26]+id)*16+12]+=dx
    }
  }
  if(!models.has(model))models.set(model,shells.map((_,i)=>model('beach',i)))
  const parts=frame.parts??=[]
  spots.forEach(({x,z,kind},i)=>{
    if(!picked.has(i))parts.push(modelAt(models.get(model)[kind],x,0,z,1,x*.18))
  })
}

const pier=(x,z)=>Math.abs(x+5)<=1.01&&z>=4.25&&z<=6.77
const find=(x,z)=>spots.findIndex((s,i)=>!picked.has(i)&&Math.hypot(x-s.x,z-s.z)<=1.12)
export function nearby(x,z){
  return pier(x,z)?'fish':find(x,z)>=0?'shell':null
}
export function target(x,z){
  if(pier(x,z))return z<5.55?0:1
  const i=find(x,z)
  return i<0?null:i
}

function helper(frame,id,x,z,yaw,pitch){
  const {actors,instances,scene}=frame
  actors.set([x,z,yaw,0],id*4)
  const start=scene[34]*16+id*96
  const height=[1,.94,.38,.38][id]
  for(let j=0;j<6;j++)joint(instances,start+j*16,0,height,0,x,height,z,j===2?pitch:0,0,yaw)
  const shadow=(scene[26]+id)*16
  instances[shadow+12]=x
  instances[shadow+14]=z
}

export function open(ctx){
  const {state,target,leader}=ctx
  // The scaffold locks the character switcher in shared villages. Prefer an
  // explicit channel flag when supplied by the activity host.
  const shared=ctx.shared??ctx.root?.ownerDocument?.getElementById('switch')?.disabled
  if(ctx.action==='shell'){
    if(shared){
      const visit=revision
      ctx.send('shell',{spot:target}).then(ok=>{
        if(ok&&revision===visit)picked.add(target)
      })
    }else if(!picked.has(target)&&apply(state,{kind:'shell',spot:target})){
      picked.add(target)
      ctx.save()
    }
    // Let village finish assigning its session before closing the one-press pickup.
    queueMicrotask(ctx.close)
    return {}
  }
  const journal=fishing.restore(state,catalog)
  const geometry={x:-3.03,z:5.64,deck:0,water:-.06}
  const helpers=[0,1,2,3].filter(id=>id!==leader)
  const basket=ctx.model('garden',2)
  const ripple=ctx.model('tackle',1)
  let turn=0
  const rod=fishing.open({...ctx,state:journal,catalog,geometry,fishModel:'beach',
    model:(family,id)=>ctx.model(family,family==='beach'?5+id:id),
    castPhase(phase,bank){
      if(phase==='cast')turn++
      if(shared)return ctx.castPhase(phase,bank)
    },
    catchSink({kind,grams}){
      if(shared)return ctx.catchSink({kind,grams}).then(ok=>{
        if(ok)Object.assign(journal,fishing.restore(state,catalog))
        return ok
      })
      if(!apply(state,{kind:'catch',species:kind,bank:ctx.bank,grams,castId:turn}))return false
      Object.assign(journal,fishing.restore(state,catalog))
      ctx.bag.fish=Math.min(Number.MAX_SAFE_INTEGER,ctx.bag.fish+1)
      ctx.save()
      return true
    }
  })
  const options=ctx.root.querySelector('.fw-spot').options
  options[0].textContent='Pier shallows'
  options[1].textContent='Open sea'
  return {...rod,view(frame,w,h){
    // The square phone canvas sits between the controls. Scale both dimensions
    // equally so the rod reserves less space for controls outside the canvas.
    const scale=w===h&&h<530?530/h:1
    rod.view(frame,w*scale,h*scale)
    const phase=ctx.root.dataset.phase
    const wave=ctx.reducedMotion?0:Math.sin(ctx.elapsed()*.007)
    // Rotate the lookout, creel keeper and cheering companion each cast.
    const lookout=helpers[turn%3],keeper=helpers[(turn+1)%3],cheer=helpers[(turn+2)%3]
    helper(frame,lookout,-5.52,4.36,.68,phase==='bite'?-2.4:-1.18)
    helper(frame,keeper,-5.28,6.45,.8,-.74)
    helper(frame,cheer,-5.94,5.4,.54,-2.2+.3*wave)
    frame.parts.push(modelAt(basket,-4.62,0,6.46,.8))
    if(phase==='bite')frame.parts.push(modelAt(ripple,-3.08,-.045,4.62,.65+.1*wave))
  }}
}
