import {cast,address} from './characters.js'

const friends=cast.map(c=>c.slug)
const requests={
  paving:['Lay a stone','Make Way!','let’s lay a stone so Snowball can find the tree.'],
  decorating:['Place furniture','Make Way!','let’s put a chair by the door for Snowball.'],
  greenhouse:['Pick a flower','A Flower in Winter','pick a flower for Snowball. Harry says he likes white.'],
  fishing:['Catch a fish','The No-Feet Dance','catch a fish! I need a dance teacher with no feet.'],
  cooking:['Cook a meal','One More for Supper','can we make supper? Snowball’s tummy is rumbling.']
}

export function restore(raw) {
  const valid=(list,allowed)=>Array.isArray(list)
    ? [...new Set(list.slice(0,32).filter(id=>allowed.includes(id)))] : []
  const done=valid(raw?.done,friends)
  const unlocked=['intro',...done]
  if(done.length===friends.length) unlocked.push('party')
  const story={done,seen:valid(raw?.seen,unlocked)}
  const photo=raw?.photo
  if(unlocked.includes('party') && typeof photo==='string' && photo.length<=64000 &&
     /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(photo)) story.photo=photo
  return story
}

export function update(data) {
  const {bag,greenhouse,fishing,cooking,paving,decorating,achievements:{earned}}=data
  const evidence=[
    paving.tiles.length || decorating.pieces.length || data.market?.pieces.length || earned.includes('stone') || earned.includes('nest'),
    greenhouse.picked.length || bag.flower || earned.includes('petal'),
    fishing.total || fishing.records.some(Boolean) || bag.fish || earned.includes('bite'),
    cooking.meals || Object.keys(cooking.best??{}).length || bag.meal || earned.includes('supper')
  ]
  const story=restore(data.story)
  friends.forEach((id,i)=>{
    if(evidence[i] && !story.done.includes(id)) story.done.push(id)
  })
  return data.story=story
}

export function ready(data) {
  return data.story.done.length===friends.length
}

export function favor(data,actorId,location) {
  if(!Number.isInteger(actorId) || !cast[actorId] || data.story.done.includes(friends[actorId])) return null
  const feature=[location==='decorating'?'decorating':'paving','greenhouse','fishing','cooking'][actorId]
  const [label,title,line]=requests[feature]
  const self=['I’ve got a plan!','I know!','I’m four!','I know!'][actorId]
  const text=actorId===data.actor ? self+' '+line[0].toUpperCase()+line.slice(1)
    : address(actorId,data.actor)+', '+line
  return {feature,label,title,text}
}

export function recommendFavor(data,preferredActorId) {
  for(const actorId of [preferredActorId,...cast.map(c=>c.id)]) {
    const request=favor(data,actorId)
    if(request) return {actorId,...request}
  }
  return null
}

export function scene(data,id) {
  const {done}=data.story
  const narration=(text,...pages)=>({id,speaker:-1,feature:'characters',text,pages})
  if(id==='intro') return narration('Harry Pawter, 3, invites Snowball to the Snow Ball. Mom makes him guest of honor!',
    'His big brother Filippe, 4, frowns. “Harry. He doesn’t have feet.”',
    'Harry: “He can roll.”',
    'Dad: “Well, we’d better make him a path.”')
  if(id==='party' && ready(data)) return narration(data.boutique.wear.some(Boolean)
    ? 'All dressed up for the dance, Filippe wiggles. Snowball stays still.'
    : 'Filippe does his fish dance. Snowball doesn’t move.',
    'Harry whispers. Snowball spins! Dad wiggles. Mom laughs. Harry falls over giggling.',
    'Mom: “What did you tell him?”',
    'Harry: “I told him he was family.”',
    'Filippe: “Can we invite the fish next year?”')
  if(!done.includes(id)) return null
  const reply=(feature,text)=>({id,speaker:friends.indexOf(id),feature,title:requests[feature]?.[1]??'Make Way!',text})
  if(id==='kevin') {
    if(data.market?.pieces.length || (!data.paving.tiles.length && !data.decorating.pieces.length &&
        !data.achievements.earned.includes('stone') && !data.achievements.earned.includes('nest')))
      return reply('market','Harry asked for one decoration. I had plans for a whole parade.')
    if(data.decorating.pieces.length || (!data.paving.tiles.length && data.achievements.earned.includes('nest')))
      return reply('decorating','Harry gave Snowball my seat. Now Harry’s on my knees. I’m the chair!')
    return reply('paving','Snowball followed me home. Twice. Harry wants a round front door now.')
  }
  if(id==='helen') return reply('greenhouse',data.decorating.pieces.some(p=>p.bouquet)
    ? 'Harry says the vase needs a scarf. We can’t have chilly flowers, can we?'
    : 'Harry helped me put the flower on top. Now we’ll know if Snowball’s upside down!')
  if(id==='filippe') return reply('fishing','Dad asked what the fish taught me. Wiggle! Now Dad’s doing it too.')
  return reply('cooking','I got five spoons! Mom says Snowball can sit by me. Far away from the stove.')
}

export function next(data,feature) {
  const {done,seen}=data.story
  const unread=['intro',...done,'party'].filter(id=>!seen.includes(id))
  const match=feature && unread.find(id=>scene(data,id)?.feature===feature)
  return scene(data,match||unread[0])
}

export function mark(data,id) {
  const {seen}=data.story
  if(seen.includes(id) || !scene(data,id)) return false
  seen.push(id)
  return true
}
