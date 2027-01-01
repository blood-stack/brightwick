import {frameActivity,joint,modelAt} from './scene.js'
import {hit as impact} from './feel.js'

export const enabled=true
const ores=['Copper','Silver','Crystal']
const seams=[[-4,-3],[4,-3],[-4,2],[4,2]]
const validFloor=n=>[0,1,2].includes(n)
const validTrip=id=>Number.isSafeInteger(id)&&id>0 ||
  typeof id==='string' && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)

export function unlocked(state,floor){
  return floor===0 || (validFloor(floor) && state.totals.slice(0,floor).every(n=>n>=2))
}

export function restore(raw){
  const state={version:1,tripId:null,totals:[0,0,0],stages:Array(12).fill(0)}
  if(raw?.version!==1)return state
  if(validTrip(raw.tripId))state.tripId=raw.tripId
  for(let floor=0;floor<3 && unlocked(state,floor);floor++){
    const n=raw.totals?.[floor]
    if(Number.isSafeInteger(n)&&n>=0)state.totals[floor]=n
    if(!state.tripId)continue
    for(let i=floor*4;i<floor*4+4;i++){
      const stage=raw.stages?.[i]
      if(stage===1||stage===2)state.stages[i]=stage
    }
  }
  return state
}

export function apply(state,{kind,tripId,floor,seam,stage,to,leader}){
  if(!validTrip(tripId))return false
  if(kind==='trip'){
    if(state.tripId===tripId)return false
    state.tripId=tripId
    state.stages.fill(0)
    return true
  }
  if(state.tripId!==tripId || !unlocked(state,floor))return false
  if(kind==='lift')return floor!==to && unlocked(state,to)
  const i=4*floor+seam
  if(kind!=='strike'||![0,1,2,3].includes(leader)||![0,1,2,3].includes(seam)||
     ![0,1].includes(stage)||state.stages[i]!==stage||state.totals[floor]===Number.MAX_SAFE_INTEGER)return false
  state.stages[i]++
  if(stage===1)state.totals[floor]++
  return true
}

export function target(x,z,floor){
  if(!validFloor(floor))return null
  const i=seams.findIndex(([a,b])=>Math.hypot(x-a,z-b)<=2.35)
  return i<0?null:i
}

export function nearby(x,z,floor){
  if(target(x,z,floor)!==null)return 'strike'
  return validFloor(floor)&&Math.hypot(x,z+5.5)<=2.25?'lift':null
}

// Copy the outcrop once per floor, like the playground snowball. Rebase the
// vertices so all four sockets share one mesh without changing scene groups.
const models=[]
function sample({indices,vertices,scene,objects},id){
  const ids=indices.slice(scene[0]+(objects[id-1]??0),scene[0]+objects[id])
  const first=Math.min(...ids)
  const bytes=vertices.slice(first*36,(Math.max(...ids)+1)*36)
  const floats=new Float32Array(bytes.buffer)
  for(let i=2;i<floats.length;i+=9)floats[i]+=10.5
  return {vertices:bytes,indices:ids.map(i=>i-first)}
}

function outcrop(parts,rock,i,stage){
  const [x,z]=seams[i],obstacle='rock'+i
  if(stage===0)parts.push({...modelAt(rock,x,0,z),obstacle})
  if(stage===1)parts.push(
    {...modelAt(rock,x-.36,.04,z+.12,.46,-.64,.32),obstacle},
    {...modelAt(rock,x+.3,.02,z-.06,.64,.81,-.23),obstacle})
}

export function draw(frame,{state,variant}){
  const [rock,,light]=models[variant]??=[0,1,2,3,4].map(i=>sample(frame,i))
  const parts=frame.parts??=[]
  seams.forEach((_,i)=>outcrop(parts,rock,i,state.stages[variant*4+i]))
  ores.forEach((_,i)=>{
    if(unlocked(state,i))parts.push(modelAt(light,(i-1)*.7,2.14,-5.1))
  })
}

const jobs=['Kevin braces the rock','Helen lights the seam','Filippe rinses the ore','Harry Pawter finds a hollow spot']
const names=['Kevin','Helen','Filippe','Harry Pawter']
const heights=[1,.94,.38,.38]
const poses=[1.25,1.8,1.35,.92]

function crew(frame,ctx,impact,water){
  const {leader,variant,target}=ctx
  const [x,z]=seams[target]
  const [,,lamp,pickaxe,bucket]=models[variant]
  const {actors,instances,scene,parts}=frame
  // Trade places with the striker, leaving the centre clear for the pickaxe arc.
  const sides=[-1.18,1.18,1.98,-1.98]
  sides[0]=sides[leader]
  sides[leader]=leader===3?-1.1:-1.18
  for(let id=0;id<4;id++){
    const lead=id===leader, adult=id<2
    const bear=lead&&id===3
    const dx=sides[id], a=x+dx, b=z+(bear?-.23:lead?-.32:adult?-.62:.33)
    const yaw=bear?.35:-Math.sign(dx)*.78
    actors.set([a,b,yaw,0],4*id)
    const shadow=(scene[26]+id)*16
    instances[shadow+12]=a
    instances[shadow+14]=b
    const height=heights[id]
    const reach=poses[id]+(lead?(.62-poses[id])*impact:0)
    for(let j=0;j<6;j++){
      const arm=j===2||j===3
      // Helen and Harry already have a raised right arm in the standing mesh.
      const bent=id===1&&j===3
      const grip=bear&&j===3
      const px=bent?.17:0,py=arm?height:0
      joint(instances,(scene[34]+id*6+j)*16,px,py,0,
        a+px*Math.cos(yaw),py,b-px*Math.sin(yaw),
        grip?1.28:bent?.95:arm?-reach:0,bent?-.38:0,j===1?yaw*.55:yaw)
    }
    const toward=-Math.sign(dx)
    if(id===1)parts.push(modelAt(lamp,a+toward*(lead?.13:.49),lead?.83:1,b+.43,.84))
    if(id===2){
      const rinse=a+toward*(lead?.12:.37)
      parts.push(modelAt(bucket,rinse,0,b+.53),modelAt(water,rinse,.36,b+.53,.85))
    }
    if(lead)parts.push(modelAt(pickaxe,x-.77,adult?.94:.43,z-.18,1.05,-.38,-.55-impact*(adult?1.13:.57)))
  }
}

