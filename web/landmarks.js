// Native world.blood positions for prompts and pre-Wasm validation.
// The paving test compares every plot against the running engine.
export const edge=18
// Retain the fixture shape for market and paving until the stall has a new home.
export const stall={x:Infinity,z:Infinity,rx:0,rz:0}
export const yardKinds=['arch','pavilion','well','swing','mill','lantern','parcels','trough','mushroom','mailbox','birdhouse','sleigh','fir']
export const bench={x:-9.5,z:4,rx:1.6,rz:.55}
export const snowmen=[[-9.5,-1,.48],[9.5,-1,.48]]
export const pines=[
  [-13,-5,.85],[13,-5,1],[-14.7,1.7,1.25],
  [13.9,6.2,1.12],[-6.3,8.9,.96],[6.8,9.2,1.2]
]

const toys=[
  {kind:'bench',verb:'Sit together',...bench},
  {kind:'wish',verb:'Make a wish',x:0,z:10,reach:3.12},
  ...snowmen.map(([x,z],index)=>({kind:'snowplay',verb:'Play catch',x,z,index,reach:1.78})),
  ...pines.map(([x,z,scale],index)=>({kind:'fir',verb:'Shake the snow',x,z,scale,index,reach:1.32+scale}))
]
export function nearby(x,z) {
  return toys.find(toy=>toy.kind==='bench'
    ? Math.hypot(Math.max(0,Math.abs(x-toy.x)-toy.rx),Math.max(0,Math.abs(z-toy.z)-toy.rz))<1.2
    : Math.hypot(x-toy.x,z-toy.z)<toy.reach)
}
