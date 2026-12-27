// Optional browser checks. Run against a local, built preview in a dedicated Chrome window.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const url = new URL(process.argv[2])
assert.ok(['localhost','127.0.0.1'].includes(url.hostname))
url.searchParams.set('bench','')
fs.mkdirSync('captures',{recursive:true})

async function measure(page,run) {
  const cdp = await page.context().newCDPSession(page)
  const presented=[], dropped=[]
  cdp.on('Tracing.dataCollected',({value})=>{
    for(const e of value){
      if(e.name==='FramePresented' || e.name==='Display::FrameDisplayed') presented.push(e.ts)
      if(e.name==='DroppedFrame') dropped.push(e.ts)
    }
  })
  await cdp.send('Tracing.start',{categories:'disabled-by-default-devtools.timeline.frame',transferMode:'ReportEvents'})
  await page.evaluate(()=>{
    const m=brightwick
    m.quality=0
    m.frames=[]
    let start
    m.control=(a,now)=>{
      start??=now
      const t=(now-start)/1000
      a[5]=2.45
      if(t>=24 && t<48){ a[0]=1; a[2]=1; a[3]=1; a[5]=1 }
      if(t>=48 && t<72){ a[0]=Math.cos(t); a[1]=Math.sin(t); a[5]=.55 }
      if(t>=72 && t<96){
        const x=m.actors[0],z=m.actors[1],angle=(t-72)*.6
        a[0]=6-3.45*Math.cos(angle)-x
        a[1]=3+3.45*Math.sin(angle)-z
        a[5]=1.2
      }
      if(t>=96){a[1]=Math.sign(Math.sin(t*8));a[2]=1;a[3]=-1;a[5]=.92}
      m.record=t<120
      m.done=t>=120
    }
    m.done=false
  })
  await page.waitForFunction(()=>brightwick.done,null,{timeout:135000,polling:500})
  const complete=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve))
  await cdp.send('Tracing.end')
  await complete
  await cdp.detach()
  const frames=await page.evaluate(()=>{brightwick.control=null;return brightwick.frames})
  const q=(col,p=.95)=>{
    const a=frames.map(f=>f[col]).filter(Number.isFinite).sort((a,b)=>a-b)
    return a[Math.ceil(a.length*p)-1]??null
  }
  const missed=frames.reduce((n,f)=>n+Math.max(0,Math.round(f[0]*.06)-1),0)
  const result={run,frames:frames.length,rafHz:frames.length/120,missedFraction:missed/(frames.length+missed),
    p99:q(0,.99),max:q(0,1),p95Sim:q(1),p95Submit:q(2),p95Gpu:q(3),calls:q(4,1),triangles:q(5,1),
    width:q(6),height:q(7),presentEvents:presented.length,dropEvents:dropped.length}
  fs.writeFileSync('captures/run-'+run+'.json',JSON.stringify({result,frames,presented,dropped}))
  console.log(JSON.stringify(result))
}

async function verify(page) {
  await page.keyboard.down('s')
  await page.waitForFunction(()=>brightwick.actors[1]>3.1)
  await page.keyboard.up('s')
  await page.keyboard.press('l')
  const names=page.locator('#labels span')
  assert.equal(await names.count(),4)
  for(const name of await names.all()) assert.ok(await name.isVisible())
  await page.keyboard.press('l')
  assert.ok(await names.first().isHidden())
  await page.keyboard.press('r')
  await page.waitForFunction(()=>brightwick.actors[1]===3)
  await page.evaluate(()=>{
    const ext=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context')
    ext.loseContext()
    setTimeout(()=>ext.restoreContext(),400)
  })
  await page.waitForFunction(()=>!brightwick.ready)
  await page.waitForFunction(()=>brightwick.ready)
  for(const [name,zoom,pose,level] of [
    ['courtyard',1.35,0,0],['overview',2.55,0,0],['plaza',.66,0,0],['tree',1.15,0,0],
    ['front',.32,1,0],['side',.32,2,0],['back',.32,3,0],['left',.32,4,0],['adaptive',.32,1,5]
  ]){
    await page.evaluate(([zoom,pose,level])=>{
      brightwick.quality=level
      brightwick.control=a=>{a[5]=zoom;a[7]=pose}
    },[zoom,pose,level])
    await page.waitForTimeout(350)
    await page.screenshot({path:'captures/'+name+'.png'})
  }
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:false,args:['--enable-gpu','--disable-dev-shm-usage']})
  try {
    const page=await browser.newPage({viewport:{width:2560,height:1440}})
    page.on('pageerror',console.error)
    await page.goto(url.href)
    await page.waitForFunction(()=>window.brightwick?.ready)
    console.log(await page.evaluate(()=>{
      const gl=document.querySelector('canvas').getContext('webgl2')
      return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    }))
    if(process.argv.includes('--measure')){
      for(let i=1;i<=3;i++){
        await page.keyboard.press('r')
        await page.waitForTimeout(5000)
        console.error('⏱ 120 s run',i)
        await measure(page,i)
      }
    } else await verify(page)
  } finally { await browser.close() }
})()
