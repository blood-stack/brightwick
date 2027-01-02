import {sightlines} from './sightlines.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {open,dance,emotes,focus} from '../web/emotes.js'

assert.equal(emotes.length,7)
assert.equal(emotes[6].name,'Break')
const beat=60000/124
assert.equal(emotes[6].duration,48*beat)
assert.equal(emotes[6].cue,34*beat)
const breakTime=t=>t<=14350?t/14350*34*beat:(34+(t-14350)/5650*14)*beat
assert.equal(new Set(emotes.map(e=>e.name)).size,7)

class Element {
  children=[]
  dataset={}
  style={}
  ownerDocument={createElement:()=>new Element()}
  append(...nodes){this.children.push(...nodes)}
  replaceChildren(...nodes){this.children=nodes}
  setAttribute(name,value){this[name]=value}
  focus(){this.onfocus?.()}
  getBoundingClientRect(){return {left:0,top:0,width:300,height:300}}
  setPointerCapture(){}
}
function wheel(reducedMotion=false){
  const root=new Element(), picks=[]
  const session=open({root,reducedMotion,perform:i=>picks.push(i)})
  const [ring]=root.children
  assert.deepEqual(ring.children.map(e=>e.dataset.emote),['0','1','2','3','4','5','6'])
  return {session,ring,picks}
}
for(let i=0;i<emotes.length;i++){
  const {session,ring,picks}=wheel()
  assert.ok(ring.children[i]['aria-label'].includes(emotes[i].name))
  session.key({code:'Digit'+(i+1)})
  assert.deepEqual(picks,[i])
}
{
  const {session,picks}=wheel()
  session.key({code:'ArrowLeft'})
  session.key({code:'Enter'})
  assert.deepEqual(picks,[6])
}
{
  const {ring,picks}=wheel()
  const pointer=(clientX,clientY)=>({clientX,clientY,pointerId:1,button:0,target:ring})
  ring.onpointerdown(pointer(150,45))
  ring.onpointerup(pointer(150,150))
  assert.deepEqual(picks,[])
  ring.onpointerdown(pointer(150,45))
  ring.onpointermove(pointer(198,248))
  ring.onpointerup(pointer(198,248))
  assert.deepEqual(picks,[3])
}

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const intro=[0,0,0,0,1.6,1.27,0,7]
for(let actor=0;actor<4;actor++){
  game.select(actor)
  game.reset()
  const f=game.frame(intro,0,1)
  const visible=sightlines(f)
  for(const t of [-1,420,13000]) {
    focus(f,390,844,t)
    assert.equal(visible(f).includes(3),false,'shift the close-up clear of the tree at spawn')
  }
  const hop=t=>{
    const f=game.frame(intro,0,1)
    dance(f,2,t)
    const at=f.scene[34]*16+actor*96
    return f.instances.slice(at,at+16)
  }
  assert.ok(hop(400)[12]-hop(1200)[12]>.10,'skip to opposite sides on consecutive leaps')
  assert.ok(hop(8400)[0]<-.98,'a full in-air spin on the rocket jump')
  assert.ok(hop(9000)[0]>.98,'face front again after landing')
}
game.select(0)
game.reset()
for(const reduced of [false,true]){
  const {session,picks}=wheel(reduced)
  const preview=now=>{
    session.frame?.(now)
    const f=game.frame(intro,0,1)
    session.view(f,320,568)
    const at=f.scene[34]*16
    return f.instances.slice(at,at+96)
  }
  const a=preview(500)
  if(reduced)assert.deepEqual(preview(750),a,'still preview with reduced motion')
  else assert.notDeepEqual(preview(750),a,'animate the real walker inside the wheel')
  const poses=new Set([a.join()])
  for(let i=1;i<emotes.length;i++) {
    session.key({code:'ArrowRight'})
    poses.add(preview(750+i*100).join())
  }
  assert.equal(poses.size,7,'each highlighted dance has its own preview')
  assert.deepEqual(picks,[],'looking at moves never commits one')
  session.dispose()
}
// A switch between fixed ticks starts on the new walker's current step.
game.frame([0,0,0,0,1.6,1.27,0],1,1)
game.select(1)
const helenAt=alpha=>game.frame([0,0,0,0,1.6,1.27,0],0,alpha).actors.slice(4,6)
assert.deepEqual(helenAt(0),helenAt(1),'finish the last autonomous step on selection')
for(let id=0;id<4;id++){
  game.select(id)
  game.reset()
  const walk=[1,0,0,0,1.6,1.27,0]
  const original=game.frame(walk,4,1).actors.slice()
  assert.notEqual(original[id*4+2],0)
  const posed=game.frame([0,0,0,0,1.6,1.27,0,7],0,1).actors.slice()
  const expected=original.slice()
  expected[id*4+2]=expected[id*4+3]=0
  assert.deepEqual(posed,expected,'face the wheel where the walker stands')
  assert.deepEqual(game.frame(walk,0,1).actors,original,'restore the walking direction')
}
for(let look=0;look<6;look++){
  game.arrange(0,[],Array(4).fill(look))
  for(let id=0;id<4;id++){
    game.select(id)
    const fresh=()=>game.frame([1.5,2,0,1.3,1,1,0,6],0,0)
    fresh() // Wasm emits all scenery on its first frame, then culls invisible instances.
    const frame=fresh(), start=frame.scene[34]*16+96*id
    const original=frame.instances.slice(), actors=frame.actors.slice()
    // The seal rests on its belly. The other three balance on their soles.
    const xyz=new Float32Array(frame.vertices.buffer,frame.vertices.byteOffset,frame.vertices.length/4)
    const contacts=(id===2?[0]:[4,5]).map(j=>{
      const k=(8+6*id+j)*4
      const first=frame.scene[k], count=frame.scene[k+1]
      const points=[...new Set(frame.indices.subarray(first,first+count))]
      const at=start+j*16+1
      return m=>Math.min(...points.map(v=>m[at]*xyz[v*9]+m[at+4]*xyz[v*9+1]+m[at+8]*xyz[v*9+2]+m[at+12]))
    })
    const poses=new Set()
    for(let i=0;i<6;i++){
      const duration=emotes[i].duration
      assert.ok(duration>=8000 && duration<=14000)
      for(const t of [431,950,1560,2320,...Array.from({length:97},(_,k)=>k*duration/96)]){
        const f=fresh()
        assert.equal(dance(f,i,t),true)
        assert.deepEqual(f.actors,actors)
        assert.deepEqual(f.instances.subarray(0,start),original.subarray(0,start))
        assert.deepEqual(f.instances.subarray(start+96),original.subarray(start+96))
        const floor=Math.min(...contacts.map(low=>low(f.instances)))
        assert.ok(floor>-.001,`Walker ${id}, move ${i}, t=${t}, floor ${floor}`)
        if(i!==2 && i!==3) assert.ok(floor<.002)
        else if(t===431) assert.ok(floor>.05)
        if(t===431) poses.add(f.instances.slice(start,start+96).join())
        for(let j=start;j<start+96;j+=16){
          const m=f.instances.subarray(j,j+16)
          assert.ok(m.every(Number.isFinite))
          for(let a=0;a<12;a+=4) for(let b=0;b<12;b+=4){
            const dot=m[a]*m[b]+m[a+1]*m[b+1]+m[a+2]*m[b+2]
            assert.ok(Math.abs(dot-Number(a===b))<1e-5)
          }
        }
      }
      const pose=(t,reduced=false)=>{
        const f=fresh()
        assert.ok(dance(f,i,t,reduced))
        return f.instances.slice(start,start+96)
      }
      const phrases=[0,1,2,3].map(k=>pose(k*duration/4+431))
      for(const [n,a] of phrases.entries()) for(const b of phrases.slice(n+1)){
        assert.ok(a.some((v,j)=>Math.abs(v-b[j])>.12),`Similar phrases for ${id} in ${i}`)
      }
      assert.deepEqual(pose(431),pose(duration*1000+431))
      const seam=pose(duration)
      for(const t of [duration-1,duration+1]) assert.ok(pose(t).every((v,j)=>Math.abs(v-seam[j])<.012))
      const reduced=pose(400,true)
      assert.deepEqual(reduced.subarray(0,16),original.subarray(start,start+16))
      assert.deepEqual(pose(3600000,true),reduced)
      assert.deepEqual(fresh().instances,original)
    }
    for(const reduced of [false,true]){
      const shot=t=>{
        const f=fresh()
        focus(f,320,568,t,reduced)
        return f.camera.slice()
      }
      const close=shot(500)
      for(const t of [...emotes.map(e=>e.duration),3600000]) assert.deepEqual(shot(t),close)
    }
    assert.equal(poses.size,6)
  }
}
console.log('🌟 Seven wheel entries and six original routines passed')

