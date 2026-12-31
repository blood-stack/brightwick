import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'

const wasm=readFileSync('web/fluid.wasm')
assert.equal(createHash('sha256').update(wasm).digest('hex'),'8ad666363942db4773267d183b9c12ec6dc11fbb2f6ef12dc2409477f06a8423')
assert.match(readFileSync('web/LICENSE-blood.txt','utf8'),/Copyright \(c\) 2026 Anomaly/)
const {airlock,lakeWater}=await import('../web/lake-water.js')
const module=await WebAssembly.compile(wasm)
const simulate=()=>airlock(new WebAssembly.Instance(module).exports)
const impacts=[{x:0,z:-4.4,power:1,at:0}]
const sample=simulate()
const first=sample(0,impacts).slice()
assert.equal(first.length,320*136*4)
assert.ok(first.slice(320*104*4).some((v,i)=>i%4===3&&v>0),'field covers the near shore')
assert.equal(sample(.01,impacts),null,'no redundant upload between ticks')
assert.notDeepEqual(first,simulate()(0,[]),'splash impulse reaches the fluid')
assert.notDeepEqual(sample(10,[]),first)
assert.deepEqual(sample(0,impacts),first,'replay resets particles')

const quiet=simulate(),stirred=simulate()
quiet(2,[])
stirred(2,[])
assert.notDeepEqual(stirred(2.034,[{...impacts[0],at:2.01}]),quiet(2.034,[]),'absolute hit between ticks')
const sim=new WebAssembly.Instance(module).exports
const calm=airlock({...sim,airlock_flow(){}})
assert.notDeepEqual(simulate()(1,[]),calm(1,[]),'wind stirs the field')

let unit=1,loads=0,uploads=0,disposed=0
const uniforms={}
const gl={
  TEXTURE1:1,TEXTURE4:4,createTexture:()=>({}),deleteTexture:()=>disposed++,
  activeTexture:n=>unit=n,bindTexture(){assert.equal(unit,4)},texParameteri(){},texStorage2D(){},
  texSubImage2D(...args){assert.equal(unit,4);assert.equal(args.at(-1).length,first.length);uploads++},
  getUniformLocation:(_,name)=>name,uniform1f:(k,v)=>uniforms[k]=v,uniform1i:(k,v)=>uniforms[k]=v,
  uniform4fv:(k,v)=>uniforms[k]=Array.from(v)
}
const original=globalThis.fetch,media=globalThis.matchMedia,warn=console.warn
const motion={matches:false}
try{
  globalThis.fetch=async url=>{
    assert.ok(url.pathname.endsWith('/fluid.wasm'))
    loads++
    return new Response(wasm)
  }
  globalThis.matchMedia=()=>motion
  const lake=lakeWater(gl,{})
  const scene={time:0,impacts}
  lake.draw({lakeWater:{...scene,reduced:true}},1)
  lake.draw({lakeWater:scene},2,5)
  lake.draw({},2)
  assert.equal(loads,0)
  lake.draw({lakeWater:scene},3)
  assert.equal(loads,1)
  assert.equal(uniforms.lakeWet,0)
  assert.deepEqual(uniforms['lakeSplashes[0]'].slice(0,4),[0,Math.fround(-4.4),0,1])
  for(let i=0;i<80&&!uploads;i++){
    await new Promise(resolve=>setTimeout(resolve,5))
    lake.draw({lakeWater:scene},4)
  }
  assert.equal(uploads,1)
  assert.equal(unit,1)
  assert.equal(uniforms.lakeMap,4)
  assert.equal(uniforms.lakeSplashCount,1)
  assert.equal(uniforms.lakeWet,1)
  lake.draw({lakeWater:scene,photo:{}},5)
  assert.equal(uniforms.lakeWet,0)
  assert.equal(uniforms.lakeTime,15)
  motion.matches=true
  lake.draw({lakeWater:{...scene,time:1}},6)
  assert.equal(uniforms.lakeTime,15)
  assert.equal(uniforms.lakeSplashCount,0)
  motion.matches=false
  lake.draw({lakeWater:{...scene,time:1}},6,5)
  assert.equal(uniforms.lakeWet,0)
  assert.equal(uploads,1)
  lake.draw({},6)
  assert.equal(uniforms.lakeSplashCount,0)
  lake.dispose()
  assert.equal(disposed,1)
  let warning
  console.warn=message=>warning=message
  globalThis.fetch=async()=>{loads++;return new Response(null,{status:404})}
  const fallback=lakeWater(gl,{})
  fallback.draw({lakeWater:scene},7)
  await new Promise(resolve=>setImmediate(resolve))
  fallback.draw({lakeWater:scene},8)
  assert.equal(warning,'Using lake ripples only')
  assert.equal(loads,2)
  assert.equal(uniforms.lakeWet,0)
  assert.equal(uploads,1)
}finally{
  globalThis.fetch=original
  console.warn=warn
  if(media)globalThis.matchMedia=media
  else delete globalThis.matchMedia
}

const engine=await owner(readFileSync('web/brightwick.wasm'))
engine.arrange(4,[])
engine.arrange(8,[])
const {vertices}=engine.frame([0,0,0,0,1.6,1,0],0,1)
const water=new Set()
for(let i=0;i<vertices.length;i+=36)if(vertices[i+35]===5)water.add(Buffer.from(vertices.slice(i+32,i+35)).toString('hex'))
assert.ok(water.has('236884')&&water.has('367f93'),'both lake colors use the water material')
console.log('🌊 Lake simulation, wind, casts, replay, fallback, texture state and Star Lake water passed')
