import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {looks,restore} from '../web/boutique.js'
import {owner} from '../web/runtime.js'

assert.deepEqual(looks.map(row=>row.length),[19,19,19,19])
assert.deepEqual(restore({wear:[6,7,8,10]}).wear,[6,7,8,10])
const bytes=readFileSync('web/brightwick.wasm')
const pack=readFileSync('web/wardrobe.bin')
await assert.rejects(owner(bytes,null,pack.subarray(0,-4)),/wardrobe/i)
const game=await owner(bytes,null,pack)
const paths=[]
for(let x=-17;x<=17;x++) for(let z=-17;z<=17;z++)
  if(game.allowed(0,x,z)&&paths.length<160) paths.push({x,z,kind:'path',turn:3})
const frame=()=>game.frame([0,0,0,0,16/9,2.55,0],0,1)
function fingerprints({scene,indices,vertices}) {
  return looks.map((_,id)=>{
    const row=32+id*24, hash=createHash('sha256')
    for(const n of indices.subarray(scene[row],scene[row+20]+scene[row+21])){
      assert.ok(n*36<vertices.length)
      hash.update(vertices.subarray(n*36,n*36+36))
    }
    return hash.digest('hex')
  })
}
function kevinHead({scene,indices,vertices}){
  const hash=createHash('sha256')
  for(const n of indices.subarray(scene[36],scene[36]+scene[37]))
    hash.update(vertices.subarray(n*36,n*36+36))
  return hash.digest('hex')
}
const plainHead=kevinHead(frame())
const original=fingerprints(frame())
const worst=[],counts=[]
for(let id=0;id<4;id++){
  const seen=new Set([original[id]])
  for(let look=0;look<=18;look++){
    const wear=[0,0,0,0]
    wear[id]=look
    game.arrange(0,[],wear)
    const data=frame(), hashes=fingerprints(data)
    if(id===0)assert.equal(kevinHead(data),plainHead,'Kevin must be bareheaded in look '+(look+1))
    seen.add(hashes[id])
    hashes[id]=original[id]
    assert.deepEqual(hashes,original)
    const row=32+id*24, n=data.scene[row+20]+data.scene[row+21]-data.scene[row]
    if(n>(counts[id]??0)){counts[id]=n;worst[id]=look}
  }
  assert.equal(seen.size,19)
}
assert.equal(paths.length,160)
const props=[]
for(const z of [-15,15,-11,11,-7,7,-3,3]) for(let x=-15;x<=15;x+=5)
  if(props.length<24 && game.allowed(0,x,z)) props.push({kind:'arch',turn:props.length%4,x,z,color:0xca8040})
assert.equal(props.length,24)
game.arrange(0,props.concat(paths),worst,(1<<21)-1)
const {scene}=frame()
const total=scene.reduce((t,n,i)=>i%4===1?t+n*scene[i+2]/3:t,0)
assert.ok(total<=99796,String(total))
const mixed=[15,16,17,18]
game.arrange(2,[])
game.arrange(6,[],mixed)
const before=fingerprints(frame())
game.arrange(6,[],mixed,0,1)
const swim=fingerprints(frame())
assert.deepEqual(before.slice(0,2),swim.slice(0,2))
for(const i of [2,3]) assert.notEqual(before[i],swim[i])
game.arrange(6,[],mixed)
assert.deepEqual(fingerprints(frame()),before)
for(const room of [2,12,7,17]) game.arrange(room,[],mixed)
const ordinary=fingerprints(frame())
game.arrange(17,[],mixed,0,1)
const bath=fingerprints(frame())
assert.deepEqual(ordinary.slice(0,2),bath.slice(0,2))
for(const i of [2,3]) assert.notEqual(ordinary[i],bath[i])
game.arrange(17,[],mixed)
assert.deepEqual(fingerprints(frame()),ordinary)
console.log('40 imported outfits, independent joints, swim restoration, worst courtyard',total)
