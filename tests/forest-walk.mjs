import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {route} from '../web/adventures.js'
import {activityAt} from '../web/village-state.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
function walk(x,z){
  for(let step=0;step<90;step++){
    const p=game.position()
    if(Math.hypot(p.x-x,p.z-z)<.16)return route(p.room,p.x,p.z,0)
    game.frame([x-p.x,z-p.z,0,0,1.6,1.27,0],6,1)
  }
  assert.fail('Blocked walking to '+[x,z]+' from '+JSON.stringify(game.position()))
}

// The trailhead keeps both rows of firs even with distant foliage thinned.
const {scene,instances}=game.frame([0,0,0,0,1.6,1.27,5],0,1)
const firs=[0,0]
for(let i=scene[18];i<scene[18]+scene[19];i++){
  const x=instances[i*16+12],z=instances[i*16+14]
  if(z<=-3 && z>=-9 && Math.abs(x+3.5)<2)firs[Number(x>-3.5)]++
}
assert.ok(firs.every(n=>n>=2),'Firs flank both sides of the village trail')

for(const [x,z] of [[-7,-4],[0,-5],[7,-4]]){
  assert.equal(route(0,x,z,0),null)
  assert.match(activityAt(0,x,z),/^enter-/)
}
for(const x of [-4.4,-3.5,-2.6])assert.equal(route(0,x,-3.8,0)?.action,'camp')
for(let id=0;id<4;id++){
  game.select(id)
  game.reset()
  const trail=walk(-3.5,-3.8)
  assert.equal(trail?.verb,'Forest')
  const departure=game.position()
  game.arrange(4,[])
  walk(0,-4.5)
  walk(2,-6)
  assert.equal(walk(2,-8.6)?.room,9)
  game.arrange(9,[])
  assert.equal(game.position().room,9)
  game.arrange(4,[])
  walk(2,-6)
  walk(0,-4.5)
  assert.equal(walk(0,9.5)?.room,0)
  game.arrange(0,[])
  assert.deepEqual(game.position(),departure)
}
console.log('🌲 Four leaders walked from the village to the forest, mine and home')
