import {lakeQuests,target as lakeTarget} from './star-lake.js'
import {campQuests} from './camp-trail.js'
import {storyCompass,storyQuests} from './story-compass.js'
import {parents} from './estate.js'
import {recommend} from './quests.js'
import {frameActivity,modelAt} from './scene.js'
import {groundPoint} from './village-state.js'

const doors={greenhouse:'enter-greenhouse',boutique:'enter-boutique',cooking:'enter-house',decorating:'enter-house'}
const controls={paving:'edit',decorating:'edit',characters:'switch',party:'story',exit:'leave'}
const entrance={greenhouse:'Follow the southwest path to the glasshouse',boutique:'Take the south lane past the tree and turn right at the end',cooking:'Walk north through the estate gates',decorating:'Walk north through the estate gates'}
const clamp=n=>Math.max(0,Math.min(1,n))

// Interpolate the focus, heading and scale separately. Blending two matrices
// flattens the scene halfway through a turn when the player faces south.
function showPlace(m,w,h,q,t) {
  const lake=q.room===4 && q.feature==='lake'
  const gate=lake || (q.room===4 && q.feature==='mine')
  const y=gate ? 1.65 : q.room ? .82 : q.feature==='fishing' ? .45 : 1.13
  const [x,z]=groundPoint(m,0,0,y)
  const yaw=Math.atan2(-m[8],m[0])
  const tilt=Math.atan2(-m[6],Math.hypot(m[2],m[10]))
  const from=Math.hypot(m[0],m[8])*w/2
  const to=gate?Math.min(w/6.8,h/6.2):Math.min(w/(q.room?5:6.8),h/(q.room?4.4:5.5))
  const px=from+(to-from)*t
  const targetX=lake?11:q.x
  const targetZ=gate&&!lake?-9.8:q.z-(!q.room&&q.feature!=='fishing' ? .8 : 0)
  const turn=(lake?-Math.PI/2:0)-yaw
  frameActivity(m,w,h,[x+(targetX-x)*t,y,z+(targetZ-z)*t],[w/px,h/px],
    {yaw:yaw+Math.atan2(Math.sin(turn),Math.cos(turn))*t,tilt:tilt+(.73-tilt)*t})
}

export function guide(data,pause) {
  const box=document.querySelector('#guide'),quest=box.querySelector('#quest')
  const compass=storyCompass(quest,data), next=box.querySelector('#another')
  const tip=box.querySelector('#quest-tip'), label=quest.querySelector('strong')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let list=[],current,star,start,showStar=false,arrival=false,until=0,chosen,preferred
  function select(q) {
    box.dataset.cue=''
    box.dataset.feature=q?.feature??''
    current=q
    box.hidden=!q
    arrival=false
    box.classList.remove('arrived')
    if(!q) return
    label.textContent=q.label
    quest.title='Show me (N) · '+q.tip
  }
  function stop() {
    start=undefined
    next.hidden=tip.hidden=true
    quest.removeAttribute('aria-pressed')
  }
  function show() {
    if(!current) return
    box.dataset.cue=''
    pause()
    start=performance.now()
    showStar=true
    tip.textContent=(!current.room && entrance[current.feature]) || current.tip
    tip.hidden=false
    next.hidden=list.length<2
    quest.setAttribute('aria-pressed','true')
  }
  quest.onclick=()=>start==null?show():stop()
  next.onclick=()=>{
    select(list[(list.indexOf(current)+1)%list.length])
    chosen=current.id
    show()
  }
  return {
    get active(){return start!=null},
    stop,
    follow(feature,room) {
      preferred=['paving','greenhouse','fishing','cooking'].indexOf(feature)
      this.refresh(room,true)
      show()
    },
    refresh(room,reset=false) {
      if(room===4) list=campQuests(data.camping.trip)
      else if(room===8) list=lakeQuests
      else if(parents[room]) list=recommend(data,room)
      else list=room>=5?[]:storyQuests(data,room,recommend(data,room),preferred)
      const carry=chosen && room && current?.room===0 && doors[current.feature]
      if(carry) chosen=list.find(q=>q.feature===current.feature)?.id
      else if(reset || !list.some(q=>q.id===chosen)) chosen=undefined
      const q=list.find(q=>q.id===chosen)??list[0]
      if(reset || current?.id!==q?.id || current?.room!==q?.room || current?.tip!==q?.tip) {
        stop()
        showStar=false
        select(q)
      } else current=q
    },
    stage(input,game) {
      if(start!=null) input[7]=8
      if(showStar && !star) star=game.model('guide',0)
    },
    view(frame,action,x,z) {
      if(!current) return
      const now=performance.now(), q=current, m=frame.camera
      const target=q.room?q.feature:doors[q.feature]??q.feature
      const control=controls[target]
      const match=action===target && (target!=='travel' || !parents[q.room] || Math.hypot(q.x-x,q.z-z)<=.82) &&
        (q.bank==null || lakeTarget(x,z)===q.bank)
      const near=match || Boolean(control && target!=='exit' && Math.hypot(q.x-x,q.z-z)<1.2)
      const cue=start!=null?'':match?'action':control??''
      if(box.dataset.cue!==cue) box.dataset.cue=cue
      if(near!==arrival) {
        arrival=near
        box.classList.toggle('arrived',near)
        if(near && start==null) {
          showStar=false
          tip.textContent=!q.room && doors[q.feature]?'Go through the door':q.tip
          tip.hidden=false
          until=now+3000
        } else if(start==null) tip.hidden=true
      }
      if(start!=null) {
        const elapsed=now-start
        const f=clamp(Math.min(elapsed,2500-elapsed)/480)
        if(!reduced.matches && f>0) showPlace(m,innerWidth,innerHeight,q,f*f*(3-2*f))
        if(elapsed>=2500) stop()
      } else if(now>=until && !tip.hidden) tip.hidden=true
      // Aim around the tree and the shop before pointing at its door.
      let marker=q
      if(!q.room && !near && q.feature==='boutique'){
        if(z<7)marker={...q,x:2.59,z:7.58}
        else if(z<24.85 && x<4.6)marker={...q,x:2.59,z:25.63}
      }else if(!q.room && !near && q.feature==='greenhouse'){
        if(z<8.7 && x> -8.6)marker={...q,x:-9.1,z:7.53}
        else if(z<9.4 && x> -11.5)marker={...q,x:-10.97,z:9.95}
      }
      compass(marker,m,x,z,near)
      if(near && start==null) showStar=false
      if(!showStar || !star) return
      const bob=reduced.matches?0:Math.sin(now*.0035)*.085
      const y=q.room ? .88 : q.feature==='fishing' ? .72 : 1.26
      frame.parts??=[]
      frame.parts.push(modelAt(star,q.x,y+bob,q.z,1,Math.atan2(-m[8],m[0])))
    }
  }
}
