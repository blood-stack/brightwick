import {campDetail,hearth} from './camp-detail.js'
import {modelAt} from './scene.js'
import {tentView} from './camp-sleep.js'
import {daylight} from './daylight.js'
import {act,start,recipes} from './camping.js'
import {pack,cook} from './camp-kitchen.js'
import {remember,memories,journal} from './camp-journal.js'
import {conversation,sitTogether,eatTogether} from './camp-family.js'

const stops=[
  ['berry',-6,5,'Pick berries',8,'Harry saved the biggest berry for Filippe.'],
  ['mushroom',-8,1,'Pick mushrooms',9,'Filippe found them under the snow!'],
  ['nut',6,5,'Gather pine nuts',10,'Kevin shook the pine nuts into his mitten.'],
  ['greens',8,1,'Pick greens',11,'Helen tucked some greens into the picnic basket.'],
  ['wood-west',-7,-2,'Gather wood',7],['wood-east',7,-2,'Gather wood',7],
  ['tracks',0,4,'Follow tracks',21],['ice',0,0,'Look at the ice'],['pine',0,-6,'Look up'],
  ['hollow',-7,-6,'Pitch in Hollow',12],['ridge',7,-6,'Pitch on Ridge',12]
]
const wood=t=>t.gathered.some(id=>id.startsWith('wood-'))
export const campX=t=>t.site==='ridge'?7:-7
const site=id=>id==='hollow'||id==='ridge'
function atCamp(t){
  if(t.dish) return ['sit','Sit together']
  if(t.lit) return ['cook','Cook supper']
  if(t.split) return ['light','Light the fire']
  if(wood(t)) return ['split','Chop firewood']
  return ['hint','Find firewood']
}

export function nearbyCamp(t,x,z){
  if(t.site && Math.hypot(x-campX(t)-2.5,z+8.4)<=2.45)
    return {id:'tent',verb:'Enter tent',action:'enter'}
  for(const [id,a,b,verb,model,note] of stops){
    if(Math.hypot(a-x,b-z)>2) continue
    if(site(id)){
      if(!t.site) return {id,verb,action:'pitch'}
      if(t.site!==id) continue
      const [action,label]=atCamp(t)
      return {id,verb:label,action}
    }
    if(memories.some(m=>m.id===id)) return {id,verb,action:'look'}
    if(!t.gathered.includes(id)) return {id,verb,action:'gather',note}
  }
}

export function campQuests(t){
  const ids=!wood(t)?['wood-west','wood-east']:t.site?[t.site]:['hollow','ridge']
  if(t.gathered.includes('wood-east') && !t.site) ids.reverse()
  return ids.map(id=>{
    const [,x,z,verb]=stops.find(s=>s[0]===id)
    const label=site(id)?(t.site?atCamp(t)[1]:verb):(x<0?'West firewood':'East firewood')
    return {id:id+label,x,z,room:4,feature:id,label,tip:site(id)?'Gather the family at the clearing':'Collect fallen branches beside the trail'}
  }).concat(
    {id:'lake',feature:'lake',room:4,x:10,z:0,label:'Star Lake',tip:'Follow the blue arrows to the lake gate'},
    {id:'mine',feature:'mine',room:4,x:2,z:-8.6,label:'Lantern Mine',tip:'Follow the gold arrows between the ponds'}
  )
}

