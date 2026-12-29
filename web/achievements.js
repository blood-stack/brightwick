import {frameActivity} from './scene.js'
import {edge} from './landmarks.js'

// IDs persist across wording changes. Each set of three lights one tree tier.
const pages=[
  ['greenhouse','Greenhouse',[
    ['petal','Pick a flower',1,'First bloom'],['bouquet','Pick all three flowers',3,'Aurora bouquet'],['nursery','Ripen six pots together',6,'Full greenhouse']
  ]],
  ['cooking','Kitchen',[
    ['supper','Serve a meal',1,'Supper time'],['menu','Make three recipes',3,'Three-course menu'],['chef','Earn a three-star stir',3,'Golden spoon']
  ]],
  ['fishing','Pond',[
    ['bite','Land a fish',1,'First catch'],['shoal','Catch five fish',5,'Five on the line'],['angler','Find all six species',6,'Pond explorer']
  ]],
  ['decorating','Home',[
    ['nest','Place furniture',1,'Moving in'],['collection','Use all four pieces',4,'Room to spare'],['flowers','Fill a vase with flowers',1,'Fresh flowers']
  ]],
  ['paving','Paths',[
    ['stone','Lay a stone',1,'First stone'],['trail','Join eight stones',8,'Trail maker'],['mosaic','Use all four patterns',4,'Mosaic artist']
  ]],
  ['village','Village',[
    ['friends','Choose every walker',4,'Family outing'],['tailor','Dress the whole family',4,'Winter parade'],['winter','Star all five activities',5,'Around Brightwick']
  ]],
  ['playground','Snow catch',[
    ['snowball','Catch a snowball',1,'Mittens up'],['rally','Catch three in a row',3,'Snow pro'],['twins','Play with both snowmen',2,'Snow twins']
  ]]
]
const ids=pages.flatMap(([, ,goals])=>goals.map(([id])=>id))

export const total=ids.length

export function restore(raw) {
  const saved=new Set(Array.isArray(raw?.earned)?raw.earned.slice(0,64):[])
  return {earned:ids.filter(id=>saved.has(id))}
}

export function mask({achievements}) {
  return achievements.earned.reduce((bits,id)=>bits | 1<<ids.indexOf(id),0)
}

function longestPath(tiles) {
  const stride=2*edge
  const key=(x,z)=>x*stride+z
  const remaining=new Set(tiles.map(({x,z})=>key(x,z)))
  let best=0
  for (const start of remaining) {
    const group=[start]
    remaining.delete(start)
    for(const tile of group) for(const step of [1,-1,stride,-stride]) {
      if(remaining.delete(tile+step)) group.push(tile+step)
    }
    best=Math.max(best,group.length)
  }
  return best
}

export function book(data) {
  const {greenhouse,cooking,fishing,decorating:{pieces},paving:{tiles},characters,boutique}=data
  const earned=new Set(data.achievements.earned)
  const scores=Object.values(cooking.best??{})
  const tosses=data.playground?.scores??[0,0]
  const progress=[
    [greenhouse.picked.length,greenhouse.picked.length,greenhouse.pots.filter(p=>p?.stage==='ready').length],
    [cooking.meals,scores.length,Math.max(0,...scores)],
    [fishing.total,fishing.total,fishing.records.filter(Boolean).length],
    [pieces.length,new Set(pieces.map(p=>p.kind)).size,Number(pieces.some(p=>p.bouquet))],
    [tiles.length,longestPath(tiles),new Set(tiles.map(t=>t.turn??0)).size],
    [characters.walks.filter(Boolean).length,boutique.wear.filter(Boolean).length,0],
    [Math.max(...tosses),Math.max(...tosses),tosses.filter(Boolean).length]
  ]
  const result=pages.map(([id,title,goals],i)=>({
    id,title,goals:goals.map(([key,label,target,name],j)=>({
      id:key,label,name,target,count:earned.has(key)?target:Math.min(target,progress[i][j])
    }))
  }))
  const games=result.slice(0,5)
  const all=result.find(page=>page.id==='village').goals[2]
  if(!earned.has(all.id)) all.count=games.filter(page=>page.goals.some(g=>g.count===g.target)).length
  return result
}

