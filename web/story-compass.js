import {recommendFavor,favor} from './snow-ball.js'

const stops={
  paving:[0,4,'Open Menu, then Paths'],
  decorating:[0,1,'Open Menu, then Decorate'],
  greenhouse:[-7,-4,'Grow and pick a Frostbell'],
  fishing:[3,3,'Cast at the pond'],
  cooking:[0,-5,'Cook the free snowberry'],
  party:[0,7.4,'Start the Snow Ball']
}

export function storyQuests(data,room,list,preferred) {
  if(!data.story) return list
  let request=recommendFavor(data,preferred??data.actor)
  // Favor the activity the player just walked into, unless following a friend.
  if(preferred==null || request?.actorId!==preferred) {
    if(room===1 && favor(data,1)) request=favor(data,1)
    else if(room===2 && request?.actorId!==0 && favor(data,3)) request=favor(data,3)
    else if(room===3 && list[0]?.feature==='boutique') return list
  }
  if(!request) {
    if(data.story.seen.includes('party')) return list
    request={feature:'party',label:'Snow Ball'}
  }
  if(room===2 && request.actorId===0) request=favor(data,0,'decorating')
  const {feature,label}=request
  let [x,z,tip]=stops[feature]
  if(room) {
    if(room===1 && feature==='greenhouse') [x,z]=[0,1]
    else if(room===2 && feature==='cooking') [x,z]=[-3,-2]
    else if(feature!=='decorating') {
      const exit=list.find(q=>q.feature==='exit')
      return exit?[exit,...list.filter(q=>q!==exit)]:list
    }
  }
  if(feature==='greenhouse' && data.greenhouse) {
    const step=list.find(q=>q.feature==='greenhouse')
    const growing=data.greenhouse.pots.some(p=>p?.stage==='grow' && p.seed!=='turnip')
    if(step && (!growing || ['water','harvest'].includes(step.id))) return [step,...list.filter(q=>q!==step)]
    if(growing) {
      const target={id:'sprout',label:'Watch it grow',tip:'Pick a bloom when the petals open',feature,room,x,z}
      return [target,...list.filter(q=>q.feature!==feature)]
    }
  }
  const target={id:'snow-'+feature,feature,label,room,x,z,tip}
  return [target,...list.filter(q=>q.feature!==feature)]
}

const bearings=['Up','Up right','Right','Down right','Down','Down left','Left','Up left']

export function storyCompass(quest,data) {
  const svg=quest.querySelector('svg')
  svg.setAttribute('viewBox','0 0 40 40')
  svg.innerHTML=`
    <circle cx="20" cy="20" r="18.5" fill="#123f39" stroke="#ffd67b" stroke-width="2"/>
    <path d="M4 16A16.5 16.5 0 0 1 36 16" stroke="#ebfff7" fill="none"/>
    <path d="M20 4v3M20 33v3M4 20h3M33 20h3" stroke="#fff3c9" stroke-width="2"/>
    <g class="pips" fill="#154942" stroke="#fff3c9" stroke-width="1">
      <circle cx="9" cy="9" r="2"/><circle cx="31" cy="9" r="2"/>
      <circle cx="31" cy="31" r="2"/><circle cx="9" cy="31" r="2"/>
    </g>
    <g class="needle"><path fill="#ffd160" stroke="#fff5cb" stroke-width="1.4" d="M20 7 28 29 20 25 12 29Z"/>
      <path fill="#ef8534" stroke="none" d="M20 10 26.6 27.4 20 24Z"/></g>
    <path class="heart" d="M20 29C18 27 9 21 10.5 16A5.3 5.3 0 0 1 20 15A5.3 5.3 0 0 1 29.5 16C31 21 22 27 20 29Z"
      fill="#ff9477" stroke="#fff7cc"/>`
  const needle=svg.querySelector('.needle')
  let lastLabel
  return (q,m,x,z,near,width=innerWidth,height=innerHeight)=>{
    const dx=q.x-x,dz=q.z-z
    const u=(m[0]*dx+m[8]*dz)*width,v=(m[1]*dx+m[9]*dz)*height
    const angle=Math.round(Math.atan2(u,v)*180/Math.PI)
    const rotation=angle+'deg'
    if(needle.style.rotate!==rotation) needle.style.rotate=rotation
    const done=String(data.story?.done.length??0)
    if(svg.dataset.done!==done) svg.dataset.done=done
    const direction=near?'Arrived':bearings[(Math.round(angle/45)+8)%8]
    const label=q.label+' · '+direction+(data.story?' · '+done+' of 4 favors':'')+' · Show me'
    if(label!==lastLabel) {
      quest.setAttribute('aria-label',label)
      lastLabel=label
    }
  }
}
