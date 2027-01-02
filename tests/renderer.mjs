import './visibility.mjs'
import assert from 'node:assert/strict'
import {owner} from '../web/runtime.js'
import {readFileSync} from 'node:fs'

const engine=await owner(readFileSync('web/brightwick.wasm'))
const input=[0,0,0,1,16/9,2.55,0]
const first=engine.frame(input,0,1)
const {scene,vertices,indices}=first
const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.length)
const ownerByVertex=new Int8Array(vertices.length/36).fill(-1)
const materials = new Set()
for(let i=0;i<vertices.length;i+=36) {
  for(let lane=0;lane<32;lane+=4) assert.ok(Number.isFinite(data.getFloat32(i+lane,true)))
  materials.add(data.getUint8(i+35))
}
assert.deepEqual(materials, new Set([...Array.from({length:24}, (_,i)=>i).filter(i=>i!==16),25,27]))
let triangles=0
for(let g=0;g<32;g++){
  const [start,count,offset,n]=scene.slice(g*4,g*4+4)
  assert.ok(start+count<=indices.length)
  assert.equal(count%3,0)
  assert.ok((offset+n)*16<=first.instances.length)
  const joint = g<8 ? 0 : g-7
  for(let i=start;i<start+count;i++) {
    const v=indices[i]
    assert.ok(ownerByVertex[v]===-1 || ownerByVertex[v]===joint,'a vertex cannot use two joint matrices')
    ownerByVertex[v]=joint
    if (data.getUint8(v*36+35)===15) {
      const fringe = data.getFloat32(v*36+28,true) > .5
      assert.equal(fringe,g===1 || g===4,'only woodland groups use the transparent needle swatch')
    }
  }
  triangles+=count*n/3
}
assert.ok(triangles<=99796,'exceeds v1.0.0 full-scene triangle count')
// The last 24 groups share a single indexed draw and a palette of joint transforms.
for(let g=8;g<32;g++) {
  const row=g*4
  assert.equal(scene[row+3],1)
  assert.equal(scene[row+2],scene[34]+g-8)
  assert.equal(scene[row]+scene[row+1],g===31 ? indices.length : scene[row+4])
}
for(let i=0;i<300;i++){
  const d=engine.frame(input,1,.5)
  const used=(d.scene.at(-2)+d.scene.at(-1))*16
  assert.equal(d.instances.length,used)
  assert.ok(d.instances.every(Number.isFinite))
}
console.log(JSON.stringify({triangles,groups:scene.length/4}))

input[3]=0
engine.reset()
input[5]=.94
const normal=engine.frame(input,0,1).camera[13]
input[8]=1
const lifted=engine.frame(input,0,1).camera[13]
assert.ok(lifted-normal>=.24,'landscape touch controls need clear space')

// A diagonal walk from spawn rolls the ball off the plaza, shadow included.
const walk=[1,1,0,0,16/9,1.27,0]
engine.reset()
const ball = (ticks,alpha=1) => {
  const d=engine.frame(walk,ticks,alpha)
  assert.equal(d.scene[23],1,'one rollable snowball')
  const start=d.scene[22]*16
  const t=d.instances.slice(start,start+16)
  const shadow=(d.scene[26]+d.scene[27]-1)*16
  assert.equal(t[12],d.instances[shadow+12])
  assert.equal(t[14],d.instances[shadow+14])
  return t
}
const origin=ball(0)
for(let i=0;i<6;i++) ball(6)
const moved=ball(1)
assert.ok(moved[12]>origin[12] && moved[14]>origin[14])
assert.notDeepEqual(moved.slice(0,12),origin.slice(0,12))
const halfway=ball(0,.5)
assert.ok(halfway[14]>ball(0,0)[14] && halfway[14]<moved[14])
engine.reset()
assert.deepEqual(ball(0),origin)

const lineup = engine.frame([0,0,0,0,16/9,.32,0,1],0,1)
assert.equal(lineup.scene[23],0,'keep the rolling ball out of portrait closeups')
assert.deepEqual(ball(0),origin)

