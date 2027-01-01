const nodes=['berry','mushroom','nut','greens','wood-west','wood-east']
export const recipes=[
  {id:'skewers',name:'Fireside skewers',ingredients:[]},
  {id:'skillet',name:'Woodland skillet',ingredients:['mushroom','greens']},
  {id:'hash',name:'Potato hash',ingredients:['greens']},
  {id:'oats',name:'Berry oats',ingredients:['berry','nut']},
  {id:'pockets',name:'Berry pockets',ingredients:['berry']}
]

export function available(trip,recipe) {
  return !!trip?.lit && !trip.dish && recipe.ingredients.every(id=>trip.gathered.includes(id))
}

export function start(state,protein) {
  if(state.trip || !['sausage','tofu'].includes(protein)) return false
  state.trip={protein,gathered:[],site:null,split:false,lit:false,dish:null}
  return true
}

export function night(t) {
  return t?.phase==='night' || (t?.phase==null && t?.lit===true)
}

export function act(state,action,value) {
  const t=state.trip
  if(!t) return false
  if(action==='leave') state.trip=null
  else if(action==='gather' && nodes.includes(value) && !t.gathered.includes(value)) t.gathered.push(value)
  else if(action==='pitch' && !t.site && ['hollow','ridge'].includes(value)) t.site=value
  else if(action==='split' && t.site && !t.split && t.gathered.some(id=>id.startsWith('wood-'))) t.split=true
  else if(action==='light' && t.split && !t.lit) t.lit=true
  else if(action==='serve' && recipes.some(r=>r.id===value && available(t,r))) t.dish=value
  else if(action==='sleep' && t.site) t.phase=value==='day'||value==='night'?value:night(t)?'day':'night'
  else return false
  return true
}

export function restore(raw) {
  const state={version:1,trip:null}
  const t=raw?.trip
  if(raw?.version!==1 || !start(state,t?.protein)) return state
  if(Number.isSafeInteger(t.id)&&t.id>0)state.trip.id=t.id
  // Replay the same prerequisites as a live trip, ignoring impossible progress.
  if(Array.isArray(t.gathered)) for(const id of t.gathered.slice(0,32)) act(state,'gather',id)
  act(state,'pitch',t.site)
  if(t.split===true) act(state,'split')
  if(t.lit===true) act(state,'light')
  act(state,'serve',t.dish)
  if(state.trip.site && ['day','night'].includes(t.phase)) state.trip.phase=t.phase
  else if(t.phase===undefined && t.morning===true && state.trip.dish) state.trip.phase='day'
  return state
}
