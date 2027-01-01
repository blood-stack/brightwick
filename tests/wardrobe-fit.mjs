import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const pack=readFileSync('web/wardrobe.bin')
function vertices(i){
  const list=[]
  for(let j=i*6;j<i*6+6;j++){
    const start=pack.readUInt32LE(4*j)
    for(let k=0;k<pack.readUInt32LE(start);k++){
      const v=start+8+k*16
      list.push({x:Math.abs(pack.readInt16LE(v)),y:pack.readInt16LE(v+2),z:pack.readInt16LE(v+4),tag:pack[v+15]})
    }
  }
  return list
}
for(const i of [10,11,12]) assert.ok(Math.max(...vertices(i).map(v=>v.x))<=390,'Sleeves must end near flippers: '+i)
for(const i of [4,6]) assert.ok(Math.min(...vertices(i).map(v=>v.y))>=120,'One pair of shoes: '+i)
assert.ok(Math.max(...vertices(18).map(v=>v.x))<330,'Sunbreak must clear paws')
console.log('Fitted sleeves, paws and single shoes')
for(let i=0;i<20;i++)
  assert.ok(vertices(i).every(v=>v.tag===255),'Baked UVs required: '+i)
for(const i of [10,11,12,13,14,15,16,18,19]){
  const body=vertices(i)
  const width=Math.max(...body.map(v=>v.x))
  assert.ok(width<=(i<15?300:235),'Torso must fit inside the arm pivots plus sleeve clearance: '+i)
}
for(const i of [0,1,2,4]) assert.ok(vertices(i).every(v=>Math.abs(v.z)<=240),'Keep hoods and bags close to the spine: '+i)
