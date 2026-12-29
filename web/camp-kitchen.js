import {available,recipes} from './camping.js'

const proteins={sausage:'Vegan sausages',tofu:'Smoked tofu'}
const forage={berry:'berries',mushroom:'mushrooms',nut:'pine nuts',greens:'greens'}

// Art uses fixed paths only. The adjacent native button text supplies its name.
const art=body=>`<svg aria-hidden="true" viewBox="0 0 80 52" stroke="#592f20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
const packed={
  sausage:art(`
    <path fill="#e37b43" d="M9 19Q5 11 14 8Q43 0 65 12C77 19 68 32 59 27Q40 18 20 25Q12 27 9 19Z"/>
    <path fill="#c65834" d="M10 26Q16 20 23 25Q43 35 62 21C72 15 81 29 70 36Q43 55 14 40Q4 35 10 26Z"/>
    <path fill="none" stroke="#ffce82" stroke-width="3" d="M17 14Q27 10 35 11M16 31Q23 36 31 36M57 31L66 26"/>
    <path fill="none" d="M41 9L37 16M52 11L47 18M32 29L36 37M44 30L48 37"/>`),
  tofu:art(`
    <path fill="#d1843f" d="M7 16L38 5L65 14V33L35 45L7 35Z"/>
    <path fill="#ffedaf" d="M7 16L35 25L65 14L38 5Z"/>
    <path fill="#f6bf68" d="M35 25L65 14V33L35 45Z"/>
    <path fill="#fff2bf" d="M44 29L60 22L75 27V42L59 49L44 44Z"/>
    <path fill="#e9a352" d="M44 29L59 34L75 27L60 22Z"/>
    <path fill="none" d="M59 34V49M18 14L38 20M28 11L48 17M15 25L15 26M25 32L25 33"/>`)
}

function cookingArt(recipe,protein,step) {
  const sweet=recipe==='oats' || recipe==='pockets'
  const food=sweet
    ? '<ellipse cx="34" cy="27" rx="24" ry="11" fill="#ffd886"/><path fill="#da3454" d="M22 22a5 5 0 1 0 1 0M34 18a5 5 0 1 0 1 0M41 26a5 5 0 1 0 1 0"/>'
    : '<g transform="translate(6 10) scale(.66)">'+packed[protein]+'</g>'
  const garnish=step>0?'<path fill="#a5cc64" d="M50 28Q36 23 41 15Q53 17 50 28Q56 13 63 20Q60 29 50 28Z"/>':''
  const steam=step>1?'<path stroke="#ffebc6" fill="none" stroke-width="3" d="M21 13Q25 10 21 5M34 11Q38 7 34 2M47 13Q51 9 47 5"/>':''
  const finish=step===3?'<path fill="#ffe15e" d="M65 3L68 10L76 13L68 16L65 23L62 16L54 13L62 10Z"/>':''
  return art(`<path fill="#db9850" d="M48 30L72 17Q79 16 77 24L52 37Z"/>
    <path fill="#729ca0" d="M4 29Q34 12 64 29L59 41Q34 55 9 41Z"/>
    <ellipse cx="34" cy="29" rx="30" ry="11" fill="#333842"/>
    ${food}${garnish}${steam}${finish}`)
}

function panel(root,title) {
  const box=root.ownerDocument.createElement('div')
  box.className='camp-kitchen'
  const heading=root.ownerDocument.createElement('h3')
  heading.textContent=title
  box.append(heading)
  root.replaceChildren(box)
  return box
}

function button(box,label,action) {
  const b=box.ownerDocument.createElement('button')
  b.type='button'
  b.textContent=label
  b.onclick=action
  box.append(b)
  return b
}

export function pack(root,onStart) {
  const box=panel(root,'Pack supper for four')
  const supplies=root.ownerDocument.createElement('p')
  supplies.textContent='Kevin packs potatoes · Helen rolls dough · Filippe bags oats · Harry counts four bowls'
  box.append(supplies)
  for(const [id,name] of Object.entries(proteins)) {
    const b=button(box,'Pack '+name,()=>onStart(id))
    b.dataset.protein=id
    b.insertAdjacentHTML('afterbegin',packed[id])
  }
}

const steps={
  skewers:['Thread skewers','Brush with oil','Turn over coals'],
  skillet:['Slice mushrooms','Sizzle in oil','Fold in greens'],
  hash:['Dice potatoes','Crisp the edges','Toss in greens'],
  oats:['Pour in oats','Stir in berries','Scatter pine nuts'],
  pockets:['Roll out dough','Spoon in berries','Seal and toast']
}

export function cook(root,trip,onServe) {
  const box=panel(root,proteins[trip.protein]+' · Choose supper')
  for(const recipe of recipes) {
    const missing=recipe.ingredients.filter(id=>!trip.gathered.includes(id))
    const label=recipe.name+(missing.length?' · Find '+missing.map(id=>forage[id]).join(' + '):'')
    const b=button(box,label,()=>prepare(recipe))
    b.dataset.recipe=recipe.id
    b.disabled=!available(trip,recipe)
  }

  function prepare(recipe) {
    const pan=panel(root,recipe.name+' for four')
    const jobs=[...steps[recipe.id],'Serve four bowls']
    const cooks=['Kevin','Helen','Filippe','Harry']
    let i=0
    const next=button(pan,'',()=>{
      if(++i<jobs.length) show()
      else if(i===jobs.length) {
        next.disabled=true
        onServe(recipe.id)
      }
    })
    next.dataset.cook=recipe.id
    next.setAttribute('aria-live','polite')
    function show() {
      next.textContent=(i+1)+'/4 · '+cooks[i]+' · '+jobs[i]
      next.insertAdjacentHTML('afterbegin',cookingArt(recipe.id,trip.protein,i))
    }
    show()
    button(pan,'Change dish',()=>{
      cook(root,trip,onServe)
      root.querySelector('[data-recipe="'+recipe.id+'"]').focus()
    })
    next.focus()
  }
}
