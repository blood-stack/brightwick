import {unlocked} from './lantern-mine.js'

export const rooms=['Village plaza','Greenhouse','Entrance hall','Snowdrop Tailors','Forest','Tent',
  'Backyard','Family bedroom','Star Lake','Lantern Mine','Dining room','Living room',
  'Upper landing','Reading room','Observatory','Town','Beach','Bathroom']
const aliases=['neighbourhood courtyard home','garden farm flowers','wisteria house kitchen cooking',
  'clothes outfits wardrobe shop','camp woods','sleeping bags camp','swimming pool','bedtime',
  'canoe pier fishing','ore crystals','feast','drawing drawingroom','stairs','library books','telescope',
  'square shops','ocean shells','bath tub']
export const destinations=rooms.flatMap((name,room)=>room===9
  ? ['Copper','Silver','Crystal'].map((ore,floor)=>({room,floor,name:name+' · '+ore}))
  : [{room,name,floor:0}])

const normalize=text=>text.toLowerCase().replace(/[^a-z0-9]/g,'')
function rank(word,q){
  if(word===q)return 0
  if(word.startsWith(q))return 1
  if(word.includes(q))return 2
  // One edit covers a misspelled word. Subsequence matching handles abbreviations.
  if(q.length>=3 && Math.abs(word.length-q.length)<=1){
    const [a,b]=word.length<q.length?[word,q]:[q,word]
    let i=0
    while(i<a.length && a[i]===b[i])i++
    if(a.slice(i+Number(a.length===b.length))===b.slice(i+1))return 3
  }
  let at=0
  for(const ch of word)if(ch===q[at])at++
  return at===q.length?4+word.length/100:Infinity
}
export function search(text){
  const q=normalize(text)
  if(!q)return destinations
  return destinations.map(d=>{
    const words=[d.name,...d.name.split(' '),...aliases[d.room].split(' ')]
    return {d,score:Math.min(...words.map(w=>rank(normalize(w),q)))}
  }).filter(r=>Number.isFinite(r.score)).sort((a,b)=>a.score-b.score).map(r=>r.d)
}

export function open({root,position,travel,village}){
  root.className='teleport'
  root.innerHTML='<input type="search" aria-label="Find a destination" placeholder="Find a destination" autocomplete="off"><div role="status"></div><div class="destinations"></div>'
  const [input,status,list]=root.children
  function refresh(){
    const results=search(input.value)
    status.textContent=results.length ? results.length+(results.length===1?' destination':' destinations') : 'No matches. Try another name.'
    list.replaceChildren()
    for(const {name,room,floor} of results){
      const button=document.createElement('button')
      const here=room===position.room && floor===(position.variant??0)
      const locked=room===9 && !unlocked(village.mine,floor)
      button.type='button'
      button.dataset.room=room
      button.textContent=name
      const hint=document.createElement('small')
      hint.textContent=here?'Here':locked?'Locked':'›'
      button.append(hint)
      button.disabled=here||locked
      button.onclick=()=>travel(room,floor)
      list.append(button)
    }
    list.scrollTop=0
  }
  input.oninput=refresh
  refresh()
  input.focus()
  return {key(e){
    const buttons=[...list.querySelectorAll('button:enabled')]
    if(e.code==='Enter' && e.target===input){buttons[0]?.click();return true}
    if(!['ArrowDown','ArrowUp'].includes(e.code))return false
    const next=buttons.indexOf(e.target)+(e.code==='ArrowDown'?1:-1)
    const target=buttons[next]??input
    target.focus()
    return true
  }}
}
