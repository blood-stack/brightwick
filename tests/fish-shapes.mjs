import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {FISH} from '../web/fishing.js'
import {catalog as lake} from '../web/star-lake.js'
import {catalog as beach} from '../web/beach.js'

// The three waters share one roster of six catches each, in the order the
// journal, the save format and the catch reveal use. Both banks keep three.
const WATERS = [
  {name:'Pond', family:'fish', catalog:FISH, first:0},
  {name:'Star Lake', family:'lake', catalog:lake, first:0},
  {name:'Beach', family:'beach', catalog:beach, first:5}
]
const NAMES = [
  ['Silver minnow','Glass sprat','Mint anchovy'],
  ['Copper perch','Peach dace','Cinder snapper'],
  ['Snow trout','Iris bream','Tideglass wrasse'],
  ['Winter pike','Fern bass','Orchid rayfin'],
  ['Ember koi','Sunburst tench','Honeycomb tang'],
  ['Dusk char','Rosefin carp','Nightfall grouper']
]
for (const [w, water] of WATERS.entries()) {
  assert.equal(water.catalog.length, 6, `${water.name} keeps six catches`)
  assert.deepEqual([...water.catalog].map(f=>f.spot).sort(), [0,0,0,1,1,1], `${water.name} keeps both banks`)
  for (const [i, fish] of water.catalog.entries())
    assert.equal(fish.name, NAMES[i][w], `${water.name} keeps ${NAMES[i][w]} at species ${i}`)
}

const game = await owner(readFileSync(new URL('../web/brightwick.wasm', import.meta.url)))

const WIDTH = 64, HEIGHT = 32, FLOATS = 9

