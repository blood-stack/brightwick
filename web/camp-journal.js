export const memories=[
  {id:'tracks',title:'One tiny hop',hint:'Walk straight up the middle trail from home. Look for tracks before the ponds.',author:'Filippe',role:'Wildlife notes',note:'Two short prints, two long ones. A snow hare! Harry tried the hop and landed on his tummy.'},
  {id:'ice',title:'Two pocket mirrors',hint:'Follow the middle path between the two frozen ponds. Look at the ice from the bank.',author:'Kevin',role:'Trail map',note:'I drew the path between both ponds. Harry made me mark where he waved at two moons.'},
  {id:'pine',title:'The tallest hat',hint:'Walk past the ponds to the big pine between the two campsites.',author:'Helen',role:'Pressed flowers',note:'I tucked a tiny frostbell from my pocket under this pine. It kept its blue all night.'},
  {id:'tent',title:'Room for four',hint:'Follow either side trail to a clearing at the far end. Pitch the tent there.',author:'Kevin',role:'Camp map',note:'I put an X where we pitched the tent. Filippe added a dot for the lump under my pillow.'},
  {id:'supper',title:'Four warm bowls',hint:'Gather wood on either side trail. Split it at camp, light the fire and serve a meal.',author:'Harry',role:'Crayon drawing',note:'I drew our bowls. Those squiggles are the soup saying hello to my nose.'},
  {id:'stars',title:'A tent in the sky',hint:'Go stargazing at the campfire. Light one star for each of you.',author:'Harry',role:'Crayon drawing',note:'I drew a tent for the moon. See the little gap? That’s how she peeks out.'},
  {id:'sunrise',title:'The first pink stripe',hint:'Pick any sleeping bag at night. Wake up together at sunrise.',author:'Helen',role:'Pressed flowers',note:'I pressed this pink petal beside the sunrise. Filippe says the sky copied my flower.'}
]

export function restore(raw){
  const seen=Array.isArray(raw?.seen)?raw.seen.slice(0,32):[]
  return {version:1,seen:[...new Set(seen.filter(id=>memories.some(m=>m.id===id)))]}
}

export function remember(state,id){
  if(state.seen.includes(id) || !memories.some(m=>m.id===id)) return false
  state.seen.push(id)
  return true
}