export function open(ctx){
  const {root,state,variant,leader,target:seam}=ctx
  const lift=ctx.action==='lift',i=4*variant+seam
  const water=lift?null:ctx.model('garden',1)
  root.style.cssText='position:absolute;bottom:max(12px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(94vw,470px);box-sizing:border-box;background:#fff5dc;color:#513324;padding:10px;border:2px solid #865233;border-radius:18px;text-align:center;font:600 15px/1.35 system-ui'
  const line=document.createElement('div')
  line.setAttribute('aria-live','polite')
  root.append(line)
  if(!lift){
    const team=document.createElement('div')
    team.style.cssText='font-size:13px;font-weight:500'
    team.textContent=jobs.filter((_,id)=>id!==leader).join(' · ')
    root.append(team)
  }
  let pending=false,notice='',start=-Infinity,struck,shown,displayedStage
  const buttons=(lift?ores:[ores[variant]]).map((ore,to)=>{
    const button=document.createElement('button')
    button.style.cssText='min-height:44px;margin:6px 2px 0;padding:5px 10px'
    button.onclick=async()=>{
      if(pending||button.disabled)return
      pending=true
      const stage=displayedStage
      struck=undefined
      start=ctx.elapsed()
      notice=lift?'Calling the lift…':jobs[leader]+'…'
      refresh()
      const ok=await ctx.send(ctx.action,lift?{to}:{seam,stage})
      if(ok){
        struck=stage
        ctx.cue?.(lift?'gear_ratchet':'pickaxe',.6,stage===1?1.2:1)
        // The pickaxe landing is the hit; the lift is a slow rumble.
        impact(lift?.35:.9)
      }
      pending=false
      notice=!ok?'The mine changed. Check again.':lift?'':stage===0?'Vein revealed!':'+1 '+ore
      refresh()
    }
    root.append(button)
    return button
  })
  function refresh(){
    const key=[...state.totals,state.stages[i],pending,notice].join('/')
    if(shown===key)return
    shown=key
    if(lift){
      const next=ores.findIndex((_,j)=>!unlocked(state,j))
      const hint=next<0?'All lanterns lit':(2-state.totals[next-1])+' more '+ores[next-1]+' for '+ores[next]
      line.textContent=ores.map((name,j)=>name+' '+state.totals[j]).join(' · ')+' — '+(notice||hint)
      buttons.forEach((button,j)=>{
        button.disabled=pending||j===variant||!unlocked(state,j)
        button.textContent=(j===variant?'Here · ':unlocked(state,j)?(j>variant?'↓ ':'↑ '):'')+ores[j]
      })
    }else{
      const stage=state.stages[i]
      displayedStage=stage
      if(stage===2&&notice==='Vein revealed!')notice=''
      const status=['Whole rock','Open vein','Empty socket'][stage]
      line.textContent=ores[variant]+' · '+status+' · '+(notice||(stage===2?'Try another seam':jobs[leader]))
      buttons[0].disabled=pending||stage===2
      buttons[0].textContent=stage===2?'Collected':names[leader]+(stage?' · Break ore':' · Strike')
    }
  }
  refresh()
  return {
    frame:refresh,
    key(e){
      if(lift||e.repeat||!['KeyF','Enter','Space'].includes(e.code)||e.target.closest('button'))return false
      buttons[0].click()
      return true
    },
    view(frame,w,h){
      const [x,z]=lift?[0,-5.5]:seams[seam]
      frameActivity(frame.camera,w,h,[x,lift?1.35:.82,z],lift?[5,3.7]:[5,2.55],
        {tilt:lift?.34:.49,top:!lift&&h<=400?24:60,bottom:root.offsetHeight+30})
      if(lift)return
      const t=ctx.elapsed()-start
      const contact=225,fall=640
      const impact=ctx.reducedMotion||t>=2*contact?0:Math.sin(Math.PI*t/(2*contact))
      if(!ctx.reducedMotion && struck!==undefined && state.stages[i]===struck+1 && t<contact+fall){
        const rock=models[variant][0],obstacle='rock'+seam
        if(t<contact){
          frame.parts=frame.parts.filter(p=>p.obstacle!==obstacle)
          outcrop(frame.parts,rock,seam,struck)
        }else{
          const u=(t-contact)/fall
          for(let n=0;n<6;n++){
            const angle=n*2.4,r=.18+u*(.55+.06*n)
            const y=.38*(1-u)+(1.6+n*.28)*u*(1-u)
            frame.parts.push({...modelAt(rock,x+r*Math.cos(angle),y,z+r*Math.sin(angle),
              (.12+.025*(n%3))*(1-u),angle,angle+4*u),obstacle})
          }
          if(struck===1)frame.parts.push({...modelAt(rock,x,.48+u,z,.4*(1-u**4),u*4),obstacle})
        }
      }
      frame.focusMask=15
      frame.miningSeam=seam
      crew(frame,ctx,impact,water)
    }
  }
}
