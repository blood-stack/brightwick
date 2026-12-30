import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'

const wasm=readFileSync('web/fluid.wasm')
assert.equal(createHash('sha256').update(wasm).digest('hex'),'8ad666363942db4773267d183b9c12ec6dc11fbb2f6ef12dc2409477f06a8423')
assert.match(readFileSync('web/LICENSE-blood.txt','utf8'),/Copyright \(c\) 2026 Anomaly/)
const {airlock,poolWater}=await import('../web/pool-water.js')
const module=await WebAssembly.compile(wasm)
const simulate=()=>airlock(new WebAssembly.Instance(module).exports)
const swimmers=[{x:0,z:-3.5,vx:2,vz:1},{x:-1,z:-3,vx:-1,vz:0}]
const impacts=[{x:0,z:-3.5,power:1,age:0}]
const sample=simulate()
const first=sample(0,swimmers,impacts).slice()
assert.equal(first.length,224*104*4)
assert.ok(first.some((v,i)=>i%4===3&&v>0))
assert.equal(sample(.01,swimmers,impacts),null,'no redundant upload between ticks')
assert.notDeepEqual(first,simulate()(0,swimmers,[]),'splash impulse reaches the fluid')
assert.notDeepEqual(first,simulate()(0,[],impacts),'swimming stirs the fluid')
assert.notDeepEqual(sample(10,swimmers,[]),first)
assert.deepEqual(sample(0,swimmers,impacts),first,'replay resets particles')

const quiet=simulate(),stirred=simulate()
quiet(0,[],[])
stirred(0,[],[])
const between=[{...impacts[0],age:.01}]
assert.notDeepEqual(stirred(.034,[],between),quiet(.034,[],[]),'a contact between simulation ticks must stir the next step')

let unit=1,loads=0,uploads=0,disposed=0
const uniforms={}
const gl={
  TEXTURE1:1,TEXTURE5:5,createTexture:()=>({}),deleteTexture:()=>disposed++,
  activeTexture:n=>unit=n,bindTexture(){assert.equal(unit,5)},texParameteri(){},texStorage2D(){},
  texSubImage2D(...args){assert.equal(unit,5);assert.equal(args.at(-1).length,first.length);uploads++},
  getUniformLocation:(_,name)=>name,uniform1f:(k,v)=>uniforms[k]=v,uniform1i:(k,v)=>uniforms[k]=v,
  uniform4fv:(k,v)=>uniforms[k]=Array.from(v)
}
const original=globalThis.fetch
try{
  globalThis.fetch=async url=>{
    assert.ok(url.pathname.endsWith('/fluid.wasm'))
    loads++
    return new Response(wasm)
  }
  const pool=poolWater(gl,{})
  const scene={time:.1,swimmers,impacts}
  pool.draw({swimWater:{...scene,reduced:true}},1)
  pool.draw({swimWater:{...scene,time:15}},2)
  assert.equal(loads,0)
  pool.draw({swimWater:scene},3)
  assert.equal(loads,1)
  assert.equal(uniforms.poolWet,0)
  assert.deepEqual(uniforms['splashes[0]'].slice(0,4),[0,-3.5,0,1])
  for(let i=0;i<80&&!uploads;i++){
    await new Promise(resolve=>setTimeout(resolve,5))
    pool.draw({swimWater:scene},4)
  }
  assert.equal(uploads,1)
  assert.equal(unit,1)
  assert.equal(uniforms.poolWet,1)
  pool.draw({swimWater:scene,photo:{}},5)
  assert.equal(uniforms.poolWet,0)
  assert.equal(uniforms.poolTime,15)
  pool.draw({},6)
  assert.equal(uniforms.splashCount,0)
  pool.dispose()
  assert.equal(disposed,1)
}finally{globalThis.fetch=original}

const engine=await owner(readFileSync('web/brightwick.wasm'))
engine.arrange(2,[])
engine.arrange(6,[])
const {vertices}=engine.frame([0,0,0,0,1.6,1,0],0,1)
const water=new Set()
for(let i=0;i<vertices.length;i+=36)if(vertices[i+35]===5)water.add(Buffer.from(vertices.slice(i+32,i+35)).toString('hex'))
assert.ok(water.has('39b9c8')&&water.has('79ded8'),'both pool depths use the water material')
console.log('🌊 Pool simulation, contacts, replay, fallback, texture state and both water depths passed')