function pine(x,y,s){
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 0v-22" stroke="#704634" stroke-width="6"/>
    <path d="M0-90L-22-44H-15L-32-10Q0-3 32-10L15-44H22Z" fill="#20615d"/>
    <path d="M0-90L-19-51Q-8-48 0-59Q8-49 19-51ZM-12-39L-26-17Q-12-15 0-27Q10-14 26-17L12-39Q0-31-12-39" fill="#fffcf1"/>
  </g>`
}

const drawings={
  tracks:[0,1,2,3].map(i=>`<g transform="translate(${112+i*25} ${134-i*15}) rotate(48) scale(${1-i*.12})" fill="#537d98">
    <ellipse rx="7" ry="6"/><circle cx="-8" cy="-7" r="3"/><circle cy="-11" r="3"/><circle cx="8" cy="-7" r="3"/>
  </g>`).join(''),
  ice:[93,227].map(x=>`<g transform="translate(${x} 109)">
    <ellipse rx="62" ry="23" fill="#4894bf"/><ellipse cy="3" rx="60" ry="21" fill="#90dbef"/>
    <path d="M-44 0h31l-7 8h38M20-10h21M28-4h20" fill="none" stroke="white" stroke-width="3"/>
  </g>`).join(''),
  pine:pine(160,133,1.35),
  tent:`<path d="M78 124L134 42L214 48L260 120L186 129Z" fill="#cc5b41"/>
    <path d="M78 124L134 42L186 129Z" fill="#ffb853"/><path d="M103 125L134 66L157 127Z" fill="#663841"/>
    <path d="M48 129L134 42M214 48L284 125" stroke="#77483c" fill="none" stroke-width="2"/>`,
  supper:['#b34b40','#19827b','#df8637','#755594'].map((color,i)=>`<g transform="translate(${76+i*56} ${i%2?110:95})">
    <path d="M-26 0a26 23 0 0 0 52 0" fill="${color}"/><ellipse rx="26" ry="8" fill="#ffe6af"/><ellipse cy="2" rx="21" ry="5" fill="#ce6529"/>
    <path d="M0-13q-10-7 0-15t0-16" fill="none" stroke="white" stroke-width="4"/>
  </g>`).join(''),
  stars:`<path d="M70 77L135 22H185L250 77Z" stroke="#ffda87" fill="none" stroke-width="2"/>
    ${[[70,77],[135,22],[185,22],[250,77]].map(([x,y])=>`<path transform="translate(${x} ${y})" d="M0-15L4-4L14 0L4 4L0 15L-4 4L-14 0L-4-4Z" fill="#fff3a6"/>`).join('')}`,
  sunrise:`<path d="M84 37h48m-18 16h69m10-23h42" stroke="#fff1c6" stroke-width="6" stroke-linecap="round"/>`
}

const signatures={
  Kevin:'<path d="M-21 10Q-15-16 0-3T19-12" stroke-dasharray="4 3"/><path d="M12-18l12 12m-12 0 12-12"/>',
  Helen:'<path d="M-12 17Q4 8 5-12M-7 13Q-12 0-16 2Q-18 8-7 13"/><g fill="#d984a0" stroke="#964561" stroke-width="1"><circle cx="0" cy="-10" r="6"/><circle cx="10" cy="-10" r="6"/><circle cx="0" cy="-2" r="6"/><circle cx="10" cy="-2" r="6"/><circle cx="5" cy="-6" r="4" fill="#ffe088"/></g>',
  Filippe:'<path d="M-9 0q-9-26 0-15L-2-5Q3-25 6-17L5-3C23 15-14 21-13 6Q-13 1-9 0Z"/><circle cx="1" cy="4" r="1"/>',
  Harry:'<path d="M-11-6Q-25-20-5-12L6-11Q21-20 12-6C26 19-23 21-11-6ZM-6 0v2M6-1v3M-4 6q5 5 8-1" stroke="#c04b2d"/>'
}

function picture(id,author){
  const night=id==='stars'
  return `<svg viewBox="0 0 320 150" aria-hidden="true">
    <path fill="${night?'#25365b':id==='sunrise'?'#f59986':'#81bed3'}" d="M0 0H320V150H0Z"/>
    <circle cx="${id==='sunrise'?160:250}" cy="${id==='sunrise'?72:32}" r="${id==='sunrise'?34:18}" fill="#ffecb3"/>
    <path d="M0 72L74 27L144 82L196 55L320 91V150H0" fill="#628595"/>
    <path d="M40 48L74 27L104 51L77 44L65 50L64 40Z" fill="#fffdf1"/>
    <path d="M0 85Q80 66 180 84T320 74V150H0" fill="#eef7f6"/>
    ${pine(18,105,.93)}${pine(300,100,.75)}${drawings[id]}
    <g transform="translate(282 121) rotate(-9)" stroke="#325068" fill="none" stroke-width="2.5" stroke-linecap="round">
      <circle r="24" stroke="none" fill="#fff6dc"/>${signatures[author]}
    </g>
  </svg>`
}

function campMap(trip,[action,label]){
  const site=trip.site==='ridge'?'Starlight Ridge':'Lantern Hollow'
  const sleep=!trip.site?'After pitching':trip.phase?'Pick a bag again':'Ready · Pick a bag'
  const supper=trip.dish?'Served ✓':!trip.site && action==='split'?'Wood gathered ✓':label
  return `<div class="camp-map" role="group" aria-label="This trip">
    <div><svg viewBox="40 30 250 110" aria-hidden="true">${drawings.tent}</svg>
      ${trip.site?site:'Pitch tent'}</div>
    <svg viewBox="0 0 36 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 50H16M36 25H23Q16 25 16 32V68Q16 75 23 75H36" fill="none" stroke="#ffda87" stroke-width="2.5" stroke-dasharray="4 3"/>
    </svg>
    <div><svg viewBox="0 0 40 40" aria-hidden="true">
      <path fill="#ffda87" d="M22 3A17 17 0 1 0 37 24A15 15 0 0 1 22 3Z"/>
      <path fill="#fff5d9" d="M30 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
    </svg><div><strong>Sleep</strong>${sleep}</div></div>
    <div><svg viewBox="46 46 60 76" aria-hidden="true">${drawings.supper}</svg>
      <div><strong>Supper</strong>${supper}</div></div>
  </div>`
}

export function journal(root,state,trip,action){
  root.innerHTML=`<div class="camp-book">
    ${trip?campMap(trip,action):''}
    <div class="camp-page" aria-live="polite"></div>
    <div class="camp-tabs" role="group" aria-label="Trail journal pages">
      ${memories.map(({id,title},i)=>`<button data-page="${id}" aria-label="${title}, ${state.seen.includes(id)?'found':'hint'}">${i+1}${state.seen.includes(id)?'✓':''}</button>`).join('')}
    </div>
  </div>`
  const page=root.querySelector('.camp-page'), buttons=root.querySelectorAll('[data-page]')
  function show(index){
    const {id,title,note,hint,author,role}=memories[index]
    const found=state.seen.includes(id)
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
    page.innerHTML=`<div class="camp-print ${found?'':'sketch'}">${picture(id,author)}</div>
      <div><small>Trail journal · ${found?'Memory':'Clue'} ${index+1} of 7</small>
      <h3>${title}</h3>${found?note:hint}<div class="camp-sign">${role} — ${author}</div></div>`
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i))
  show(Math.max(0,memories.findIndex(m=>m.id===state.seen.at(-1))))
}
