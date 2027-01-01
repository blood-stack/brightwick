import assert from 'node:assert/strict'
import {restore,open,FISH} from '../web/fishing.js'
import {catalog as lake} from '../web/star-lake.js'
import {catalog as beach} from '../web/beach.js'

// Mount the panel without WebGL so a landing uses the illustrated fallback.
function panel(){
  const nodes=new Map()
  return {
    style:{},options:[{},{}],selectedIndex:0,
    getAttribute(key){return this[key]},
    setAttribute(key,value){this[key]=String(value)},
    addEventListener(){},
    querySelector(selector){
      if(!nodes.has(selector))nodes.set(selector,panel())
      return nodes.get(selector)
    }
  }
}

const outlines=new Set()
for(const catalog of [FISH,lake,beach]){
  for(const [kind,{name,spot,rarity}] of catalog.entries()){
    // A first bread cast at these saved totals rolls 0, 61 or 93.
    const state=restore({total:[0,1,13][kind>>1]},catalog)
    const root=panel(),bag={fish:0}
    const rod=open({root,catalog,state,bank:spot,bag})
    const pages=root.querySelector('.fw-pages').innerHTML
    const rows=[...pages.matchAll(/(<svg\b[^]*?<\/svg>)<div>([^<]+)<small>([^<]+)/g)]
    assert.equal(rows.length,6)
    const [,svg,title,detail]=rows[kind]
    assert.equal(title,name)
    assert.ok(detail.includes(rarity))
    assert.match(svg,/viewBox="0 0 84 44"/)
    assert.match(svg,/aria-hidden="true"/)
    // Ignore all decoration. The body outline alone must distinguish species.
    const outline=svg.match(/<path d="([^"]+)"/)[1]
    outlines.add(outline)
    const key=type=>rod.key({type,code:'Space'})
    key('keydown')
    for(let t=0;t<30000&&!bag.fish;t+=100){
      rod.frame(t)
      const phase=root.getAttribute('data-phase')
      const tension=Number(root.querySelector('.fw-tension-track').getAttribute('aria-valuenow'))
      if(phase==='bite'||phase==='reel'&&tension<40)key('keydown')
      if(tension>76)key('keyup')
    }
    assert.equal(state.catches.at(-1)?.kind,kind,name)
    assert.equal(bag.fish,1)
    const status=root.querySelector('.fw-status').innerHTML
    assert.ok(status.includes(svg)&&status.includes(name),name+' matches its journal entry')
    rod.dispose()
  }
}
assert.equal(outlines.size,18,'each species needs its own outline')
console.log('All 18 named journal portraits have different outlines and match their landed fallback')
