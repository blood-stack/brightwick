import {recommend} from './quests.js'
import {frameActivity,modelAt} from './scene.js'
import {groundPoint} from './village-state.js'

const doors={greenhouse:'enter-greenhouse',boutique:'enter-boutique',cooking:'enter-house',decorating:'enter-house'}
const entrance={greenhouse:'Walk to the glasshouse',boutique:'Head to the tailor’s',cooking:'Enter the middle cottage',decorating:'Enter the middle cottage'}
const clamp=n=>Math.max(0,Math.min(1,n))

// Interpolate the focus, heading and scale separately. Blending two matrices
// flattens the scene halfway through a turn when the player faces south.
function showPlace(m,w,h,q,t) {
  const y=q.room ? .82 : q.feature==='fishing' ? .45 : 1.13
  const [x,z]=groundPoint(m,0,0,y)
  const yaw=Math.atan2(-m[8],m[0])
  const tilt=Math.atan2(-m[6],Math.hypot(m[2],m[10]))
  const from=Math.hypot(m[0],m[8])*w/2
  const to=Math.min(w/(q.room?5:6.8),h/(q.room?4.4:5.5))
  const px=from+(to-from)*t
  const lift=q.room?0:q.feature==='fishing'?0:-.8
  frameActivity(m,w,h,[x+(q.x-x)*t,y,z+(q.z+lift-z)*t],[w/px,h/px],
    {yaw:yaw*(1-t),tilt:tilt+(.73-tilt)*t})
}

export function guide(data,pause) {
  const box=document.querySelector('#guide'),quest=box.querySelector('#quest')
  const arrow=quest.querySelector('svg'), next=box.querySelector('#another')
  const tip=box.querySelector('#quest-tip'), label=quest.querySelector('strong')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let list=[],current,star,start,showStar=false,arrival=false,until=0,chosen
  function select(q) {
    current=q
    box.hidden=!q
    arrival=false
    box.classList.remove('arrived')
    if(!q) return
    label.textContent=q.label
    quest.title='Show me (N) · '+q.tip
    quest.setAttribute('aria-label',q.label+' · Show me')
  }
  function stop() {
    start=undefined
    next.hidden=tip.hidden=true
    quest.removeAttribute('aria-pressed')
  }
  function show() {
    if(!current) return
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
    refresh(room,reset=false) {
      list=recommend(data,room)
      if(reset || !list.some(q=>q.id===chosen)) chosen=undefined
      const q=list.find(q=>q.id===chosen)??list[0]
      if(reset || current?.id!==q?.id) {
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
      const near=action===(q.room?q.feature:doors[q.feature]??q.feature)
      if(near!==arrival) {
        arrival=near
        box.classList.toggle('arrived',near)
        if(near && start==null) {
          showStar=false
          tip.textContent=q.room || !doors[q.feature]?q.tip:'Go through the door'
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
      const dx=q.x-x,dz=q.z-z
      const u=(m[0]*dx+m[8]*dz)*innerWidth
      const v=(m[1]*dx+m[9]*dz)*innerHeight
      const heading=near?0:Math.round(Math.atan2(u,v)*180/Math.PI)
      const angle=heading+'deg'
      if(arrow.style.rotate!==angle) arrow.style.rotate=angle
      if(near && start==null) showStar=false
      if(!showStar || !star) return
      const bob=reduced.matches?0:Math.sin(now*.0035)*.085
      const y=q.room ? .88 : q.feature==='fishing' ? .72 : 1.26
      frame.parts=[modelAt(star,q.x,y+bob,q.z,1,Math.atan2(-m[8],m[0]))]
    }
  }
}
