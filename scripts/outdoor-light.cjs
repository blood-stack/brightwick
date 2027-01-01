// Run with a local Brightwick URL and a running CDP browser.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
async function check(){
  const browser=process.argv[3]==='chrome'?await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}):await chromium.connectOverCDP(process.argv[3]||'http://127.0.0.1:9222')
  const page=await browser.newPage()
  try{
    await page.goto(new URL('daylight.js',process.argv[2]).href)
    const samples=await page.evaluate(async()=>{
      const {owner}=await import('./runtime.js')
      const {renderer}=await import('./renderer.js')
      const game=await owner(await (await fetch('./brightwick.wasm')).arrayBuffer())
      const canvas=document.createElement('canvas')
      canvas.width=256
      canvas.height=160
      const gl=canvas.getContext('webgl2')
      const frame=()=>game.frame([0,0,0,0,1.6,1.27,0],0,1)
      const gpu=renderer(gl,frame())
      return [0,15,16,0,4,8,2,6].map(room=>{
        game.arrange(room,[])
        const colors=[0,100,160].map(daySeconds=>{
          const data=frame()
          data.daySeconds=daySeconds
          gpu.draw(data,0,5)
          const pixels=new Uint8Array(canvas.width*canvas.height*4)
          gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          const rgb=[0,0,0]
          for(let i=0;i<pixels.length;i+=4)for(let c=0;c<3;c++)rgb[c]+=pixels[i+c]
          return {sky:Array.from(gl.getParameter(gl.COLOR_CLEAR_VALUE)),rgb:rgb.map(v=>Math.round(v*4/pixels.length)),error:gl.getError()}
        })
        return {room,colors}
      })
    })
    console.log(JSON.stringify(samples.map(s=>[s.room,s.colors.map(c=>c.rgb)])))
    for(const {room,colors} of samples){
      for(const c of colors)assert.equal(c.error,0)
      if(room===2){
        assert.deepEqual(colors[0].sky,colors[2].sky)
        continue
      }
      assert.deepEqual(colors.map(c=>c.sky),samples[0].colors.map(c=>c.sky),'sky in room '+room)
      const [day,dusk,night]=colors.map(c=>c.rgb)
      assert.ok(dusk[0]-dusk[2]>day[0]-day[2],'sunset in room '+room)
      assert.ok(night[0]<day[0]*.8,'moonlight in room '+room)
    }
    await page.addInitScript(()=>{
      const trip={protein:'tofu',site:'ridge',phase:'day'}
      localStorage.setItem('brightwick.village',JSON.stringify({
        version:1,layout:5,daySeconds:160,camping:{version:1,trip}
      }))
    })
    await page.goto(new URL('?bench',process.argv[2]).href)
    await page.waitForFunction(()=>window.brightwick?.ready)
    const [room,time]=await page.evaluate(()=>[brightwick.room,brightwick.daySeconds])
    assert.equal(room,4)
    assert.ok(time>=160 && time<170,'forest must resume the village clock, got '+time)
    console.log('Forest resumed at',time)
  }finally{await page.close();await browser.close()}
}
check().catch(e=>{console.error(e);process.exitCode=1})
