// Profiles face the same way as the catch models. Keep the large shapes
// legible in a 50 px journal cell, even with the markings covered.
const ink='#203a46'
const line=(d,color=ink,width=2)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`
const paint=(d,color)=>`<path d="${d}" fill="${color}" stroke="none"/>`
const dots=(color,points)=>points.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="none"/>`).join('')

const profiles={
  'Silver minnow':{
    body:'M4 23Q19 10 41 15L61 20Q70 14 80 12L74 22L80 33Q70 31 61 25Q20 36 4 23Z',
    fins:'M27 15L37 8L44 16M33 29L42 34L44 28M61 20L80 12L74 22L80 33L61 25',fin:'#5aa9bc',
    detail:line('M22 23Q39 20 59 23','#ecffff',3),eye:[15,21]
  },
  'Copper perch':{
    body:'M5 23Q13 9 31 9Q47 9 61 19L78 11L75 22L78 33L60 26Q31 44 5 23Z',
    fins:'M21 11L23 3L30 9L35 2L40 10L47 5L54 16M23 31L31 39L34 33M46 31L55 36L54 28M61 19L78 11L75 22L78 33L60 26',fin:'#ed693b',
    detail:line('M23 12L26 23M33 11L36 24M43 14L45 22M52 17L53 21','#844124',3.5),eye:[14,20]
  },
  'Snow trout':{
    body:'M3 23Q15 11 32 12Q43 12 61 19L79 11L75 22L79 33L60 25Q25 40 3 23Z',
    fins:'M28 12L36 6L43 14M50 16Q53 10 56 18M35 30L44 36L45 28M61 19L79 11L75 22L79 33L60 25',fin:'#3b7983',
    detail:line('M19 24Q37 25 60 22','#ffaaa1',3)+dots(ink,[[23,18,1.6],[31,15,1.3],[36,20,1.7],[43,17,1.4],[51,20,1.3]]),eye:[13,20]
  },
  'Winter pike':{
    body:'M3 22L13 20L19 16Q31 12 59 19L81 11L73 22L81 33L58 25Q29 32 14 25L4 25Z',
    fins:'M45 17Q52 6 58 9L62 19M45 27L56 34L61 25M59 19L81 11L73 22L81 33L58 25',fin:'#9cac45',
    detail:line('M4 23H14')+line('M27 23L31 19M36 24L40 20M45 24L49 20M54 23L56 21','#eff3ac',2.7),eye:[19,20,3.4]
  },
  'Ember koi':{
    body:'M5 22Q13 6 32 10Q46 12 58 19Q78 2 79 14Q82 21 77 23Q81 41 68 34L57 26Q22 43 5 22Z',
    fins:'M22 11Q28 1 46 14M26 32Q33 42 46 37L43 30M58 19Q78 2 79 14Q82 21 77 23Q81 41 68 34L57 26',fin:'#f8954f',
    detail:paint('M21 12Q33 9 33 17Q28 26 37 32L26 32Q18 29 22 23Z M42 15Q48 15 53 20Q48 29 39 25Q44 22 42 15Z','#fff4dc'),eye:[14,20]
  },
  'Dusk char':{
    body:'M4 22Q14 10 32 11Q49 12 61 19L80 8L71 22L80 36L60 25Q22 40 4 22Z',
    fins:'M32 11L41 5L47 15M51 16L55 12L58 18M23 30L33 36L36 32M46 30L55 34L55 27M61 19L80 8L71 22L80 36L60 25',fin:'#ed906a',
    detail:dots('#ffe5ae',[[22,17,1.7],[30,20,1.8],[31,14,1.4],[37,24,1.8],[43,17,1.7],[49,22,1.6],[56,21,1.1]])+line('M25 32L33 36M48 31L55 34M74 31L79 35','#fff9ed',2),eye:[14,20]
  },
  'Glass sprat':{
    body:'M5 22Q12 11 32 15L59 20L81 9L69 22L81 35L59 24Q16 34 5 22Z',
    fins:'M24 15L34 9L39 16M36 27L44 32L47 26M59 20L81 9L69 22L81 35L59 24',fin:'#459bbd',
    detail:paint('M24 22L59 22Q31 31 20 25Z','#e9ffff'),eye:[15,21,5]
  },
  'Peach dace':{
    body:'M3 22Q22 7 43 14L62 20L75 13Q82 15 76 22Q82 31 76 32L61 25Q28 39 3 22Z',
    fins:'M34 12L46 7L50 16M23 29L30 35L35 30M62 20L75 13Q82 15 76 22Q82 31 76 32L61 25',fin:'#f37459',
    detail:line('M19 21Q41 19 61 22','#a23e39',2.8),eye:[15,20,3.5]
  },
  'Iris bream':{
    body:'M9 22L24 11L38 6Q46 8 60 19L76 11L68 22L76 33L60 25Q49 35 38 38Q19 34 9 22Z',
    fins:'M30 9L38 2L47 11M34 36L43 41L56 33L60 25M60 19L76 11L68 22L76 33L60 25',fin:'#7057bd',
    detail:line('M28 15L35 20L43 14M34 24L41 28L50 20','#cfc6ff',3),eye:[20,20]
  },
  'Fern bass':{
    body:'M6 22L4 18Q13 9 31 11L60 19Q81 5 80 22Q80 39 60 25Q27 42 7 27L4 23Z',
    fins:'M21 12L29 5L36 11Q43 3 53 17M38 31L50 36L55 27M60 19Q81 5 80 22Q80 39 60 25',fin:'#31805d',
    detail:line('M5 23L17 25L19 23')+line('M25 21L32 19L38 23L46 20L57 22','#164d42',4),eye:[14,17,3.6]
  },
  'Sunburst tench':{
    body:'M6 21Q11 7 33 9Q47 9 59 18Q80 7 80 22Q80 36 59 26Q48 36 29 35Q9 34 6 21Z',
    fins:'M29 11Q37 0 45 7L49 13M27 34Q35 44 46 33M59 18Q80 7 80 22Q80 36 59 26',fin:'#bc752c',
    detail:dots('#ffed9b',[[23,15,2],[32,15,2.4],[41,16,2],[49,18,1.5]]),eye:[15,19,3.6]
  },
  'Rosefin carp':{
    body:'M5 23Q13 17 22 10Q33 2 49 13L61 19L78 8L73 22L78 36L61 25Q25 45 5 23Z',
    fins:'M21 12Q25 0 34 4L55 16M39 33L48 39L55 28M61 19L78 8L73 22L78 36L61 25',fin:'#c84c6e',
    detail:line('M8 24Q5 33 3 29M12 27Q10 34 7 34')+line('M25 15q4 6 8 0q4 6 8 0M31 21q4 6 8 0q4 6 8 0','#ffc2b9',2.5),eye:[16,20]
  },
  'Mint anchovy':{
    body:'M2 21L16 16Q28 12 57 20L81 12L67 22L81 32L57 24Q26 32 10 25Z',
    fins:'M41 17L50 11L54 19M24 28L32 31L44 27M57 20L81 12L67 22L81 32L57 24',fin:'#227680',
    detail:line('M4 22L18 24M25 21H54','#145764',2),eye:[15,19,3.4]
  },
  'Cinder snapper':{
    body:'M5 23L15 14L28 9Q43 9 60 19L80 9L73 22L80 35L59 26Q28 43 5 23Z',
    fins:'M20 12L25 3L33 9L39 5L44 12L53 8L57 18M32 33L41 38L45 31L54 37L57 27M60 19L80 9L73 22L80 35L59 26',fin:'#ca4141',
    detail:line('M6 23L15 24M25 15L31 19M36 14L42 18M46 17L51 20','#9a3030',2.5),eye:[16,19]
  },
  'Tideglass wrasse':{
    body:'M5 20Q17 11 35 14Q48 12 60 18L77 14Q82 22 77 31L60 26Q25 36 5 24Z',
    fins:'M17 15Q19 9 40 10Q55 8 60 18M32 30Q45 37 58 27M60 18L77 14Q82 22 77 31L60 26',fin:'#2cbab6',
    detail:line('M21 17q5 -3 11 1t12 0t12 1M24 24q5 -3 11 1t12 0t10 0','#84fff3',2.7),eye:[14,20]
  },
  'Orchid rayfin':{
    body:'M6 22Q21 1 38 12L57 20L69 7Q89 22 69 37L57 25Q19 43 6 22Z',
    fins:'M22 12Q43 2 51 3L58 20M26 32L48 41L57 25M57 20L69 7Q89 22 69 37L57 25',fin:'#873baa',
    detail:line('M26 11L30 29M39 15L43 27M50 19L53 25','#ffccf7',3),eye:[17,20]
  },
  'Honeycomb tang':{
    body:'M6 23L14 18Q25 1 42 7Q53 9 59 20L78 7Q65 22 78 37L59 24Q49 39 34 38Q19 37 6 23Z',
    fins:'M16 16Q30 -7 49 10M16 32Q32 49 51 32M59 20L78 7Q65 22 78 37L59 24',fin:'#ea821a',
    detail:line('M25 17L30 13L36 16V22L30 25L25 22ZM36 16L42 13L47 16V22L42 25L36 22M30 25V30L36 33L42 30V25','#b66419',2.2),eye:[18,21,3.6]
  },
  'Nightfall grouper':{
    body:'M6 21L8 13Q20 5 38 11L59 17Q78 6 79 22Q79 38 58 27Q19 42 7 27L4 23Z',
    fins:'M22 10L29 4L35 9L41 6L49 13L54 10L59 17M25 33L36 38L51 31M59 17Q78 6 79 22Q79 38 58 27',fin:'#4d347d',
    detail:line('M5 23Q16 28 22 21')+dots('#432275',[[25,15,3],[33,20,4],[44,16,3],[47,25,3.3],[55,21,2],[29,28,2.4]]),eye:[15,16]
  }
}

export function portrait(kind,catalog){
  const fish=catalog[kind]
  const {body,fins,fin,detail,eye:[x,y,r=4]}=profiles[fish.name]
  const color='#'+fish.color.toString(16).padStart(6,'0')
  return `<svg viewBox="0 0 84 44" aria-hidden="true" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">
    <path d="${body}" fill="${color}"/>
    <path d="${fins}" fill="${fin}"/>
    ${detail}
    ${line('M'+(x+6)+' '+y+'q4 3 0 7',ink,1.5)}
    <path d="M26 25q5 -2 12 4q-9 3 -12 -4Z" fill="${fin}" stroke-width="1.5"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#fff6dc" stroke-width="1.4"/>
    ${dots(ink,[[x-.7,y+.3,r*.66]])}${dots('#ffffff',[[x-1.3,y-.8,.85]])}
  </svg>`
}
