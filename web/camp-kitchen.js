import {available,recipes} from './camping.js'

const proteins={sausage:'Vegan sausages',tofu:'Smoked tofu'}
const forage={berry:'berries',mushroom:'mushrooms',nut:'pine nuts',greens:'greens'}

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
    }
    show()
    button(pan,'Change dish',()=>{
      cook(root,trip,onServe)
      root.querySelector('[data-recipe="'+recipe.id+'"]').focus()
    })
    next.focus()
  }
}
