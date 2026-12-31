const colours = {
  strawberry: ['#fff2da', '#ff8995', '#ef3653', '#a11e46'],
  tomato: ['#ffda83', '#ff7947', '#ed3922', '#a52d2b'],
  melon: ['#fffec0', '#ffe955', '#ffbf22', '#cd7b1f'],
  pineapple: ['#fff69a', '#ffcc3f', '#fa8d20', '#bc551e'],
}

function gradient(id, [light, mid, shade, edge]) {
  return `<radialGradient id="${id}" cx=".34" cy=".24" r=".78">
    <stop stop-color="${light}"/><stop offset=".43" stop-color="${mid}"/>
    <stop offset=".82" stop-color="${shade}"/><stop offset="1" stop-color="${edge}"/>
  </radialGradient>`
}

function fruitDetail(seed, green) {
  if (seed === 'strawberry') {
    return [[-18,-6],[-8,-10],[3,-8],[14,-10],[21,-2],[-23,3],[-13,1],[-3,3],[9,1],[17,8],
      [-16,11],[-6,13],[5,11],[11,18],[-8,21],[1,22]].map(([x,y]) =>
      `<g transform="translate(${x} ${y}) rotate(${-x})">
        <ellipse rx="1.8" ry="2.8" fill="#9d2348" opacity=".42"/>
        <ellipse cy=".85" rx="1.25" ry="2" fill="#ffe69b"/>
      </g>`).join('')
  }
  if (seed === 'pineapple') {
    return [3,4,3,4,3].map((count,row) => Array.from({length:count}, (_,col) =>
      `<g transform="translate(${(col-(count-1)/2)*13} ${(row-2)*11})">
        <path fill="#fffaad" opacity=".5" d="M-6 0Q0-10 6 0L0-2Z"/>
        <path fill="#bf5019" opacity=".4" d="M-6 0Q0 3 6 0L0 6Z"/>
      </g>`).join('')).join('')
  }
  if (seed === 'melon') {
    return `<path fill="#fff9b8" opacity=".55" d="M-27 8Q-21 15-16 9Q-10 17-3 10Q4 17 12 10Q20 14 27 6C22 33-19 37-27 8Z"/>
      <path fill="none" stroke="#fffac2" stroke-width="2" opacity=".55" d="M-4-23Q-27-5-12 20M8-23Q26-5 14 19"/>
      <path fill="none" stroke="${green}" stroke-width="3" stroke-linecap="round" d="M1-22C-2-43 22-43 18-33C15-27 8-33 13-35"/>`
  }
  return `<path fill="#9e2523" opacity=".22" d="M-25 11Q-16 27 5 21Q22 19 27 5Q25 25 5 26Q-16 29-25 11"/>
    <path fill="#ffdf95" opacity=".54" d="M9-18Q21-21 25-8Q19-14 9-18"/>`
}

const shapes = {
  strawberry: 'M0-21C-31-36-41-1-13 23Q0 36 12 25C43-3 29-34 0-21',
  pineapple: 'M0-33C18-33 29-15 28 4C28 42-27 42-28 5C-29-15-17-33 0-33',
  melon: 'M0-26C39-27 42 27 0 27C-42 27-39-26 0-26',
  tomato: 'M0-22C30-33 42 6 21 21C11 30-13 28-23 19C-40 4-28-31 0-22',
}

export function cropArt(seed, stage, id) {
  const ripe = stage === 'ready'
  const green = `url(#${id}-leaf)`
  const leaf = (angle, size) => `<g transform="rotate(${angle}) scale(${size})">
    <path fill="${green}" d="M0 0Q-26-15-4-41Q-3-35 4-30Q20-15 0 0"/>
    <path fill="#124a35" opacity=".33" d="M0 0Q-5-17-4-41Q-3-35 4-30Q20-15 0 0"/>
    <path fill="#d7f580" d="M0 0Q-8-17-4-32Q-5-17 0 0"/>
  </g>`
  const pineapple = seed === 'pineapple'
  const crown = pineapple
    ? `<g transform="translate(0 -26)">${leaf(-45,.64)}${leaf(48,.64)}${leaf(12,.8)}${leaf(-13,.51)}</g>`
    : `<g transform="translate(0 -21)">
        <path fill="#69271e" opacity=".25" d="M-17 4Q0-8 17 4Q1 14-17 4"/>
        <path fill="${green}" d="M-2 0Q-3-6-1-12L4-11L2 1"/>
        ${leaf(-71,.47)}${leaf(75,.48)}${leaf(-128,.4)}${leaf(131,.36)}${leaf(178,.25)}
      </g>`
  const fruit = `<path fill="url(#${id}-fruit)" d="${shapes[seed]}"/>
    ${fruitDetail(seed, green)}
    <g fill="#fffde9" opacity=".7" transform="translate(-17 -12) rotate(37)">
      <ellipse rx="3.8" ry="6"/><circle cx="1" cy="9" r="1.7"/>
    </g>${crown}`
  const spark = (x,y,s) => `<path transform="translate(${x} ${y}) scale(${s})" fill="#fffec7" stroke="#ffb828" stroke-width="1.4"
    d="M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" aria-hidden="true">
    <defs>
      ${gradient(id+'-fruit', colours[seed])}
      ${gradient(id+'-leaf', ['#d7ed72','#87c443','#429443','#1e6244'])}
    </defs>
    <g transform="translate(50 93) scale(${ripe ? 1 : .76})">
      ${leaf(-59,1.22)}${leaf(68,1.16)}${leaf(26,1.5)}${leaf(-25,1.54)}
      ${ripe && !pineapple ? `<g transform="translate(-22 -54) scale(.62) rotate(-26)">${fruit}</g>` : ''}
      <g transform="${!ripe ? 'translate(0 -29) scale(.57)' : pineapple ? 'translate(0 -32)' : 'translate(6 -36) scale(1.17) rotate(10)'}">${fruit}</g>
      ${leaf(-65,.78)}${leaf(71,.73)}
    </g>
    ${ripe ? spark(89,12,.92)+spark(13,73,.67)+spark(94,24,.36) : ''}
  </svg>`
}
