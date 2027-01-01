// Compare the real mirror with and without the material on identical meshes.
const {chromium}=require('playwright-core')
const {readFileSync}=require('node:fs')
const assert=require('node:assert/strict')

async function check(){
  const url=new URL(process.argv[2])
  for(const name of ['pbr-cloth.js','pbr-stream.js','pbr-fleece.bin','renderer.js','wardrobe.bin','wardrobe.webp','brightwick.wasm']){
    const bytes=await (await fetch(new URL(name,url))).arrayBuffer()
    assert.ok(Buffer.from(bytes).equals(readFileSync('web/'+name)),'Wrong build for '+name)
  }
  const browser=process.env.PBR_CDP
    ?await chromium.connectOverCDP(process.env.PBR_CDP)
    :await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    const page=await browser.newPage()
    await page.goto(new URL('runtime.js',url).href)
    await page.setContent('<canvas width="384" height="384"></canvas>')
    const results=await page.evaluate(async()=>{
      const {owner}=await import('./runtime.js'),{renderer,wardrobeSheet}=await import('./renderer.js')
      const get=async name=>new Uint8Array(await (await fetch(name)).arrayBuffer())
      const engine=await owner(await get('brightwick.wasm'),null,await get('wardrobe.bin'))
      const frame=()=>engine.frame([0,0,0,0,1.5,1.27,0],0,1)
      const gl=document.querySelector('canvas').getContext('webgl2')

      // Disable the shader selector only. Keep the same fit, atlas, camera and geometry.
      let disabled=false
      const uniform=gl.uniform1i.bind(gl)
      gl.uniform1i=(location,value)=>uniform(location,disabled && location?.fitted?0:value)
      const lookup=gl.getUniformLocation.bind(gl)
      gl.getUniformLocation=(program,name)=>{
        const location=lookup(program,name)
        if(name==='fittedLooks' && location)location.fitted=true
        return location
      }
      const gpu=renderer(gl,frame(),false,await wardrobeSheet())
      await gpu.prepareCloth?.()
      const image=new Image()
      image.src='world-textures.jpg'
      await image.decode()
      await new Promise(requestAnimationFrame)
      const targets=Array.from({length:4},()=>document.body.appendChild(document.createElement('canvas')))
      function render(wear,angle,off,room=0,variant=0){
        disabled=off
        // Invalidate the renderer's portrait cache between treatments.
        engine.arrange(0,[],[1,1,1,1])
        gpu.draw(frame(),0,0)
        engine.arrange(room,[],wear,0,variant)
        targets.forEach((target,id)=>gpu.portrait(id,target,angle))
        gpu.draw(frame(),0,0)
        if(gl.getError())throw Error('WebGL draw failed')
        return targets.map(t=>t.getContext('2d').getImageData(0,0,t.width,t.height).data)
      }
      const report=[]
      for(const angle of [0,Math.PI*.75]){
        for(let i=0;i<14;i++){
          const wear=[i,(i+3)%14,(i+6)%14,(i+9)%14]
          const a=render(wear,angle,true)
          const b=render(wear,angle,false)
          wear.forEach((slot,id)=>{
            let count=0
            for(let k=0;k<a[id].length;k+=4)
              if(Math.abs(a[id][k]-b[id][k])+Math.abs(a[id][k+1]-b[id][k+1])+Math.abs(a[id][k+2]-b[id][k+2])>8)count++
            report.push({id,slot,angle,count})
          })
        }
      }
      gpu.dispose()
      // Cold and corrupt loads must still produce visible, switchable clothes.
      const fetchAsset=window.fetch
      const fallback=[]
      for(const mode of ['low','wide','medium','missing','truncated']){
        const requests=[]
        window.fetch=(input,...rest)=>{
          if(String(input).includes('pbr-')){
            requests.push(String(input))
            if(mode==='missing')return Promise.resolve(new Response('',{status:404}))
            if(mode==='truncated')return Promise.resolve(new Response(new Uint8Array(10)))
          }
          return fetchAsset(input,...rest)
        }
        engine.arrange(0,[],[6,7,8,9])
        const next=renderer(gl,frame(),false,await wardrobeSheet())
        if(!['low','wide'].includes(mode))await next.prepareCloth()
        if(mode!=='wide')next.portrait(0,targets[0],0)
        next.draw(frame(),0,mode==='low'?5:3)
        const center=targets[0].getContext('2d').getImageData(192,192,1,1).data
        fallback.push({mode,requests:requests.length,bytes:next.clothStats.textureBytes,gl:gl.getError(),
          visible:mode==='wide' || (center[3]===255 && center[1]<220 && center[1]>0)})
        next.dispose()
        window.fetch=fetchAsset
      }
      return {report,fallback}
    })
    for(const item of results.fallback){
      assert.equal(item.requests,['low','wide'].includes(item.mode)?0:1,item.mode)
      assert.equal(item.gl,0,item.mode)
      assert.ok(item.visible,item.mode)
      assert.equal(item.bytes>8,item.mode==='medium',item.mode)
    }
    console.log('Low, distant, Medium, missing and truncated scan probes passed')
    for(const {id,slot,angle,count} of results.report){
      const chosen=slot>=6 && slot<=10
      assert.ok(chosen?count>=150:count===0,JSON.stringify({id,slot,angle,count}))
    }
    console.log('Matched mirror comparisons at 0° and 135°:',results.report.length,'samples, minimum changed cloth pixels',Math.min(...results.report.filter(r=>r.count).map(r=>r.count)))
  }finally{await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