engine.reset()
for(let i=0;i<20;i++) ball(6)
const grown=ball(0)
assert.ok(grown[13]>.4)
const rolled=engine.frame(walk,0,1)
assert.ok(rolled.snowTrail.length>12)
assert.ok(rolled.instances[(rolled.scene[26]+rolled.scene[27]-1)*16]>.85)
engine.reset()
assert.equal(engine.frame(walk,0,1).snowTrail.length,0)

// Every pickup keeps the ball's full radius at that point, even after it grows.
let previous=origin[13]
// Turn south after crossing the paving to stay on fresh snow.
for(let i=0;i<28;i++) {
  if(i===10) walk[0]=0
  const current=ball(6)
  const {snowTrail}=engine.frame(walk,0,1)
  if (current[13]>previous) {
    assert.equal(snowTrail.at(-1),current[13],'pickup width should match the ball diameter')
    previous=current[13]
  }
}
assert.ok(previous>.48)

for(let id=0;id<4;id++){
  engine.select((id+1)%4)
  engine.reset()
  function joints(motion){
    const scene=engine.frame([0,0,motion,0,1.5,1.0,0,-id||-4],0,1)
    return scene.instances.slice(scene.scene[34]*16)
  }
  const rest=joints(0), hello=joints(1)
  for(let i=0;i<24;i++){
    const greeting=i===id*6+1 || i===id*6+3
    assert.equal(rest.slice(i*16,i*16+16).some((n,j)=>n!==hello[i*16+j]),greeting,'speaker nods and waves')
  }
  assert.deepEqual(joints(0),rest)
}
console.log('Only the current speaker nods and waves')

// The same complete object can be in front, overhead or behind the walker.
const {sightlines}=await import('./sightlines.js')
const {frameActivity}=await import('../web/scene.js')
const obstacles=await owner(readFileSync('web/brightwick.wasm'))
const idle=[0,0,0,0,1.6,1.27,0]
function observe(room,items=[],stars=0) {
  obstacles.arrange(room,items,undefined,stars)
  const d=obstacles.frame(idle,0,1)
  const test=sightlines(d)
  return (x,z,yaw,tilt=.22,staged=false)=>{
    frameActivity(d.camera,800,600,[x,1,z],[8,6],{yaw,tilt})
    d.actors.set([x,z],4*d.player)
    d.staged=staged
    return test(d)
  }
}
for(const stars of [0,0x1fffff]) {
  const outside=observe(0,[],stars)
  assert.deepEqual(outside(0,6,0),[2],'the tree blocks the view, including attached awards')
  assert.deepEqual(outside(0,6,Math.PI,1.1),[],'clear view after turning')
  assert.deepEqual(outside(0,6,0,1.4),[],'looking down over the tree')
  assert.deepEqual(outside(0,6,0,.22,true),[],'cinematic poses keep the stage intact')
  assert.deepEqual(outside(0,1,Math.PI),[1],'only the entrance hall crosses the sight line')
  assert.deepEqual(outside(-7,1,Math.PI),[8])
  assert.deepEqual(outside(7,0,Math.PI),[10])
  assert.deepEqual(outside(-13.7,10.55,Math.PI),[0])
  assert.ok(!outside(0,-4,0).some(i=>i===9||i===11),'open gates frame the walk')
  assert.ok(!outside(3,6,0).includes(2),'the tree clears on a sidestep')
}
const inside=observe(2,[{kind:'lamp',x:2,z:1}])
assert.equal(inside(0,1,0).length,0,'floor and rug stay solid')
assert.ok(inside(0,1,Math.PI).length>0,'rear wall blocks the view when looking from behind it')
assert.equal(inside(2,0,0).length,1,'furniture blocks the view independently')
assert.equal(inside(2,2,0).length,0,'an object behind the walker stays solid')
assert.deepEqual(observe(0)(0,6,0),[2],'after returning to the static village')
console.log('Foreground buildings, tree, indoor fixtures and furniture can obstruct the camera independently')