export function update(data) {
  const earned=data.achievements.earned
  const gained=[]
  for(const page of book(data)) for(const goal of page.goals) {
    if(goal.count===goal.target && !earned.includes(goal.id)) {
      earned.push(goal.id)
      gained.push(goal)
    }
  }
  return gained
}

const icons={
  playground:'M9 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M6 14 2 10m16 4 4-4M12 13v.1M12 17v.1',
  village:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  greenhouse:'M12 22V9M12 14C4 14 3 9 3 5c6 0 9 3 9 9ZM12 10c0-6 4-8 9-8 0 5-2 8-9 8ZM12 20c5 0 8-3 8-6-5 0-7 1-8 6Z',
  cooking:'M4 10h16v3c0 4-3 7-8 7s-8-3-8-7zM2 11h20M8 6c-2-2 2-2 0-4M12 6c-2-2 2-2 0-4M16 6c-2-2 2-2 0-4',
  fishing:'M6 12Q14 1 22 12 14 23 6 12ZM7 12 2 7v10zM16 11h.5',
  decorating:'M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7',
  paving:'M3 4h10v6H3zM16 4h5v6h-5zM3 14h5v6H3zM11 14h10v6H11z'
}

export function open({root,journal}) {
  const list=journal()
  list.unshift(...list.splice(list.findIndex(page=>page.id==='village'),1))
  const tabs=document.createElement('div')
  tabs.className='star-tabs'
  tabs.setAttribute('role','group')
  tabs.setAttribute('aria-label','Achievement groups')
  const detail=document.createElement('div')
  detail.className='star-page'
  detail.setAttribute('aria-live','polite')
  const buttons=list.map(({id,title},i)=>{
    const b=document.createElement('button')
    b.type='button'
    b.dataset.page=id
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'
    b.title=title
    b.setAttribute('aria-label',title)
    b.onclick=()=>show(i)
    tabs.append(b)
    return b
  })
  let selected=0
  function show(index) {
    selected=index
    for(const [i,b] of buttons.entries()) b.setAttribute('aria-pressed',String(i===index))
    const {title,goals}=list[index]
    const heading=document.createElement('h3')
    heading.textContent=title
    detail.replaceChildren(heading)
    for(const {id,label,count,target} of goals) {
      const done=count===target
      const row=document.createElement('div')
      row.className='star-goal'
      row.dataset.goal=id
      row.dataset.earned=String(done)
      const star=document.createElement('i')
      star.textContent=done?'★':'☆'
      star.setAttribute('aria-hidden','true')
      const status=document.createElement('strong')
      status.textContent=done?'✓':count+' / '+target
      if(done) status.setAttribute('aria-label','Earned')
      row.append(star,label,status)
      detail.append(row)
    }
  }
  root.append(tabs,detail)
  show(0)
  return {
    lineup:true,
    key({code}) {
      if(code==='ArrowLeft'||code==='ArrowRight') show((selected+buttons.length+(code==='ArrowRight'?1:-1))%buttons.length)
      else if(/^Digit[1-9]$/.test(code) && Number(code.at(-1))<=buttons.length) show(Number(code.at(-1))-1)
      else return false
      buttons[selected].focus()
      return true
    },
    view({room,camera},width,height) {
      if(room) return
      const edge=width>height ? {right:Math.min(width*.57,391)} : {bottom:324}
      frameActivity(camera,width,height,[0,2.08,10],[4.1,7.05],{...edge,tilt:.21,yaw:Math.PI})
      // Put the near plane in the plaza, five meters in front of the tree.
      camera[14]-=1-5/32
    }
  }
}
