export const memories=[
  {id:'tracks',title:'One tiny hop',hint:'Walk straight up the middle trail from home. Look for tracks before the ponds.',note:'Filippe measured the hop with a flipper. Harry tried it and landed on his tummy.'},
  {id:'ice',title:'Two pocket mirrors',hint:'Follow the middle path between the two frozen ponds. Look at the ice from the bank.',note:'Helen found a moon in each pond. Harry waved at both, just in case.'},
  {id:'pine',title:'The tallest hat',hint:'Walk past the ponds to the big pine between the two campsites.',note:'Harry counted six snowy hats on one pine. Kevin shook snow out of his own.'},
  {id:'tent',title:'Room for four',hint:'Follow either side trail to a clearing at the far end. Pitch the tent there.',note:'Kevin pulled the canvas tight. Filippe slid in first to check the floor for lumps.'},
  {id:'supper',title:'Four warm bowls',hint:'Gather wood on either side trail. Split it at camp, light the fire and serve a meal.',note:'Helen filled four bowls. Filippe blew on Harry’s until the steam tickled his nose.'},
  {id:'stars',title:'A tent in the sky',hint:'Go stargazing at the campfire. Light one star for each of you.',note:'Harry joined our stars into a tent. Helen left a little gap for the moon to peek in.'},
  {id:'sunrise',title:'The first pink stripe',hint:'After supper, tuck everyone into the tent and wake up together.',note:'Filippe spotted the first pink stripe. Kevin unzipped the door so nobody had to move.'}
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

function picture(id){
  const night=id==='stars'
  return `<svg viewBox="0 0 320 150" aria-hidden="true">
    <path fill="${night?'#25365b':id==='sunrise'?'#f59986':'#81bed3'}" d="M0 0H320V150H0Z"/>
    <circle cx="${id==='sunrise'?160:250}" cy="${id==='sunrise'?72:32}" r="${id==='sunrise'?34:18}" fill="#ffecb3"/>
    <path d="M0 72L74 27L144 82L196 55L320 91V150H0" fill="#628595"/>
    <path d="M40 48L74 27L104 51L77 44L65 50L64 40Z" fill="#fffdf1"/>
    <path d="M0 85Q80 66 180 84T320 74V150H0" fill="#eef7f6"/>
    ${pine(18,105,.93)}${pine(300,100,.75)}${drawings[id]}
  </svg>`
}

export function journal(root,state){
  root.innerHTML=`<div class="camp-book">
    <div class="camp-page" aria-live="polite"></div>
    <div class="camp-tabs" role="group" aria-label="Trail journal pages">
      ${memories.map(({id,title},i)=>`<button data-page="${id}" aria-label="${title}, ${state.seen.includes(id)?'found':'hint'}">${i+1}${state.seen.includes(id)?'✓':''}</button>`).join('')}
    </div>
  </div>`
  const page=root.querySelector('.camp-page'), buttons=root.querySelectorAll('[data-page]')
  function show(index){
    const {id,title,note,hint}=memories[index]
    const found=state.seen.includes(id)
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
    page.innerHTML=`<div class="camp-print ${found?'':'sketch'}">${picture(id)}</div>
      <div><small>Trail journal · ${found?'Memory':'Clue'} ${index+1} of 7</small>
      <h3>${title}</h3>${found?note:hint}</div>`
  }
  buttons.forEach((b,i)=>b.onclick=()=>show(i))
  show(Math.max(0,memories.findIndex(m=>m.id===state.seen.at(-1))))
}
