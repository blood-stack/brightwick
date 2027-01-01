// Compare the archived release and the working renderer in separate cold contexts.
const {chromium}=require('playwright-core')
const {execFileSync}=require('node:child_process')
const {readFileSync,mkdirSync,writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const folder='captures/pbr'
const [original,current,duration='60',repeats='3']=process.argv.slice(2)
const log=(...args)=>console.error(process.env.CLI_PLAIN?'':'🧵',...args)

async function stage(){
  performance.clearResourceTimings()
  const start=performance.now()
  const {owner}=await import('./runtime.js'),{renderer,wardrobeSheet}=await import('./renderer.js')
  const {gather}=await import('./emote-friends.js')
  const load=async path=>new Uint8Array(await(await fetch(path)).arrayBuffer())
  const [wasm,models,clothes,sheet]=await Promise.all([load('brightwick.wasm'),load('openvfx.bin'),load('wardrobe.bin'),wardrobeSheet()])
  const engine=await owner(wasm,models,clothes)
  engine.arrange(0,[],[9,10,9,9])
  const canvas=document.querySelector('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true})
  const input=[0,0,0,0,16/9,1,0,8]
  const frame=(angle=0)=>{
    const data=engine.frame(input,0,1)
    gather(data,3000,1280,720,undefined,angle)
    return data
  }
  const gpu=renderer(gl,frame(),false,sheet)
  const wait=()=>new Promise(requestAnimationFrame)
  const image=new Image()
  image.src='world-textures.jpg'
  await Promise.all([image.decode(),gpu.prepareCloth?.()])
  await wait()
  const pixel=new Uint8Array(4)
  const draw=(i,level=0,time=i/60,day=0)=>{
    const state=frame(.23*Math.sin(i*.009))
    state.lightSeconds=day
    return gpu.draw(state,time,level,true)
  }
  draw(0)
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  const loadMs=performance.now()-start
  const rendererName=gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  const samples=gl.getParameter(gl.SAMPLES)
  window.run=async seconds=>{
    const dt=[],gpuMs=[],cpu=[]
    let calls=0,triangles=0
    const end=performance.now()+seconds*1000
    let prior=await wait()
    for(let i=0;performance.now()<end;i++){
      const t=performance.now()
      const stats=draw(i,0,(t-start)/1000)
      cpu.push(performance.now()-t)
      calls=Math.max(calls,stats.calls)
      triangles=Math.max(triangles,stats.triangles)
      if(stats.gpuMs!==null)gpuMs.push(stats.gpuMs)
      const now=await wait()
      dt.push(now-prior)
      prior=now
    }
    if(gl.getError())throw Error('WebGL frame error')
    const percentile=(a,q)=>a.length?a.sort((x,y)=>x-y)[Math.ceil(a.length*q)-1]:null
    const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
    const entries=performance.getEntriesByType('resource')
    return {rendererName,samples,loadMs,frames:dt.length,fps:1000/avg(dt),
      medianMs:percentile(dt,.5),p95Ms:percentile(dt,.95),
      low1:1000/avg(dt.slice(-Math.ceil(dt.length*.01))),
      submitP95:percentile(cpu,.95),gpuP95:percentile(gpuMs,.95),gpuSamples:gpuMs.length,calls,triangles,
      assets:entries.reduce((a,e)=>a+e.encodedBodySize,0),heap:performance.memory?.usedJSHeapSize,
      cloth:gpu.clothStats??null, browser:navigator.userAgent}
  }
  window.still=async day=>{
    const state=frame()
    state.lightSeconds=day
    for(let i=0;i<24;i++){
      gpu.draw(state,6+i/60,0)
      await wait()
    }
    gpu.draw(state,7,0)
    if(gl.getError())throw Error('Screenshot WebGL error')
    return canvas.toDataURL().split(',')[1]
  }
  return {rendererName,loadMs,samples}
}

async function main(){
  assert.ok(Number(duration)>0 && Number(repeats)>0)
  mkdirSync(folder,{recursive:true})
  for(const url of [original,current]){
    for(const file of ['brightwick.wasm','wardrobe.bin','renderer.js','wardrobe.webp','openvfx.bin']){
      const bytes=await(await fetch(new URL(file,url))).arrayBuffer()
      const expected=url===original?execFileSync('git',['show','039d2d0:'+(file.endsWith('wasm')?'deploy/':'web/')+file],{maxBuffer:4<<20}):readFileSync('web/'+file)
      assert.ok(Buffer.from(bytes).equals(expected),'Wrong asset '+url+file)
    }
  }
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--disable-dev-shm-usage','--enable-precise-memory-info']})
  const results=[]
  try{
    for(let round=0;round<Number(repeats);round++){
      const order=round%2?['after','before']:['before','after']
      for(const name of order){
        const page=await browser.newPage({viewport:{width:1280,height:720}})
        const cdp=await page.context().newCDPSession(page)
        await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
        await page.goto(new URL('runtime.js',name==='before'?original:current).href)
        await page.setContent('<canvas width="1280" height="720"></canvas>')
        page.on('console',msg=>{if(msg.type()==='warning')log(msg.text().slice(0,180))})
        log(name,round+1,await page.evaluate(stage))
        await page.evaluate(()=>window.run(5))
        if(!round)for(const day of [0,100,175]){
          const png=await page.evaluate(t=>window.still(t),day)
          writeFileSync(folder+'/'+name+'-'+day+'.png',Buffer.from(png,'base64'))
        }
        const progress=setInterval(()=>log('Measuring',name,round+1),15000)
        let data
        try{data=await page.evaluate(s=>window.run(s),Number(duration))}finally{clearInterval(progress)}
        if(name==='after')assert.ok(data.cloth?.pages>0 && data.cloth.feedback>0,'No visible high-resolution pages')
        results.push({name,round:round+1,...data})
        console.log(JSON.stringify(results.at(-1)))
        writeFileSync(folder+'/timing-'+duration+'.json',JSON.stringify(results,null,2))
        await page.close()
      }
    }
  }finally{await browser.close()}
  for(const day of [0,100,175]){
    execFileSync('convert',[folder+'/before-'+day+'.png',folder+'/after-'+day+'.png','-append',
      '-define','webp:lossless=true',folder+'/pair-'+day+'.webp'])
  }
}
main().catch(e=>{console.error(e);process.exitCode=1})
