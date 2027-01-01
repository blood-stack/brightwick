// Exercise real room draws with and without the optional pack.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
async function check(){
  const browser=process.argv[3]==='chrome'?await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}):await chromium.connectOverCDP(process.argv[3]||'http://127.0.0.1:9222')
  const page=await browser.newPage()
  try {
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    const packResponse=page.waitForResponse(r=>r.url().endsWith('/openvfx.bin'))
    await page.goto(new URL('?bench&dev',process.argv[2]).href)
    assert.equal((await packResponse).status(),200)
    await page.waitForFunction(()=>window.brightwick?.ready)
    for(const room of [1,4,8,9]){
      await page.evaluate(()=>document.querySelector('#debug').click())
      await page.selectOption('#dev-area',String(room))
      await page.waitForFunction(r=>brightwick.room===r,room)
    }
    assert.deepEqual(errors,[])
    console.log('Game boot and room transitions passed')
    await page.goto(new URL('runtime.js',process.argv[2]).href)
    const samples=await page.evaluate(async()=>{
      const {owner}=await import('./runtime.js')
      const {renderer}=await import('./renderer.js')
      const {modelAt,frameActivity}=await import('./scene.js')
      const wasm=await (await fetch('./brightwick.wasm')).arrayBuffer()
      const pack=new Uint8Array(await (await fetch('./openvfx.bin')).arrayBuffer())
      const canvas=document.createElement('canvas')
      canvas.width=480
      canvas.height=320
      const gl=canvas.getContext('webgl2')
      const renders=[]
      for(const assets of [null,pack]){
        const game=await owner(wasm,assets)
        const frame=()=>game.frame([0,0,0,0,1.5,1.27,0],0,1)
        // Each module caches the sampled lamp for its own Wasm instance.
        const mine=await import('./lantern-mine.js?pack='+Boolean(assets))
        const gpu=renderer(gl,frame())
        const frames=[]
        for(const room of [1,4,8,4,9]){
          game.arrange(room,[])
          const data=frame()
          const z=room===1?-2:room===9?-5:-1
          if(room===9){
            mine.draw(data,{variant:0,state:mine.restore({version:1,totals:[2,2,2]})})
          }
          if(room===4)data.parts=[modelAt(game.model('camp',20),0,0,z)]
          if(room===1)data.parts=[modelAt(game.model('garden',0),0,1.4,0)]
          frameActivity(data.camera,480,320,[0,1,z],[7,4.6],{tilt:.4})
          gpu.draw(data,0,5)
          const pixels=new Uint8Array(480*320*4)
          gl.readPixels(0,0,480,320,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          const error=gl.getError()
          if(error)throw Error('WebGL '+error+' in room '+room+' pack '+Boolean(assets))
          frames.push(pixels)
        }
        renders.push(frames)
      }
      return renders[0].map((pixels,i)=>pixels.reduce((n,c,j)=>n+Number(Math.abs(c-renders[1][i][j])>10),0))
    })
    console.log('Changed channels in greenhouse, camp, lake, camp, mine',samples)
    assert.ok(samples.every(n=>n>100))
  } finally {await page.close();await browser.close()}
}
check().catch(error=>{console.error(error);process.exit(1)})
