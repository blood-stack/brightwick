import {scenery as furnish,finish} from './decorating.js'
import {scenery as pave,PALETTE} from './paving.js'

// Undo the default 120% crop in the hall, preserving relative zoom controls.
export const homeZoom=zoom=>zoom*1.2

export function layoutFor(search) {
  const choice=new URLSearchParams(search).get('decor')
  return choice==='2'?1:choice==='3'?2:0
}

// Treat decor as opaque save data, including in shared village checkpoints.
// No editor, migration or scenery hook can consume it during the preview.
const archive={restore:raw=>raw}
export const archives={decorating:archive,paving:archive,market:archive}

// The oldest saves have no layout number. The normal loader shifts their tree
// tiles in place. Give those saves an explicit layout 1 for this preview only.
// Return the same snapshot on stale-tab checks until storage actually changes.
export function homeStorage(storage) {
  let original,initial
  return {
    getItem(key) {
      const value=storage.getItem(key)
      if(original===undefined) {
        original=initial=value
        let raw
        try { raw=JSON.parse(value) } catch { return value }
        if(raw?.layout==null && Array.isArray(raw?.paving?.tiles))
          initial=JSON.stringify({...raw,layout:1})
      }
      return value===original?initial:value
    },
    setItem:(key,value)=>storage.setItem(key,value)
  }
}

function home(theme,paint,colors,furniture,garden) {
  const pieces=furniture.map(([kind,x,z,turn=0])=>({kind,x,z,turn,bouquet:kind==='vase'}))
  const tiles=[]
  // A runner from the estate to the tree, with a turn towards the pond.
  function stone(x,z,i){
    tiles.push({x,z,color:PALETTE[colors[i%colors.length]].value,turn:i%4})
  }
  for(let z=-2;z<=8;z++) stone(0,z,z+2)
  for(let x=1;x<=3;x++) stone(x,3,x)
  return {
    living:furnish({theme,pieces}),wall:finish({theme}),paths:pave({tiles}),
    yard:garden.map(([kind,x,z,turn=0])=>({kind,x,z,turn,color:paint}))
  }
}

export const layouts=[
  home('pine',0x0f8f6b,[1,0,2],[
    ['lamp',-4,0],['chair',-3,0,1],['vase',-2,1],
    ['chair',2,-1,1],['table',3,-1],['chair',4,-1,3],['lamp',4,1]
  ],[['fir',-5,3],['lantern',-3,9],['trough',10,5],['birdhouse',10,9]]),
  home('cranberry',0xe0245e,[3,0,3],[
    ['vase',-4,0],['table',-3,0],['chair',-2,0,3],
    ['lamp',2,-2],['chair',3,-1],['chair',4,-1],['vase',3,1]
  ],[['parcels',-5,3],['fir',-3,9],['lantern',10,4],['sleigh',10,9]]),
  home('moonlit',0x4b2fb0,[4,5,2],[
    ['lamp',-4,1],['chair',-3,0],['lamp',-2,1],
    ['vase',2,-2],['chair',3,-2],['table',3,-1],['lamp',4,-2]
  ],[['lantern',-5,3],['birdhouse',-3,9],['fir',10,4],['lantern',10,9]])
]
