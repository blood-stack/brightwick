import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const frame=(stage=0)=>game.frame([0,0,0,0,1.6,1.27,0,stage],0,1)
function joints({scene,indices,vertices},id){
  return Array.from({length:6},(_,joint)=>{
    const row=32+id*24+joint*4
    const ids=indices.subarray(scene[row],scene[row]+scene[row+1])
    assert.ok(ids.length>0)
    return vertices.slice(Math.min(...ids)*36,(Math.max(...ids)+1)*36)
  })
}

game.arrange(2,[])
let plush
for(const look of [0,1,2,3,4,5]){
  const wear=[look,5-look,look,5-look]
  game.arrange(6,[],wear)
  const before=frame(8),position=game.position()
  const dressed=wear.map((_,id)=>joints(before,id))
  game.arrange(6,[],wear,0,1)
  const lesson=frame(8)
  assert.equal(before.wardrobe,wear[0]+8*wear[1]+64*wear[2]+512*wear[3])
  assert.equal(lesson.wardrobe,before.wardrobe+4096)
  assert.notEqual(lesson.wardrobe,before.wardrobe,'swim changes the renderer wardrobe key')
  assert.ok(lesson.revision>before.revision)
  for(const id of [0,1])assert.deepEqual(joints(lesson,id),dressed[id])
  const swimmers=[2,3].map(id=>joints(lesson,id))
  plush??=swimmers
  assert.deepEqual(swimmers,plush,'same plush bodies in every outfit')
  for(const [id,rig] of swimmers.entries()){
    for(const [joint,mesh] of rig.entries()){
      const bytes=new DataView(mesh.buffer,mesh.byteOffset,mesh.byteLength)
      const colours=new Set()
      let bottom=Infinity,top=-Infinity
      for(let i=0;i<mesh.length;i+=36){
        const y=bytes.getFloat32(i+4,true)
        bottom=Math.min(bottom,y)
        top=Math.max(top,y)
        if(joint===1)continue
        assert.equal(mesh[i+35],0,'no knit material')
        if(!id && !joint)assert.ok(bytes.getFloat32(i+8,true)>=-.19,'smooth seal back without walking rump')
        const colour=bytes.getUint32(i+32,true)
        if(!id || joint===2 || joint===3)assert.equal(colour,id?0x609bd4:0xf0f8e8,'natural plush colour')
        else colours.add(colour)
      }
      if(colours.size){
        assert.ok(colours.has(0x609bd4),'bear fur')
        assert.ok(colours.has(0xe99534) && colours.has(0xffffff),'blue shorts with white pattern on seat and both legs')
      }
      if(joint===1 && id===0)assert.ok(top<.761,'no bucket hat')
      if(joint>=2){
        const end=joint<4 ? (id ? .07 : .06) : (id ? 0 : -.215)
        assert.ok(Math.abs(bottom-end)<.0001,'resting paw or flipper endpoint')
      }
    }
  }
  assert.deepEqual(swimmers[1][1],dressed[3][1])
  assert.deepEqual(swimmers[0][1],dressed[2][1].slice(0,swimmers[0][1].length),'original seal face')
  assert.deepEqual([2,3].map(id=>joints(frame(8),id)),plush,'held swim photo')
  game.arrange(6,[])
  const after=frame()
  assert.equal(after.wardrobe,before.wardrobe)
  assert.deepEqual(wear.map((_,id)=>joints(after,id)),dressed)
  assert.deepEqual(game.position(),position)
}
console.log('🧸 Swim-only plush joints, adult outfits and wardrobe restoration passed')
for(const bad of [-1,6,7,1.5,'3',null,undefined]){
  assert.throws(()=>game.arrange(6,[],[0,0,0,bad]),/Unknown outfit/)
}

for(const room of [2,12,7,17])game.arrange(room,[])
const outfits=[4,2,5,3]
game.arrange(17,[],outfits)
const normal=frame()
const dressed=outfits.map((_,id)=>joints(normal,id))
game.arrange(17,[],outfits,0,1)
const bath=frame(8)
assert.notEqual(bath.wardrobe,normal.wardrobe,'bath changes the renderer wardrobe key')
assert.notEqual(bath.wardrobe,normal.wardrobe+4096,'bath cannot reuse pool shorts')
for(const id of [0,1])assert.deepEqual(joints(bath,id),dressed[id])
for(const [joint,mesh] of joints(bath,2).entries()){
  const pool=plush[0][joint]
  if(joint!==1)assert.deepEqual(mesh,pool)
  else {
    // Eight crown rings change, and the next ring shares their normals.
    assert.equal(mesh.length,pool.length)
    const firstUnchanged=9*21*36
    assert.deepEqual(mesh.subarray(firstUnchanged),pool.subarray(firstUnchanged),'Town cheeks, eyes and nose')
  }
}
for(const [joint,mesh] of joints(bath,3).entries()){
  if(joint>=4 || joint===0){
    const bytes=new DataView(mesh.buffer,mesh.byteOffset,mesh.byteLength)
    for(let i=32;i<mesh.length;i+=36)assert.equal(bytes.getUint32(i,true),0x609bd4,'only fur in the tub')
  }else assert.deepEqual(mesh,plush[1][joint])
}
game.arrange(17,[])
const after=frame()
assert.deepEqual(outfits.map((_,id)=>joints(after,id)),dressed)