export function expedition({data,cue,save,moveTo,open,close,root,photo}){
  const {camping:state,campJournal:book}=data
  const message=document.querySelector('#trail-note')
  const reduced=matchMedia('(prefers-reduced-motion:reduce)')
  let models, covers, timer, splitAt=-Infinity
  function note(text){
    clearTimeout(timer)
    message.textContent=text
    message.hidden=false
    timer=setTimeout(()=>message.hidden=true,4200)
  }
  function found(id){
    remember(book,id)
    const memory=memories.find(m=>m.id===id)
    note(memory.author+' · '+memory.note)
  }
  function use({action,id,note:line}){
    if(action==='enter') return moveTo(5)
    if(action==='sit'||action==='cook') return open('camping',action)
    if(action==='hint') return note('Filippe · There’s a fallen log just south of camp.')
    if(action==='look') found(id)
    else if(!act(state,action,id)) return
    else if(action==='pitch') found('tent')
    else if(action==='split'){
      splitAt=performance.now()
      note('Kevin splits the log. Filippe stacks the sticks.')
    } else if(action==='light') note('Helen lights the kindling. Harry counts four bowls.')
    else note(line??'Kevin and Harry brought enough wood for tonight.')
    cue?.({pitch:'zipper',split:'wood_light',light:'steam_hiss',look:'page_turn',gather:'pop_in'}[action],.75)
    save()
  }
  function panel(mode){
    const t=state.trip
    if(mode==='sleep'){
      const start=performance.now(), dawn=daylight(data.daySeconds).night>=.5
      root.innerHTML='<div class="deep-sleep"><div role="status"></div><progress max="15000" value="0" aria-label="Family sleep"></progress></div>'
      const meter=root.querySelector('progress'), words=root.querySelector('[role=status]')
      let last
      return {frame(now){
        const ms=Math.max(0,now-start)
        meter.value=ms
        const line=ms<3100?'Four sleepy heads…':ms<12000?(dawn?'Sleeping until sunrise':'Sleeping until moonrise'):(dawn?'Good morning, campers!':'The stars are out!')
        if(last!==line) words.textContent=last=line
        if(ms>=15000 && act(state,'sleep',dawn?'day':'night')){
          data.daySeconds=dawn?290:151
          moveTo(4)
          if(dawn) found('sunrise')
          else note('Filippe · Look, Harry! Our tent is full of starlight.')
          save()
        }
      },view(frame){
        tentView(frame,covers,null,meter.value,reduced.matches)
      }}
    }
    if(mode==='journal') journal(root,book,t,t && atCamp(t))
    else if(!t) pack(root,protein=>{
      if(start(state,protein)) moveTo(4)
    })
    else if(mode==='cook') cook(root,t,id=>{
      if(!act(state,'serve',id)) return
      cue?.('bubbles')
      remember(book,'supper')
      save()
      close()
      open('camping','sit')
    })
    else {
      conversation(root,()=>{if(remember(book,'stars')) save()})
      const actions=document.createElement('div')
      actions.className='camp-actions'
      actions.innerHTML='<button id="enter-tent">Enter tent</button><button id="camp-photo">Photo</button>'
      root.append(actions)
      actions.querySelector('#enter-tent').onclick=()=>moveTo(5)
      actions.querySelector('#camp-photo').onclick=()=>{
        const held=performance.now()
        photo((frame,w,h)=>view(frame,w,h,held),8)
      }
    }
    const since=performance.now()
    function view(frame,w,h,at=performance.now()){
      sitTogether(frame,w,h,campX(t),-6,at-since,reduced.matches)
      frame.parts=[]
      if(t.dish){
        const plate=[14,16,17,18,19][recipes.findIndex(r=>r.id===t.dish)]
        eatTogether(frame,campX(t),-6,at-since,reduced.matches,models[plate])
      }
      frame.photoCenter=[campX(t),.94,-6.8]
    }
    return mode==='sit'||mode==='cook'?{view}: {}
  }
  function draw(frame,now){
    const t=state.trip
    const add=(i,...args)=>(frame.parts??=[]).push(modelAt(models[i],...args))
    const clock=reduced.matches || frame.photo?0:now/1000
    if(!frame.staged && !frame.photoCenter){
      for(let id=0;id<4;id++){
        const i=id*4,yaw=frame.actors[i+2],d=[.24,.23,.32,.21][id]
        add(id,frame.actors[i]-Math.sin(yaw)*d,[.86,.81,.25,.31][id],frame.actors[i+1]-Math.cos(yaw)*d,id<2?1:.63,yaw)
      }
    }
    for(const [id,x,z,,model] of stops){
      if(model===undefined || t.gathered.includes(id) || (site(id)&&t.site)) continue
      add(model,x+(x<0?-1:1)*.75,.032,z,1,.2)
    }
    if(!t.site) return
    const x=campX(t)
    frame.parts??=[]
    frame.parts.push({...modelAt(models[4],x+2.5,.02,-8.4,1,-.45),obstacle:'tent'})
    add(20,x,.02,-8.05)
    add(13,x,.02,-7.24)
    frame.parts.push(...hearth(models[5],models[26],models.detail,x))
    if(t.lit){
      frame.campFire=x
      add(6,x,.2,-6,1+.045*Math.sin(clock*7),.12*Math.sin(clock*4))
      for(let i=0;i<5;i++){
        const t=(clock*.52+i*.2)%1
        add(6,x+Math.sin(4*t+i)*.24,.65+t*.88,-6+.14*Math.cos(i),.06*(1-t))
      }
    } else if(wood(t)){
      add(7,x-.95,.03,-6)
      const swing=reduced.matches?1:Math.min(1,(now-splitAt)/550)
      add(15,x-1.38,.15,-6,1,0,t.split?-.22-1.02*swing:.41)
    }
  }
  return {panel,use,draw,inside(frame,buttons){
    tentView(frame,covers,buttons)
  },tent(model){
    message.hidden=true
    covers??=Array.from({length:4},(_,i)=>model('camp',22+i))
  },enter(model){
    models=Array.from({length:22},(_,i)=>model('camp',i))
    models[26]=model('camp',26)
    const current=models
    if(typeof Image!=='undefined') campDetail().then(detail=>current.detail=detail)
      .catch(error=>console.warn('Using original campfire',error))
    if(!state.trip.site) note('Filippe · Blue arrows lead right to Star Lake. Both trails have firewood!')
  },leave(shared=false){
    clearTimeout(timer)
    message.hidden=true
    models=covers=undefined
    if(!shared)act(state,'leave')
  }}
}
