import {cast} from './characters.js'

const friends=cast.map(c=>c.slug)
const requests={
  paving:['Lay a stone','Can you lay a stone? Our guest keeps rolling past the party.'],
  decorating:['Place furniture','Put out some furniture? I need a spot for our guest’s invisible coat.'],
  greenhouse:['Pick a flower','Pick a flower for our guest? I’ll find an ear to tuck it behind.'],
  fishing:['Catch a fish','Catch me a dance teacher? Fish do a lovely little wiggle.'],
  cooking:['Cook a meal','Cook us supper? I’ll set five places. One well away from the stove.']
}

export function restore(raw) {
  const valid=(list,allowed)=>Array.isArray(list)
    ? [...new Set(list.slice(0,32).filter(id=>allowed.includes(id)))] : []
  const done=valid(raw?.done,friends)
  const unlocked=['intro',...done]
  if(done.length===friends.length) unlocked.push('party')
  return {done,seen:valid(raw?.seen,unlocked)}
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
  const [label,text]=requests[feature]
  return {feature,label,text}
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
  const narration=text=>({id,speaker:-1,feature:'characters',text})
  if(id==='intro') return narration('“Come to the Snow Ball!” A snowball misread the invitation. Now it’s the guest of honor.')
  if(id==='party' && ready(data)) {
    const first=cast[friends.indexOf(done[0])].name
    return narration(data.boutique.wear.some(Boolean)
      ? 'Four friends in their party best. One guest in fresh powder. Everyone squeeze in for a photo!'
      : first+' takes the first dance. The snowball spins all four friends into one big group hug!')
  }
  if(!done.includes(id)) return null
  const reply=(feature,text)=>({id,speaker:friends.indexOf(id),feature,text})
  if(id==='kevin') {
    if(data.market?.pieces.length || (!data.paving.tiles.length && !data.decorating.pieces.length &&
        !data.achievements.earned.includes('stone') && !data.achievements.earned.includes('nest')))
      return reply('market','I dressed up the yard. Our guest rolled a full lap to see it from every side!')
    if(data.decorating.pieces.length || (!data.paving.tiles.length && data.achievements.earned.includes('nest')))
      return reply('decorating','I offered our guest a seat. It sat on my feet. I’m the chair now.')
    return reply('paving','I marked the way in stones. Our guest followed me home. Twice.')
  }
  if(id==='helen') return reply('greenhouse',data.decorating.pieces.some(p=>p.bouquet)
    ? 'I put the flowers in a vase. Our guest has been bowing to it all morning.'
    : 'No ears. I tucked the flower on top. Now I can tell when our guest is upside down!')
  if(id==='filippe') return reply('fishing','The fish taught me a wiggle. Our guest tried it and rolled straight into my arms.')
  return reply('cooking','I set out five spoons. Our guest borrowed one to check its reflection.')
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
