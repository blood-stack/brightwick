import {sit} from './bench.js'
import {frameActivity} from './scene.js'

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
  frameActivity(camera,w,h,[x,.94,z-.8],[5.7,2.85],{tilt:.36,top:24,bottom:h<=400?108:174})
}

const lights=[
  ['Kevin','I found the first tent peg!',10,70],
  ['Filippe','My flipper reaches the roof!',37,20],
  ['Helen','I’ll tie a ribbon on the ridge.',63,20],
  ['Harry','My peg goes by the door!',90,70]
]

export function conversation(root,onStars){
  root.innerHTML=`<div class="camp-sky">
    <div class="camp-lines" role="group" aria-label="Light the four stars in any order">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline points="10,70 37,20 63,20 90,70 10,70"/>
      </svg>
      ${lights.map(([name,,x,y],i)=>`<button data-star="${i}" aria-label="${name}’s star" aria-pressed="false" style="left:${x}%;top:${y}%">☆</button>`).join('')}
    </div>
    <div aria-live="polite">Harry · Light our four stars. What do you see?</div>
  </div>`
  const caption=root.querySelector('[aria-live]')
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