const {breakKeys,breakdance}=await import('../web/emotes.js')
const {looks}=await import('../web/boutique.js')
assert.equal(breakKeys.length,107)
for(const [i,move] of emotes.entries()){
  const {ring,session,picks}=wheel()
  assert.equal(session.key({code:'Digit8'}),false)
  const a=i*2*Math.PI/emotes.length
  const p={pointerId:1,button:0,clientX:150+110*Math.sin(a),clientY:150-110*Math.cos(a)}
  ring.onpointerdown(p)
  ring.onpointercancel(p)
  ring.onpointerup(p)
  assert.deepEqual(picks,[])
  ring.onpointerdown(p)
  ring.onpointerup(p)
  assert.deepEqual(picks,[i],move.name)
}
{
  const {session,picks}=wheel()
  session.key({code:'ArrowUp'})
  session.key({code:'ArrowRight'})
  session.key({code:'Enter'})
  assert.deepEqual(picks,[0])
}

// Read the indexed Wasm meshes independently of the dance's cache.
const dressed=await owner(...['brightwick.wasm','openvfx.bin','wardrobe.bin'].map(name=>
  readFileSync(new URL('../web/'+name,import.meta.url))))
const frame=()=>dressed.frame(intro,0,1)
for(const [id,names] of looks.entries()){
  dressed.select(id)
  dressed.reset()
  for(const outfit of names.keys()){
    dressed.arrange(0,[],Array(4).fill(outfit))
    const f=frame(),start=f.scene[34]*16+id*96
    const xyz=new Float32Array(f.vertices.buffer,f.vertices.byteOffset,f.vertices.length/4)
    for(const t of [0,1130,5500,6230,8270,9800,11430,11920,12430,13260,13940,14350,14600,15690,16570,17030,18340,19410,19760,20000]){
      const {measured,contact}=breakdance(f,breakTime(t))
      assert.ok(measured,names[outfit])
      if(t===14350)assert.equal(contact,id===2?0:2,names[outfit])
      const m=f.instances
      let min=Infinity
      for(let j=0;j<6;j++){
        const r=32+id*24+j*4,k=start+j*16
        for(let i=f.scene[r],end=i+f.scene[r+1];i<end;i++){
          const v=f.indices[i]*9
          min=Math.min(min,xyz[v]*m[k+1]+xyz[v+1]*m[k+5]+xyz[v+2]*m[k+9]+m[k+13])
        }
      }
      assert.ok(min>.0155 && min<.16,names[outfit]+' '+t+' '+min)
    }
  }
}
console.log('🪩 Break clears the plaza in all 76 outfits')
{
  const {session}=wheel()
  session.key({code:'ArrowLeft'})
  const f=frame()
  session.view(f,390,844)
  assert.equal(f.soloPreview,true,'keep the inverted silhouette clear of nearby walkers')
}
dressed.select(1)
dressed.arrange(1,[],[0,6,0,0])
assert.ok(dressed.resume({room:1,x:4.3,z:1.7,yaw:0}))
for(const ms of [12430,14350,16570]){
  const f=frame()
  const xyz=new Float32Array(f.vertices.buffer,f.vertices.byteOffset,f.vertices.length/4)
  dance(f,6,breakTime(ms))
  const m=f.instances,k=f.scene[34]*16+96
  let right=-Infinity
  for(let j=0;j<6;j++){
    const row=56+4*j,a=k+16*j
    for(let i=f.scene[row],end=i+f.scene[row+1];i<end;i++){
      const v=f.indices[i]*9
      right=Math.max(right,m[a]*xyz[v]+m[a+4]*xyz[v+1]+m[a+8]*xyz[v+2]+m[a+12])
    }
  }
  assert.ok(right<4.88,'clear the greenhouse wall')
  assert.ok(Math.abs(dressed.position().x-4.3)<1e-5)
}
