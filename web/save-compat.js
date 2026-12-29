// Extra fields live only on the wire. Gameplay sees the result of restore().
const object=v=>v!==null && typeof v==='object' && !Array.isArray(v)
const extraSlots=new Set(['wear','walks','records','pots','scores'])
const permanent=new Set(['done','seen','picked','earned'])

function extendList(key,now,prior) {
  if(permanent.has(key)) {
    const slugs=prior.filter(id=>typeof id==='string' && /^[a-z][a-z0-9-]{0,62}$/.test(id))
    return [...new Set([...now,...slugs])]
  }
  if(extraSlots.has(key)) {
    const slots=now.map((item,i)=>object(item) && item.seed===prior[i]?.seed
      ? {...prior[i],...item} : item)
    return slots.concat(prior.slice(slots.length))
  }
  if(key==='tiles' || key==='pieces') {
    // Match by location and kind, never by the old array index after an erase.
    const id=o=>[o.kind,o.x,o.z].join(',')
    const byCell=new Map()
    for(const item of prior) {
      if(!Number.isInteger(item?.x) || !Number.isInteger(item.z)) continue
      if(item.kind!=null && typeof item.kind!=='string') continue
      byCell.set(id(item),item)
    }
    return now.map(item=>{
      const from=byCell.get(id(item))
      if(!from) return item
      const {turn,bouquet,...base}=from
      return {...base,...item}
    })
  }
  return now
}

export function withExtensions(now,prior) {
  if(!object(prior)) return now
  const out={...prior,...now}
  for(const [key,value] of Object.entries(now)) {
    if(!Object.hasOwn(prior,key)) continue
    const old=prior[key]
    if(object(value)) out[key]=withExtensions(value,old)
    else if(Array.isArray(value) && Array.isArray(old)) out[key]=extendList(key,value,old)
  }
  return out
}
