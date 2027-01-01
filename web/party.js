import {cast} from './characters.js'
import {dance} from './emotes.js'
import {frameActivity,modelAt} from './scene.js'
import {favor,mark,next,ready,recommendFavor,scene} from './snow-ball.js'

// Stage 10 supplies an independent row of poses, shadows and one snowball.
// Leave the walking simulation and the ball's real size and trail untouched.
export function stage(frame,w,h,bottom,elapsed,reduced,line,props) {
  const {room,camera,instances,scene}=frame
  const yaw=room?0:Math.PI, center=room?2.28:7.22
  frameActivity(camera,w,h,[0,.96,center],[5.65,3.13],{yaw,tilt:room?.31:.56,top:20,bottom})
  const t=reduced?0:elapsed, party=line.id==='party'
  const moves=[0,1,2,3]
  for(let id=0;id<4;id++) {
    if(party || id===line.speaker) {
      const ms=party ? t+340+id*570 : 380+Math.min(t,1640)
      dance({...frame,player:id},party?moves[id]:5,ms)
    }
  }
  const at=scene[22]*16, shadow=(scene[26]+scene[27]-1)*16
  const roll=Math.sin((line.waiting?0:t)*.0034)*(party?.35:.13)
  const hop=Math.abs(Math.sin((line.waiting?0:t)*.0042))*(party?.41:.10)
  const a=-roll/.4, c=Math.cos(a)*1.25, s=Math.sin(a)*1.25
  instances[at]=instances[at+5]=c
  instances[at+1]=s
  instances[at+4]=-s
  instances[at+12]=instances[shadow+12]=roll
  instances[at+13]=.4+hop
  if(!props) return
  const parts=frame.parts=[]
  if(party) {
    for(let i=0;i<5;i++) {
      const u=t*.003+i*2.31
      parts.push(modelAt(props.star,(i-2)*1.05,2.15+.18*Math.sin(u),center,.42,yaw+.34*Math.cos(u),Math.sin(u)*.36))
    }
  } else {
    const prop=props.gifts[line.speaker]??props.star
    parts.push(modelAt(prop,roll,.85+hop,instances[at+14],line.speaker===2?.83:.75,yaw+.25*Math.sin(t*.004)))
  }
}

export function open(ctx) {
  const {root,village:data,reducedMotion,model}=ctx
  const props={star:model('guide',0),gifts:[model('guide',0),model('garden',2),model('fish',0),model('kitchen',6)]}
  root.innerHTML=`
    <button id="story-photo" aria-label="Take a group photo (V)" title="Take a group photo (V)"><svg viewBox="0 0 28 28" aria-hidden="true"><path d="M3 8h5l2-4h8l2 4h5v15H3z"/><circle cx="14" cy="15" r="5"/></svg></button>
    <button id="story-invite" aria-label="Replay invitation">Invite</button>
    <div class="ball-note">
      <div class="ball-friends" role="group" aria-label="Family">${cast.map(c=>`<button data-friend="${c.id}">${c.name}${data.story.done.includes(c.slug)?' ✓':''}</button>`).join('')}</div>
      <div class="ball-caption">
        <div aria-live="polite"><strong></strong><div class="ball-line"></div></div>
        <button id="story-go"></button>
      </div>
    </div>`
  const note=root.querySelector('.ball-note'), heading=note.querySelector('strong')
  const buttons=Array.from(note.querySelectorAll('[data-friend]'))
  const go=root.querySelector('#story-go')
  const request=()=>recommendFavor(data,data.actor)
  const invite=id=>({...favor(data,id,ctx.position.room===2?'decorating':null),speaker:id})
  let current, last, elapsed=0, bottom=0
  root.querySelector('#story-invite').onclick=()=>show(scene(data,'intro'))
  function show(line,page=0) {
    current={...line,waiting:line.id==='party' && page===0}
    elapsed=0
    const friend=cast[line.speaker]
    if(mark(data,line.id)) ctx.save()
    heading.textContent=friend ? friend.name+' · '+line.title : 'The Snow Ball'
    note.querySelector('.ball-line').textContent=page ? line.pages[page-1] : line.text
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===line.speaker)))
    if(page<line.pages?.length){
      go.textContent='Next ›'
      go.onclick=()=>show(line,page+1)
    } else if(line.id==='party'){
      go.textContent='Back to play'
      go.onclick=ctx.close
    } else if(!line.id) {
      go.textContent=line.label
      go.onclick=()=>ctx.follow(line.feature)
    } else if(ready(data)){
      go.textContent='Dance together'
      go.onclick=()=>show(scene(data,'party'))
    } else {
      const who=request().actorId
      go.textContent='Help '+cast[who].name
      go.onclick=()=>show(invite(who))
    }
    bottom=innerHeight-note.getBoundingClientRect().top+8
  }
  const measure=new ResizeObserver(()=>{bottom=innerHeight-note.getBoundingClientRect().top+8})
  measure.observe(note)
  buttons.forEach((b,i)=>{b.onclick=()=>show(scene(data,cast[i].slug)??invite(i))})
  function portrait(){
    const pose=current, time=elapsed
    ctx.groupPhoto((frame,w,h)=>stage(frame,w,h,w>h?Math.min(h*.23,94):0,time,reducedMotion,pose,props),10,pose.id==='party')
  }
  root.querySelector('#story-photo').onclick=portrait
  if(data.story.photo){
    const album=document.createElement('button')
    album.id='story-album'
    album.textContent='Album'
    album.setAttribute('aria-expanded','false')
    const image=document.createElement('img')
    image.id='family-photo'
    image.alt='Family album · 1 · Our first Snow Ball'
    image.src=data.story.photo
    image.hidden=true
    album.onclick=()=>{
      image.hidden=!image.hidden
      album.setAttribute('aria-expanded',String(!image.hidden))
    }
    root.append(album,image)
  }
  show((ctx.finale && scene(data,'party')) || next(data) ||
    (ready(data)?scene(data,'party'):invite(request().actorId)))
  return {
    tableau:10,
    get dancing(){return current.id==='party'&&!current.waiting},
    frame(now){
      if(last!=null) elapsed+=Math.max(0,Math.min(now-last,100))
      last=now
    },
    view(frame,w,h){stage(frame,w,h,bottom,elapsed,reducedMotion,current,props)},
    key(e){
      if(e.code==='KeyV') portrait()
      else if(/^Digit[1-4]$/.test(e.code)) buttons[Number(e.code.at(-1))-1].click()
      else if(e.code==='Enter' || e.code==='KeyF') go.click()
      else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','KeyY'].includes(e.code)) ctx.close()
      else return false
      return true
    },
    dispose(){measure.disconnect()}
  }
}
