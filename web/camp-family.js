import {sit} from './bench.js'
import {frameActivity,modelAt} from './scene.js'

const seats=[-1.65,1.65,-.6,.6]

export function sitTogether(frame,w,h,x,z,ms,reduced){
  frame.staged=true
  frame.instances=frame.instances.slice()
  frame.actors=frame.actors.slice()
  const {scene,actors,instances,camera}=frame
  seats.forEach((offset,id)=>{
    const a=x+offset, b=z-(id<2?1.05:1.4)
    sit(frame,id,a,b-.25,ms,reduced)
    actors.set([a,b,0,0],4*id)
    const shadow=(scene[26]+scene[27]-4+id)*16
    instances[shadow+12]=a
    instances[shadow+14]=b
  })
  frameActivity(camera,w,h,[x,1.39,z-.8],[5.7,3.75],{tilt:.36,top:24,bottom:h<=400?108:174})
}

// Roll the bind-pose limb into the plate grip, then pitch around its shoulder.
function bend(m,k,x,y,z,px,py,pitch,roll=0){
  const c=Math.cos(pitch), s=Math.sin(pitch), a=Math.cos(roll), b=Math.sin(roll)
  m.set([a,b*c,b*s,0, -b,a*c,a*s,0, 0,-s,c,0,
    x+px-a*px+b*py,y+py-c*(b*px+a*py),z-s*(b*px+a*py),1],k)
}

export function eatTogether(frame,x,z,elapsed,reduced,plate){
  const {scene,instances:m,parts}=frame
  seats.forEach((offset,id)=>{
    const t=reduced?0:elapsed-id*480
    const lift=t>0 && t<6400 ? Math.sin(Math.PI*t/3200)**4 : 0
    const adult=id<2, a=x+offset, b=z-(adult?1.05:1.4)
    const start=scene[34]*16+96*id
    const base=m[start+13], depth=m[start+14]
    const shoulder=id===0?.19:id===1?.17:.18
    const arm=id===0?1:id===1?.94:.38
    const neck=id===0?1.11:id===1?1.06:.44
    const chew=.055*Math.sin(t*.016)*lift
    bend(m,start+16,a,base,depth,0,neck,.1+.25*lift+chew)
    for(const side of [-1,1]){
      const raised=side>0 && id%2
      const roll=raised ? (adult?1.21:.63) : -side*(adult?.27:.82)
      const pitch=raised ? (adult?1.79-1.21*lift:2.06-.69*lift) : -1-.72*lift
      bend(m,start+(side>0?48:32),a,base,depth,side*shoulder,arm,pitch,roll)
    }
    const height=adult?.966+.33*lift:(id===2?.91:.81)+.145*lift
    parts.push(modelAt(plate,a,height,b+(adult?.43:.29),adult?.95:.67))
  })
}

const lights=[
  ['Kevin','I found the first tent peg!',10,70],
  ['Filippe','My flipper reaches the roof!',37,20],
  ['Helen','I’ll tie a ribbon on the ridge.',63,20],
  ['Harry','My peg goes by the door!',90,70]
]

const tale=[
  'Kevin · A little star fell asleep in my mitten.',
  'Helen · I made her a bed in a flower.',
  'Filippe · I rocked her with my flippers.',
  'Harry · Can she snuggle with us till morning?'
]

export function conversation(root,onStars){
  root.innerHTML=`<div class="camp-sky">
    <div class="camp-lines" role="group" aria-label="Light the four stars in any order">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="10,70 37,20 63,20 90,70 10,70"/>
      </svg>
      ${lights.map(([name,,x,y],i)=>`<button data-star="${i}" aria-label="${name}’s star" aria-pressed="false" style="left:${x}%;top:${y}%">☆</button>`).join('')}
    </div>
    <div class="camp-tale" hidden><button data-next>Next</button></div>
    <div class="camp-words">
      <div aria-live="polite">Harry · Light our four stars. What do you see?</div>
      <button data-tale>Story</button>
    </div>
  </div>`
  const caption=root.querySelector('[aria-live]')
  const sky=root.querySelector('.camp-lines'), story=root.querySelector('.camp-tale')
  const toggle=root.querySelector('[data-tale]'), next=root.querySelector('[data-next]')
  let page=0, starLine
  function read(){
    caption.textContent=tale[page]
    next.textContent=page===tale.length-1?'Again':'Next'
  }
  toggle.onclick=()=>{
    sky.hidden=!sky.hidden
    story.hidden=!sky.hidden
    toggle.textContent=sky.hidden?'Stars':'Story'
    if(sky.hidden){
      starLine=caption.textContent
      read()
    } else caption.textContent=starLine
  }
  next.onclick=()=>{
    page=(page+1)%tale.length
    read()
  }
  const lit=new Set()
  root.querySelectorAll('[data-star]').forEach((button,i)=>{
    button.onclick=()=>{
      if(lit.has(i)) return
      lit.add(i)
      button.textContent='★'
      button.setAttribute('aria-pressed','true')
      const [name,line]=lights[i]
      caption.textContent=name+' · '+line
      if(lit.size===lights.length){
        caption.textContent+=' A tent in the sky!'
        onStars()
      }
    }
  })
}
