import {FISH} from './fishing.js'
import {catalog as lake} from './star-lake.js'
import {SEEDS} from './greenhouse.js'
import {INGREDIENTS,dishName} from './cooking.js'
import {act,recipes} from './camping.js'
import {looks} from './boutique.js'
import {items} from './market.js'
import {kindNames} from './decorating.js'
import {PALETTE} from './paving.js'
import {unlocked} from './lantern-mine.js'
import {menuTime} from './daylight.js'

const ores=['Copper','Silver','Crystal']
const stacks=new Map()
function add(names,key){
  for(const name of names) stacks.set(name,key)
}
add(['Flower','Fish','Meal','Vegetable',...ores,'Tofu','Sausage','Berry','Mushroom','Nut','Greens','Wood'])
add(['Flower','Frost petal',...Object.values(SEEDS).map(s=>s.name)],'flower')
add(['Vegetable','Turnip'],'vegetable')
add(['Fish','Pond fish',...[...FISH,...lake].map(f=>f.name)],'fish')
add(['Meal',...recipes.map(r=>r.name)],'meal')
for(const [i,a] of INGREDIENTS.entries()){
  const ids=[a.id]
  add([dishName(ids)],'meal')
  for(let j=i+1;j<INGREDIENTS.length;j++){
    const pair=[a.id,INGREDIENTS[j].id]
    add([dishName(pair)],'meal')
    for(const c of INGREDIENTS.slice(j+1)) add([dishName([...pair,c.id])],'meal')
  }
}
add(['Snowberry','Pine nut','Honey',...looks.flat(),...Object.values(kindNames),
  ...items.map(i=>i.name),...PALETTE.map(p=>p.name)])
export const catalog=[...stacks.keys()]

export function restore(raw){
  const counts=Object.fromEntries(catalog.filter(name=>!stacks.get(name)&&
    Number.isSafeInteger(raw?.[name])&&raw[name]>0).map(name=>[name,raw[name]]))
  const retired=['Pine ranger','Lantern coat','Berry cape','Aurora dress',
    'Harbor watch','Starlight parade','Honey scout','Cocoa baker']
  for(const [index,old] of retired.entries()){
    if(!Number.isSafeInteger(raw?.[old]) || raw[old]<=0) continue
    const name=looks[Math.floor(index/2)][1+index%2]
    counts[name]=Math.min(Number.MAX_SAFE_INTEGER,(counts[name]??0)+raw[old])
  }
  return counts
}

export function supplyCamp({camping,debug}){
  const t=camping.trip
  if(!debug||!t||t.dish)return
  for(const name of ['Berry','Mushroom','Nut','Greens','Wood']){
    if(!debug[name])continue
    if(name==='Wood' && t.gathered.some(id=>id.startsWith('wood-')))continue
    if(act(camping,'gather',name==='Wood'?'wood-west':name.toLowerCase()))debug[name]--
  }
}

export function spawn(village,name,n){
  if(!stacks.has(name)||!Number.isSafeInteger(n)||n<1)return false
  const key=stacks.get(name), floor=ores.indexOf(name)
  const mined=floor>=0 && unlocked(village.mine,floor)
  const target=key?village.bag:mined?village.mine.totals:village.debug
  const field=key??(mined?floor:name)
  const next=(target[field]??0)+n
  if(!Number.isSafeInteger(next+(mined?village.debug[name]??0:0)))return false
  target[field]=next
  supplyCamp(village)
  return true
}

export function open({root,village,tools,travel,save,position}){
  const areas=['Village','Greenhouse','Entrance hall','Tailors','Forest','Tent','Backyard','Bedroom','Star Lake','Lantern Mine',
    'Dining room','Drawing room','Upper landing','Reading room','Observatory']
  root.className='dev-tools'
  root.innerHTML=`
    <label>Time <select id="dev-time"></select></label>
    <label>Pause clock <input type="checkbox" id="dev-pause"></label>
    <label>Lighting <select id="dev-light"><option value="">Automatic</option>
      <option value="0">Daylight</option><option value="95">Sunset</option><option value="175">Night</option></select></label>
    <label>Area <select id="dev-area"></select></label>
    <details><summary>Spawn items · ${catalog.length}</summary>
      <label>Quantity <input id="dev-count" type="number" min="1" step="1" value="1" required></label>
      <input type="search" placeholder="Find an item" aria-label="Find an item">
      <output role="status">Adds to this solo save</output>
      <div class="dev-list"></div>
    </details>`
  const find=s=>root.querySelector(s)
  const time=find('#dev-time'),pause=find('#dev-pause'),light=find('#dev-light'),area=find('#dev-area')
  for(let i=0;i<96;i++){
    const seconds=((i+60)%96)*300/96
    time.add(new Option(menuTime(seconds),seconds))
  }
  time.selectedIndex=Math.floor((36+village.daySeconds*96/300)%96)
  time.onchange=()=>{village.daySeconds=Number(time.value);tools.clock=true}
  pause.checked=tools.paused
  pause.onchange=()=>{tools.paused=pause.checked}
  light.value=tools.light??''
  light.onchange=()=>{tools.light=light.value===''?undefined:Number(light.value)}
  areas.forEach((name,i)=>area.add(new Option(name,i)))
  area.value=position.room
  area.onchange=()=>travel(Number(area.value))
  const search=find('input[type=search]'),count=find('#dev-count'),list=find('.dev-list')
  for(const name of catalog){
    const button=document.createElement('button')
    button.textContent=name
    button.onclick=()=>{
      if(!count.reportValidity())return
      const n=count.valueAsNumber
      if(!spawn(village,name,n)){find('output').textContent='Quantity too large';return}
      save()
      const key=stacks.get(name)
      find('output').textContent=`+${n} ${name}`+(key?' → '+key+' × '+village.bag[key]:'')
    }
    list.append(button)
  }
  search.oninput=()=>{
    for(const button of list.children)button.hidden=!button.textContent.toLowerCase().includes(search.value.trim().toLowerCase())
  }
  return {}
}
