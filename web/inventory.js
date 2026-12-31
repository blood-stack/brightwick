import {shells} from './beach.js'
import {recipes} from './camping.js'

// Each layer uses the same sixteen-pixel canvas.
const leaves=['#5fa446','M8 14H5v-2H3V9h3v1h2V7h1v4h2V9h3v3h-2v2H9v1H8Z']
const ore='M2 13V8h2V5h3V3h5v2h2v5h1v3h-3v1H5v-1Z'
const facet=['#fff3cb','M4 9V6h3V4h4v2H8v3Z']
const art={
  Flower:[leaves,['#ff647c','M6 2h4v2h3v4h-3v2H6V8H3V4h3Z'],['#ffe869','M6 4h4v4H6Z']],
  Vegetable:[['#66a63f','M9 7V2h2v2h2V2h2v3h-2v2Z'],['#ff932d','M2 14v-4h2V7h2V5h4v2h2v3H9v2H6v2Z'],['#ffe57d','M5 9V7h3v2Z']],
  Fish:[['#3fb7bd','M1 9V7h2V5h3V3h4v2H9v1h2v1h1V5h3v7h-3v-2h-2v2H5v-1H3V9Z'],['#d7f9dd','M4 9h6v2H4Z'],['#392330','M4 7h1v1H4Z']],
  Meal:[['#ffaf32','M2 9V6h2V5h8v1h2v3Z'],['#fff5d4','M1 8h14v2h-2v2h-2v2H5v-2H3v-2H1Z'],['#398794','M3 10h10v2H3Z'],['#7cbd44','M6 6V3h3v3Z']],
  Copper:[['#de743b',ore],facet],
  Silver:[['#9daec6',ore],facet],
  Crystal:[['#9264d3','M4 10V5h2V3h2V1h2v2h2v8h-2v2H8v2H6v-5Z'],['#bff6fe','M6 9V5h2V3h2v2H9v4Z']],
  Tofu:[['#dc9552','M2 6h12v6H9v2H2Z'],['#fff0b6','M2 6h2V4h3V3h7v4h-3v2H2Z']],
  Sausage:[['#c95735','M2 10h4V8h3V5h1V2h4v6h-2v3h-2v2H6v1H2Z'],['#ffba73','M6 10h3v2H6Z']],
  Berry:[leaves,['#dd3854','M2 7h2V5h4V3h5v2h1v5h-2v2H9v2H4v-2H2Z'],['#ffbec3','M4 8h2v2H4Z']],
  Mushroom:[['#fff0b9','M6 7h4v4h1v3H5v-3h1Z'],['#e85b3a','M2 9V6h2V4h2V2h5v2h2v2h1v3Z'],['#ffeecb','M5 5h2v2H5ZM9 3h2v2H9Z']],
  Nut:[['#ce8339','M4 6h8v6h-2v2H6v-2H4Z'],['#80532b','M3 7V4h4V2h2v2h4v3Z']],
  Greens:[['#92c944','M5 9V4h2V2h4v2h1v5Z'],leaves],
  Wood:[['#9a542e','M2 9h2V7h2V5h2V3h5v2h2v5h-2v2h-2v2H2Z'],['#ffcb7d','M2 8h6v6H2Z'],['#b46533','M4 10h2v2H4Z']]
}

const colors=['#f66869','#9272da','#28b6ac','#f18b33','#e5589e']
shells.forEach((name,i)=>{
  art[name]=[[colors[i],'M2 9V5h2V3h2V2h4v1h2v2h2v4h-2v2h-2v3H6v-3H4V9Z'],
    ['#fff4cf','M4 5h2v4H4ZM7 3h2v7H7ZM10 5h2v4h-2Z']]
})

export function open({root,village,close}) {
  const {bag,mine,camping:{trip}}=village
  const [Copper,Silver,Crystal]=mine.totals
  const counts={Flower:bag.flower,Vegetable:bag.vegetable,Fish:bag.fish,Meal:bag.meal,Copper,Silver,Crystal}
  shells.forEach((name,i)=>{counts[name]=village.beach?.shells[i]??0})
  if(trip){
    const spent=recipes.find(r=>r.id===trip.dish)?.ingredients??[]
    if(trip.dish!=='skewers') counts[trip.protein==='tofu'?'Tofu':'Sausage']=1
    for(const name of ['Berry','Mushroom','Nut','Greens']){
      const id=name.toLowerCase()
      if(trip.gathered.includes(id)&&!spent.includes(id)) counts[name]=1
    }
    counts.Wood=trip.gathered.filter(id=>id.startsWith('wood-')).length-Number(!!trip.lit)
  }
  for(const [name,n] of Object.entries(village.debug??{})) counts[name]=(counts[name]??0)+n
  const slots=[]
  for(const [name,n] of Object.entries(counts)){
    if(!Number.isSafeInteger(n)||n<=0) continue
    const layers=(art[name]??[["#c88d42",ore],facet]).map(([fill,d])=>`<path fill="${fill}" d="${d}"/>`).join('')
    slots.push(`<li><svg aria-hidden="true" viewBox="0 0 16 16">${layers}</svg><small>${name}</small><b class="${n>999999?"long":""}">${n}</b></li>`)
  }
  while(slots.length<18 || slots.length%6) slots.push('<li class="empty" aria-hidden="true"></li>')
  root.innerHTML=`<div class="bag-limit">∞ Unlimited space</div><ul class="bag-grid" aria-label="Family supplies">${slots.join('')}</ul>`
  return {key({code,repeat}){if(code==='KeyI'&&!repeat){close();return true}}}
}
