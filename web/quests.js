import {returnDoor} from './estate.js'
import {book} from './achievements.js'
import {recipeKey} from './cooking.js'
import {cast} from './characters.js'
import {FISH} from './fishing.js'

const outside={
  greenhouse:[-13.7,9.95], cooking:[0,-5], decorating:[0,-5], boutique:[6,25.4],
  fishing:[3,3], paving:[0,4], characters:[0,3]
}
const inside=[{}, {greenhouse:[0,1]}, {cooking:[-3,-2],decorating:[0,1]}, {boutique:[0,1]}]

export function recommend(data,room=0) {
  const door=returnDoor(room)
  if(door){
    const [,x,z,,label]=door
    const back={id:'back',feature:'travel',room,x,z,label,tip:'Return to the '+label.toLowerCase()}
    if(room===13)return [{id:'read',feature:'library',room,x:0,z:0,label:'Read together',tip:'Meet on the star rug'},back]
    return [back]
  }
  const {bag,greenhouse:{pots,picked},decorating:{pieces},cooking:{best={}}}=data
  const open=new Set(book(data).flatMap(page=>page.goals.filter(g=>g.count<g.target).map(g=>g.id)))
  const list=[]
  function add(feature,id,label,tip,point=(room?inside[room]:outside)[feature]) {
    if(!point || list.some(q=>q.feature===feature)) return
    const [x,z]=point
    list.push({id,label,tip,feature,room,x,z})
  }

  const ripe=pots.filter(p=>p?.stage==='ready')
  const ready=ripe.find(p=>p.seed!=='turnip' && !picked.includes(p.seed))??ripe[0]
  const dry=pots.some(p=>p?.stage==='dry')
  const empty=pots.includes(null)
  const seed=open.has('bouquet') ? ['Frostbell','Rose','Aurora'].find(name=>!picked.includes(name.toLowerCase())) : null
  const vase=open.has('flowers') && bag.flower
  const needFlower=open.has('flowers') && !bag.flower
  const fill=open.has('nursery') && !seed && !needFlower
  if(dry) add('greenhouse','water','Water a seed','Water a dry pot')
  if(ready && !fill)
    add('greenhouse','harvest',ready.seed==='turnip'?'Pick a turnip':'Pick a bloom','Harvest a ripe pot')

  const hasVase=pieces.some(p=>p.kind==='vase')
  if(pieces.length===24 && !(vase && hasVase) && (open.has('collection') || vase))
    add('decorating','space','Make room','Remove a spare piece of furniture')
  if(vase) add('decorating','flowers','Arrange blooms',
    hasVase?'Select a vase to arrange blooms':'Place a vase in the house')
  const ingredient=['fish','vegetable','flower'].find(id=>bag[id] && !best[id] && !best[recipeKey([id,'snowberry'])])
  if(ingredient && (open.has('supper') || open.has('menu') || open.has('chef'))) {
    const item={fish:'fish',vegetable:'turnip',flower:'frost petal'}[ingredient]
    add('cooking','cook-'+ingredient,'Cook with '+item,'Add '+item+' at the stove')
  }

  if(empty && (seed || needFlower || fill)) {
    const name=seed??'Frostbell'
    if(fill) add('greenhouse','nursery','Fill all six pots','Plant the empty pots before picking')
    else if(!pots.some(p=>p?.seed===name.toLowerCase()))
      add('greenhouse','plant-'+name.toLowerCase(),'Plant '+name,'Choose '+name+' for an empty pot')
  }
  if(open.has('bite')) add('fishing','bite','Catch a fish','Cast at the pond')
  if(open.has('nest')) add('decorating','nest','Furnish the house','Place a chair in the house')
  if(open.has('supper')) add('cooking','supper','Make supper','Cook the free snowberry at the stove')
  if(open.has('stone')) add('paving','stone','Start a path','Lay a stone on the snow')

  if(open.has('collection')) {
    const kind=['chair','table','lamp','vase'].find(k=>!pieces.some(p=>p.kind===k))
    add('decorating','place-'+kind,'Add a '+kind,'Place a '+kind+' in the house')
  }
  if(open.has('menu')) {
    const food=['snowberry','pine','honey'].find(id=>!best[id])
    add('cooking','menu','Try a new dish','Cook only '+(food==='pine'?'pine nut':food))
  }
  if(open.has('chef')) add('cooking','chef','Perfect a stir','Stir when the ladle reaches gold')
  if(open.has('tailor')) {
    const friend=cast.find(c=>!data.boutique.wear[c.id])
    if(data.boutique.wear[data.actor]) add('characters','switch-'+friend.slug,'Walk as '+friend.name,'Choose '+friend.name+' for a fitting')
    else add('boutique','tailor','Try a new coat','Wear a new look at Snowdrop Tailors')
  }
  if(open.has('angler')) {
    const i=data.fishing.records.findIndex(r=>!r)
    const fish=FISH[i], bait=fish.rarity==='Common'?'bread':'Gold lure'
    add('fishing','angler','Find '+fish.name,'Use '+bait+' at the '+(fish.spot?'reed bed':'lantern dock'),
      room?null:fish.spot?[9,3]:outside.fishing)
  }
  if(open.has('shoal')) add('fishing','shoal','Land five fish','Cast at the pond')
  if(open.has('mosaic')) add('paving','mosaic','Mix path patterns',data.paving.tiles.length===160?'Repaint a stone with a new pattern':'Lay a new pattern on the snow')
  if(open.has('trail')) add('paving','trail','Join eight stones',
    data.paving.tiles.length===160?'Erase a spare stone':'Place stones side by side')
  if(open.has('friends')) {
    const friend=cast.find(c=>!data.characters.walks[c.id])
    add('characters','walk-'+friend.slug,'Walk as '+friend.name,'Choose '+friend.name+' as your walker')
  }
  if(!room && data.playground && (open.has('snowball') || open.has('rally') || open.has('twins'))) {
    const [left,right]=data.playground.scores
    const x=left && !right?9.5:-9.5
    add('snowplay','catch-snow',!left && !right?'Play catch':!left || !right?'Meet the other snowman':'Catch three in a row',
      'Tap when the button turns gold',[x,0])
  }
  if(room) list.push({id:'exit',label:'Go outside',tip:'Leave through the front door',feature:'exit',room,x:0,z:3.4})
  return list.slice(0,5)
}