function checkSurfaces(mesh,expected) {
  const tiles=new Set()
  for(let i=35;i<mesh.vertices.length;i+=36) tiles.add(mesh.vertices[i])
  for(const id of expected) assert.ok(tiles.has(id),'missing surface '+id)
}
engine.arrange(4,[])
checkSurfaces(engine.frame(input,0,1),[15,19,25,26])
checkSurfaces(engine.model('camp',0),[28,33])
checkSurfaces(engine.model('camp',4),[28])
checkSurfaces(engine.model('camp',22),[34])
checkSurfaces(engine.model('festival',3),[27])
engine.arrange(9,[])
checkSurfaces(engine.frame(input,0,1),[27,32])
engine.arrange(2,[])
engine.arrange(6,[])
checkSurfaces(engine.frame(input,0,1),[29,30])

engine.arrange(4,[])
engine.arrange(8,[])
checkSurfaces(engine.frame(input,0,1),[5,19,27])
const shader=readFileSync('web/renderer.js','utf8')
assert.match(shader,/room==8\) n=lakeNormal/)
const outdoor=shader.slice(shader.indexOf('float sun=tile==5'),shader.indexOf('if(room==4 && campFire'))
const snow=outdoor.match(/tile==19[^}]*snowLight=mix\(vec3\(([^)]+)\),vec3\(([^)]+)\),sun\*lit\)/)
assert.ok(snow,'snow responds to both shadow and orientation outdoors')
const [shade,sun]=snow.slice(1).map(rgb=>rgb.split(',').map(Number))
assert.ok(shade[2]>shade[0] && sun[0]>sun[1] && sun[1]>sun[2],'cool shade and cream sunlight')
assert.match(outdoor,/tile==22[^}]*mix\(rgb,vec3\(dot/,'mute outdoor paving')
assert.match(shader,/moonRim = joint!=0u .*rim\*rim\*rim\*rim.*surface\.y.*position\.y/,'narrow rim fades towards feet')
assert.ok(outdoor.includes('daylight.y*moonRim'),'moonlight follows the night clock')
await import('./lake-water.mjs')

// Shared tree and shop builders must keep the library's original painted backdrop.
engine.arrange(2,[],0,0,3)
const reading=engine.frame(input,0,1)
const backdrop=new Set()
for(let i=0;i<reading.objects[0];i++)
  backdrop.add(reading.vertices[reading.indices[reading.scene[0]+i]*36+35])
assert.ok(!backdrop.has(25) && !backdrop.has(31),'library trees and roof keep their original materials')

// Room 11 is decorative. The held pose belongs to one renderer, never game state.
const {hearthClock,hearthPulse}=await import('../web/renderer.js')
const media={matches:false}, clock=hearthClock(media)
const drawing={room:11}
assert.equal(clock(drawing,5.5),5.5)
assert.equal(clock({...drawing,photo:{}},7),5.5)
assert.equal(clock({...drawing,still:true},8),5.5)
assert.equal(clock(drawing,9),9)
assert.equal(clock({...drawing,reducedMotion:true},10),0)
media.matches=true
assert.equal(clock(drawing,11),0)
assert.equal(clock({room:4},12),12)
media.matches=false
assert.equal(clock({...drawing,photo:{}},13),13)
assert.equal(clock({...drawing,photo:{}},14),13)
assert.equal(hearthClock(media)(drawing,42),42)
const beds=[-1,0,1]
const phases=beds.map(b=>hearthPulse(0,b))
assert.equal(new Set(phases).size,3)
for(const bed of beds) {
  let low=1,high=-1,prev=hearthPulse(0,bed)
  for(let i=1;i<=600;i++) {
    const p=hearthPulse(i/60,bed)
    assert.ok(Math.abs(p)<=1 && Math.abs(p-prev)<.15)
    low=Math.min(low,p)
    high=Math.max(high,p)
    prev=p
  }
  assert.ok(high-low>1.2)
}
assert.deepEqual(beds.map(b=>hearthPulse(0,b)),phases)
