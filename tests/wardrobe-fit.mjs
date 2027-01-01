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
for(let i=0;i<40;i++)
  assert.ok(vertices(i).every(v=>v.tag===255),'Baked UVs required: '+i)
for(const i of [10,11,12,13,14,15,16,18,19,30,31,32,33,34,35,36,37,38,39]){
  const body=vertices(i)
  const width=Math.max(...body.map(v=>v.x))
  assert.ok(width<=(i%20<15?300:235),'Torso must fit inside the arm pivots plus sleeve clearance: '+i)
}
for(const i of [0,1,2,4]) assert.ok(vertices(i).every(v=>Math.abs(v.z)<=240),'Keep hoods and bags close to the spine: '+i)
// The plush shells should meet the original knit at each of the 21 rings.
for(const i of [10,11,12,13,14,15,16,18,19,30,31,32,33,34,35,36,37,38,39]){
  const name=i%20<15?'filippe':'harry'
  const profiles=readFileSync('brightwickcore/family_profiles.blood','utf8')
  const rows=JSON.parse(profiles.split('fn '+name+'_knit()')[1].split('{')[1].split('}')[0])
  const body=vertices(i)
  assert.equal(Math.min(...body.map(v=>v.y)),rows.at(-1)[0],name+' hem')
  for(const y of new Set(body.map(v=>v.y))){
    const j=Math.max(1,rows.findIndex(r=>r[0]<=y))
    const a=rows[j-1], b=rows[j], t=(a[0]-y)/(a[0]-b[0])
    const section=body.filter(v=>v.y===y)
    for(const [axis,col] of [['x',2],['z',3]]){
      const radius=axis==='x'?Math.max(...section.map(v=>v.x)):
        (Math.max(...section.map(v=>v.z))-Math.min(...section.map(v=>v.z)))/2
      assert.ok(Math.abs(radius-(a[col]+(b[col]-a[col])*t))<=4,name+' '+axis+' at '+y)
    }
  }
}
for(const [i,width] of [[0,345],[1,354],[3,339],[4,345],[6,309]])
  assert.ok(vertices(i).every(v=>v.x<=width),'Oversized sleeve or leg '+i)
// No floating source sleeves below the native waving arm.
assert.ok(vertices(29).every(v=>v.x<=224),'Mignonette sleeves must follow the arm rig')
for(let i=20;i<30;i++){
  const panel=vertices(i)
  assert.ok(panel.length>0 && Math.min(...panel.map(v=>v.y))>=130,'Shoe clearance '+i)
}
