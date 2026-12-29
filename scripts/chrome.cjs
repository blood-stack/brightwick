// Optional browser checks. Run against a local, built preview in a dedicated Chrome window.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const url = new URL(process.argv[2])
assert.ok(['localhost','127.0.0.1'].includes(url.hostname))
url.searchParams.set('bench','')
fs.mkdirSync('captures',{recursive:true})

async function measure(page,run) {
  await page.bringToFront()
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

async function greetings(page, touch) {
  const prompt = page.locator('#talk')
  const box = page.locator('#greeting')
  const talk = () => touch ? prompt.tap() : page.keyboard.press('e')
  const check = async name => {
    await page.waitForFunction(name => document.querySelector('#talk:not([hidden]) strong')?.textContent === name, name)
    if (touch) {
      const button = await prompt.boundingBox()
      await page.touchscreen.tap(button.x-14,button.y+button.height/2)
    } else await talk()
    await box.waitFor({state:'visible'})
    await page.waitForFunction(()=>Math.abs(Math.abs(brightwick.actors[2])-.48)<.001)
    assert.equal(await prompt.getAttribute('aria-label'),'Close greeting')
    assert.match(await box.locator('em').textContent(),name==='Helen'?/^Kevin,/:/^Dad,/)
    const rect = await box.boundingBox()
    const {width,height} = page.viewportSize()
    assert.ok(rect.x >= 0 && rect.y >= 0 && rect.x+rect.width <= width && rect.y+rect.height <= height)
    if (!touch && width>=1800 && height>=900) {
      assert.ok(rect.width>=Math.min(width*.24,640) && rect.height>=Math.min(height*.09,144),
        'scale the greeting for a large desktop')
      assert.ok(rect.y>=height*.72, 'keep the greeting below the speakers’ faces')
    }
    if (touch && height<=640) {
      const badge=await box.locator('strong').boundingBox()
      assert.ok(Math.abs(badge.x+badge.width/2-width/2)<2, 'keep the name between the two speakers on short screens')
    }
    const narrow = touch && width<=480
    if(narrow) assert.ok(rect.y>=height*.70, 'keep the bubble below the plushes')
    for(const selector of ['#talk','#stick','nav']) {
      const other = await page.locator(selector).boundingBox()
      if(narrow) assert.equal(other,null,selector+' must hide during narrow chat')
      if(other) assert.ok(rect.y+rect.height<=other.y || other.y+other.height<=rect.y ||
        rect.x+rect.width<=other.x || other.x+other.width<=rect.x, selector+' overlaps '+name)
    }
    await page.screenshot({path:'captures/chat-'+name+'-'+width+'.png',scale:'css'})
    if(narrow) await page.touchscreen.tap(12,12)
    else await talk()
    await box.waitFor({state:'hidden'})
    if(narrow) {
      assert.ok(await page.locator('#stick').isVisible())
      assert.ok(await page.locator('nav').isVisible())
    }
  }
  await page.locator('#menu').click()
  await page.locator('#reset').click()
  await check('Filippe')
  await check('Harry')
  // Turnaround places Helen next to Kevin, independent of her patrol timing.
  await page.evaluate(()=>{ brightwick.control=a=>{a[7]=1} })
  await page.locator('#menu').click()
  await page.locator('#reset').click()
  await check('Helen')
  await page.evaluate(()=>{ brightwick.control=null })
  await page.locator('#menu').click()
  await page.locator('#reset').click()
  await page.waitForFunction(()=>brightwick.actors[0]===0,null,{timeout:2000})
  if(!touch) {
    await page.keyboard.down('e')
    await page.waitForTimeout(300)
    await page.keyboard.up('e')
    assert.ok(await box.isHidden())
    await page.keyboard.down('s')
    await page.waitForFunction(()=>Math.abs(brightwick.actors[0])>.002,null,{timeout:2000})
    await page.keyboard.up('s')
    await page.keyboard.press('r')
  }
}

async function graphics(page) {
  const panel = page.locator('#graphics')
  const meter = page.locator('#fps')
  assert.equal(await panel.count(),1,'settings panel')
  assert.ok(await meter.isHidden(),'keep FPS hidden until enabled')
  await page.keyboard.press('Escape')
  await page.getByLabel('Show FPS').check()
  await page.waitForFunction(()=>/\d+ FPS +\d+ × \d+/.test(document.querySelector('#fps').textContent))
  assert.ok(await panel.isVisible())
  assert.ok(await page.getByRole('radio',{name:/Auto/}).isChecked())
  let previous = 0
  for (const name of ['Low','Medium','High','Epic']) {
    await page.getByRole('radio',{name,exact:true}).check()
    await page.waitForFunction(name=>document.querySelector('#active').textContent.startsWith(name),name)
    assert.ok(await page.locator('canvas').evaluate((c,w)=>c.width>w,previous))
    previous = await page.locator('canvas').evaluate(c=>c.width)
  }
  await page.getByLabel('Show FPS').uncheck()
  assert.ok(await meter.isHidden())
  await page.reload()
  await page.locator('#menu').click()
  await page.locator('#settings').click()
  assert.ok(await page.getByRole('radio',{name:'Epic'}).isChecked())
  assert.ok(await meter.isHidden())
  await page.getByLabel('Show FPS').check()
  await page.getByRole('radio',{name:/Auto/}).check()
  await page.keyboard.press('Escape')
  assert.ok(await panel.isHidden())
  await page.locator('#talk').click()
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#greeting').isHidden() && await panel.isHidden())
}

async function verify(page) {
  // Bake any changed shadow map before counting steady-state draws.
  await page.evaluate(()=>{brightwick.quality=0})
  await greetings(page,false)
  await page.evaluate(()=>{
    brightwick.record=true
    brightwick.control=(a,now)=>{a[3]=1; a[5]=1.5}
  })
  await page.waitForTimeout(10000)
  const peakDraws = await page.evaluate(()=>Math.max(...brightwick.frames.map(f=>f[4])))
  assert.ok(peakDraws > 0 && peakDraws <= 10,'orbit exceeded 10 draws: '+peakDraws)
  console.log(JSON.stringify(await page.evaluate(()=>{
    const m=brightwick
    m.record=false
    m.control=null
    const intervals=m.frames.map(f=>f[0]).sort((a,b)=>a-b)
    const gpu=m.frames.map(f=>f[3]).filter(Number.isFinite).sort((a,b)=>a-b)
    return {orbitCallbacks:m.frames.length,p99:intervals[Math.ceil(intervals.length*.99)-1],gpu95:gpu[Math.ceil(gpu.length*.95)-1]}
  })))
  await page.keyboard.press('r')
  await page.locator('#talk').waitFor({state:'visible'})
  await page.keyboard.press('e')
  await page.locator('#greeting').waitFor({state:'visible'})
  // Dispatch-to-next-paint estimate. OS input delivery and scanout are outside this clock.
  await page.evaluate(()=>{
    window.responseTimes=[]
    document.addEventListener('keydown',e=>{
      if(e.code!=='KeyS' && e.code!=='KeyW') return
      const z=brightwick.actors[1]
      function changed(){
        if(brightwick.actors[1]===z) requestAnimationFrame(changed)
        else requestAnimationFrame(()=>responseTimes.push(performance.now()-e.timeStamp))
      }
      requestAnimationFrame(changed)
    })
  })
  for(let i=0;i<24;i++){
    const key=i%2?'w':'s'
    await page.keyboard.down(key)
    await page.waitForFunction(i=>responseTimes.length>i,i,{timeout:5000})
    await page.keyboard.up(key)
    assert.ok(await page.locator('#greeting').isHidden())
    await page.keyboard.press('r')
    await page.waitForFunction(()=>brightwick.actors[1]===3)
  }
  console.log(JSON.stringify({p95KeyToFollowingRaf:await page.evaluate(()=>responseTimes.sort((a,b)=>a-b)[22])}))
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
  const browser=await chromium.launch({channel:'chrome',headless:process.argv.includes('--headless'),args:['--enable-gpu','--disable-dev-shm-usage']})
  try {
    const page=await browser.newPage({viewport:{width:2560,height:1440}})
    page.on('pageerror',console.error)
    await page.addInitScript(()=>{
      window.timerRequests=0
      const lookup=WebGL2RenderingContext.prototype.getExtension
      WebGL2RenderingContext.prototype.getExtension=function(name) {
        if(name==='EXT_disjoint_timer_query_webgl2') window.timerRequests++
        return lookup.call(this,name)
      }
    })
    await page.goto(url.origin)
    await page.locator('#talk').waitFor({state:'visible'})
    assert.equal(await page.evaluate(()=>timerRequests),0,'skip GPU timers at startup')
    if(!process.argv.includes('--measure')) await graphics(page)
    await page.goto(url.href)
    await page.waitForFunction(()=>window.brightwick?.ready)
    assert.equal(await page.evaluate(()=>timerRequests),1,'keep GPU timings in benchmark mode')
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
    } else {
      if(!process.argv.includes('--mobile')) await verify(page)
      await page.close()
      const phone=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,hasTouch:true,isMobile:true})
      await phone.goto(url.href)
      await phone.waitForFunction(()=>window.brightwick?.ready)
      const touch=await phone.context().newCDPSession(phone)
      const dispatch=(type,...touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints})
      for(const [width,height] of [[372,454],[320,568]]){
        await phone.setViewportSize({width,height})
        await greetings(phone,true)
      }
      for(const [width,height,name] of [[390,844,'mobile'],[844,390,'landscape']]){
        await phone.setViewportSize({width,height})
        await greetings(phone,true)
        await phone.locator('#menu').tap()
        await phone.locator('#reset').tap()
        await phone.waitForTimeout(400)
        const stick=await phone.locator('#stick').boundingBox()
        assert.ok(stick && stick.x+stick.width<width/2 && stick.y>height*.54)
        const finger={id:1,x:stick.x+stick.width/2,y:stick.y+stick.height*.79}
        await phone.locator('#talk').tap()
        assert.ok(await phone.locator('#greeting').isVisible())
        if(width<=480) await phone.locator('#greeting').tap()
        await dispatch('touchStart',finger)
        await phone.waitForFunction(()=>brightwick.actors[1]>3.1)
        assert.ok(await phone.locator('#greeting').isHidden())
        await dispatch('touchStart',finger,{id:2,x:width*.7,y:height*.4})
        await dispatch('touchMove',finger,{id:2,x:width*.55,y:height*.4})
        await phone.waitForFunction(()=>Math.abs(brightwick.actors[0])>.002)
        await dispatch('touchEnd')
        await phone.waitForFunction(()=>!document.querySelector('#stick i').style.transform)
        await phone.locator('#menu').tap()
        await phone.locator('#reset').tap()
        await phone.evaluate(()=>{brightwick.frames=[]; brightwick.record=true})
        await phone.waitForTimeout(4000)
        const result=await phone.evaluate(()=>{
          const f=brightwick.frames
          brightwick.record=false
          return {callbacks:f.length,buffer:f.at(-1).slice(6,8),level:f.at(-1)[8],triangles:f.at(-1)[5]}
        })
        assert.ok(result.buffer[0]*result.buffer[1]<1410000)
        console.log(JSON.stringify({name,...result}))
        await phone.screenshot({path:'captures/'+name+'.png',scale:'css'})
      }
    }
  } finally { await browser.close() }
})()