// Fill the pixel centers of each species' side profile on its own normalized
// grid, so scale and colour never count. Shared geometry returns equal masks.
function silhouette({points, indices, box}) {
  const fill = new Uint8Array(WIDTH*HEIGHT)
  const sx = WIDTH/(box.x[1]-box.x[0]), sy = HEIGHT/(box.y[1]-box.y[0])
  const px = p => (p[0]-box.x[0])*sx
  const py = p => (p[1]-box.y[0])*sy
  for (let t=0; t<indices.length; t+=3) {
    const a = points[indices[t]], b = points[indices[t+1]], c = points[indices[t+2]]
    const ax = px(a), ay = py(a), bx = px(b), by = py(b), cx = px(c), cy = py(c)
    const area = (bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
    if (!Number.isFinite(area) || Math.abs(area) < 1e-9) continue
    const [left, right] = [Math.min(ax,bx,cx), Math.max(ax,bx,cx)]
    const [top, bottom] = [Math.min(ay,by,cy), Math.max(ay,by,cy)]
    const first = Math.max(0, Math.floor(left-.5)), last = Math.min(WIDTH-1, Math.ceil(right-.5))
    const start = Math.max(0, Math.floor(top-.5)), stop = Math.min(HEIGHT-1, Math.ceil(bottom-.5))
    for (let r=start; r<=stop; r++) {
      const y = r+.5
      for (let column=first; column<=last; column++) {
        const x = column+.5
        const s1 = (bx-ax)*(y-ay)-(by-ay)*(x-ax)
        const s2 = (cx-bx)*(y-by)-(cy-by)*(x-bx)
        const s3 = (ax-cx)*(y-cy)-(ay-cy)*(x-cx)
        if ((s1>=0 && s2>=0 && s3>=0) || (s1<=0 && s2<=0 && s3<=0)) fill[r*WIDTH+column] = 1
      }
    }
  }
  return fill
}

// One pair of identical-looking catches is one pair too many.
function difference(a, b) {
  let union = 0, shared = 0
  for (let i=0; i<a.length; i++) {
    if (!a[i] && !b[i]) continue
    union++
    if (a[i] && b[i]) shared++
  }
  assert.ok(union > 0, 'a catch leaves a silhouette')
  return 1 - shared/union
}

// A catch keeps a finite, local, 36-byte indexed mesh with a body on both
// flanks. Both flanks carry paired vertices for the eyes and markings.
function inspect({label, mesh}) {
  const {vertices, indices} = mesh
  assert.equal(vertices.length % 36, 0, `${label} uses 36-byte vertices`)
  assert.equal(indices.length % 3, 0, `${label} keeps a triangle list`)
  assert.ok(indices.length >= 120, `${label} keeps a modelled body`)
  const count = vertices.length/36
  const floats = new Float32Array(vertices.buffer, vertices.byteOffset, count*FLOATS)
  const points = [], box = {x:[Infinity,-Infinity],y:[Infinity,-Infinity],z:[Infinity,-Infinity]}
  for (let v=0; v<count; v++) {
    const o = v*FLOATS
    const x = floats[o], y = floats[o+1], z = floats[o+2]
    const normal = Math.hypot(floats[o+3], floats[o+4], floats[o+5])
    assert.ok(Array.from({length:8},(_,k)=>floats[o+k]).every(Number.isFinite),
      `${label} vertex ${v} keeps finite values`)
    assert.ok(Math.abs(x)<.56 && Math.abs(y)<.34 && Math.abs(z)<.21,
      `${label} vertex ${v} stays in local space`)
    assert.ok(normal === 0 || Math.abs(normal-1) < .02, `${label} vertex ${v} keeps a unit normal`)
    assert.ok(floats[o+6] > -.001 && floats[o+6] < 1.001 && floats[o+7] > -.001 && floats[o+7] < 1.001,
      `${label} vertex ${v} keeps clipped UVs`)
    points.push([x,y,z])
    for (const [axis, value] of [['x',x],['y',y],['z',z]]) {
      if (value < box[axis][0]) box[axis][0] = value
      if (value > box[axis][1]) box[axis][1] = value
    }
  }
  for (const index of indices) assert.ok(index < count, `${label} indices stay inside the mesh`)
  const width = box.x[1]-box.x[0], height = box.y[1]-box.y[0], depth = box.z[1]-box.z[0]
  assert.ok(width > 0 && height > 0 && depth > 0, `${label} has width, height and depth`)
  assert.ok(depth >= height*.25, `${label} carries a rounded body, not one flat side`)
  // Sample both flanks independently. Repeated vertices from one eye
  // cannot stand in for a missing pupil on the opposite side.
  const rgb=i=>vertices[36*i+32]*65536+vertices[36*i+33]*256+vertices[36*i+34]
  for(const side of [-1,1]){
    const has=(color,check)=>points.some(([x,y,z],i)=>z*side>0 && rgb(i)===color && check(x,y))
    assert.ok(has(0x1b2030,(x,y)=>x<-.26&&y>0),label+' has a visible eye on each flank')
    if(/bass|anchovy|grouper/.test(label))
      assert.ok(has(0x40263a,(x,y)=>x<-.39&&y<0),label+' has a defined mouth')
    if(label.includes('tang')){
      const cells=points.filter(([x,y,z],i)=>z*side>.04&&rgb(i)===0xce6d1a)
      assert.ok(cells.length>=36,'Honeycomb tang has three six-sided rings per flank')
    }
  }
  if(label.includes('pike'))assert.ok(points.some(([x,y])=>x>.14&&y>.17),'rear dorsal fin')
  if(label.includes('trout'))assert.ok(points.some(([x,y])=>x>.15&&y>.12),'adipose fin')
  if(label.includes('carp'))assert.ok(points.some(([x,y])=>x<-.45&&y<-.13),'carp barbels')
  return {points, indices, box}
}

const shapes = WATERS.flatMap(water => water.catalog.map((fish, index) => {
  const label = `${water.name} ${fish.name}`
  const mesh = game.model(water.family,water.first+index)
  return {label, mask:silhouette(inspect({label,mesh}))}
}))
assert.equal(shapes.length, 18, 'all three waters model every catch')

// Compare every pair of species without colour. A shared silhouette means the
// player cannot tell the catch apart by sight.
const lookalikes = []
for (let a=0; a<shapes.length; a++) {
  for (let b=a+1; b<shapes.length; b++) {
    const apart = difference(shapes[a].mask, shapes[b].mask)
    if (apart < .05) lookalikes.push({a:shapes[a].label, b:shapes[b].label, apart})
  }
}
for (const {a, b, apart} of lookalikes)
  console.log(`✕ ${a} and ${b} differ by ${(apart*100).toFixed(2)}% of their union`)
if (lookalikes.length)
  console.log(`${lookalikes.length} of 153 catch pairs need a distinctive profile`)
assert.equal(lookalikes.length, 0, `lookalike catches: ${lookalikes.length}`)
console.log('All 153 catch silhouettes differ by at least 5% of their union without colour')
