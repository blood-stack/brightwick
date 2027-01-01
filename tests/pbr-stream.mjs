import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const load=name=>readFileSync('web/pbr-'+name+'.bin')
const tail=load('fleece')
const {decode,priorities,slots,side}=await import('../web/pbr-stream.js')
assert.ok(2*slots*side*side*4*4/3<24*1024*1024)
assert.deepEqual(priorities(new Uint8Array([0,3,1,1,64,3,3,80,0])),[2,0,63])
assert.equal(tail.length,8192+264*264)
assert.throws(()=>decode(tail.subarray(0,8192),new Uint8Array(5)),/size/)
const [base,surface]=decode(tail.subarray(0,8192),tail.subarray(8192))
for(const image of [base,surface])assert.equal(image.length,side*side*4)
const pages=[]
for(let i=0;i<16;i++){
  const bundle=load('yarn-'+i)
  assert.equal(bundle.length,4*264*264)
  for(let j=0;j<4;j++)pages.push(decode(tail.subarray(0,8192),bundle.subarray(j*264*264,(j+1)*264*264)))
}
// Every eight-pixel gutter must exactly duplicate its wrapped neighbour.
for(let i=0;i<64;i++)for(let k=0;k<2;k++){
  const right=pages[(i&56)+((i+1)%8)][k],below=pages[(i+8)%64][k]
  for(let p=0;p<side;p++){
    const start=4*side*p
    assert.deepEqual(pages[i][k].subarray(start+512*4,start+528*4),right.subarray(start,start+16*4))
  }
  assert.deepEqual(pages[i][k].subarray(512*side*4),below.subarray(0,16*side*4))
}
console.log('4K fabric: 64 independently decodable pages, seamless borders, bounded GPU cache and ranked visibility')
