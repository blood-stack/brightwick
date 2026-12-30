// Run against a built village with Google Chrome and playwright-core.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {mkdirSync}=require('node:fs')
const url=new URL(process.argv[2])
url.searchParams.set('bench','')
const folder='captures/camping'
mkdirSync(folder,{recursive:true})

async function walk(page,x,z) {
  await page.evaluate(([x,z])=>{
    const b=brightwick
    b.control=input=>{
      const i=b.player*4, dx=x-b.actors[i], dz=z-b.actors[i+1]
      const d=Math.hypot(dx,dz)
      if(d<.22) {
        b.control=null
        return
      }
      // Feather the stick for the last unit, even on six-tick frames.
      const scale=Math.max(1,d)
      input[0]=dx/scale
      input[1]=dz/scale
      input[2]=Number(d>1.25)
    }
  },[x,z])
  try {
    await page.waitForFunction(()=>!brightwick.control,null,{timeout:16000})
  } catch(error) {
    const poses=await page.evaluate(()=>Array.from(brightwick.actors))
    throw new Error('Blocked walking to '+[x,z]+' at '+JSON.stringify(poses),{cause:error})
  }
}

async function hike(page,id) {
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
    if(/INVALID_(OPERATION|VALUE|ENUM)|WebGL.*(error|lost)|GL_OUT_OF_MEMORY/i.test(m.text())) errors.push(m.text())
  })
  const tap=selector=>id?page.locator(selector).tap():page.locator(selector).click()
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('brightwick.village')))
  const room=async number=>{
    await page.waitForFunction(n=>window.brightwick?.ready && brightwick.room===n,number)
    assert.equal(await page.evaluate(()=>brightwick.player),id)
  }
  const use=async()=>{
    await page.keyboard.press('f')
    await page.evaluate(()=>new Promise(requestAnimationFrame))
  }
  const snap=async step=>{
    await page.screenshot({path:folder+'/'+id+'-'+step+'.png',scale:'css'})
    assert.equal(await page.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getError()),0,step)
    assert.deepEqual(errors,[],step)
  }
  const x=id%2?7:-7, site=x<0?'hollow':'ridge', protein=id%2?'tofu':'sausage'
  await page.goto(url.href)
  await room(0)
  const trail=process.argv.includes('--trail')
  const gate=async label=>{
    assert.equal(await page.locator('#action strong').textContent(),label)
    if(id)await tap('#action')
    else await use()
  }
  if(url.searchParams.has('textures')){
    const dialog=page.locator('#release-notes[open]')
    assert.match(await dialog.innerText({timeout:4000}),/stone fire ring/)
    assert.equal(await dialog.locator('#review-glow').count(),0)
    assert.match(await dialog.innerText(),/Lantern Mine/)
    await snap('directions')
    await tap('#release-notes form button')
    await tap('#menu')
    await tap('#textures')
    await dialog.waitFor()
    await tap('#review-camp')
    await tap('[data-protein="'+protein+'"]')
    await room(4)
    await walk(page,0,-6)
    await walk(page,x,-6)
    await walk(page,x,-2)
    await use()
    await walk(page,x,-5)
    await use()
    assert.equal((await save()).camping.trip.site,site)
    await page.waitForFunction(()=>brightwick.texturedProps===2)
    await snap('natural')
    await use()
    await use()
    assert.equal((await save()).camping.trip.lit,true)
    await use()
    await page.locator('[data-recipe="skewers"]').waitFor()
    assert.equal(await page.evaluate(()=>brightwick.texturedProps),2)
    await snap('supper')
    console.log('🔥 Natural textures before and after lighting the fire passed at',site)
    return
  }
  if(trail){
    await snap('plaza')
    const entry=id===1?[2.05,-1.35]:id===2?[4.95,-1.35]:[3.5,-3.8]
    await walk(page,...entry)
    await snap('forest')
    await gate('Forest')
  }else{
    await tap('#menu')
    await tap('#camp')
  }
  await snap('packing')
  await tap('[data-protein="'+protein+'"]')
  await room(4)
  assert.equal((await save()).camping.trip.protein,protein)
  if(trail){
    const preview=async(label,skips)=>{
      if(id)await tap('#quest')
      else await page.keyboard.press('n')
      for(let i=0;i<skips;i++)await tap('#another')
      assert.equal(await page.locator('#quest strong').textContent(),label)
      await page.locator('#quest[aria-pressed="true"]').waitFor({state:'detached',timeout:8000})
    }
    const arrived=()=>page.locator('#guide.arrived #quest').waitFor({timeout:4000})
    const fork=[[3,6.5],[6,5],[8,1]]
    await snap('fork')
    await preview('Star Lake',2)
    for(const point of fork)await walk(page,...point)
    await walk(page,10,0)
    await arrived()
    await snap('lake-gate')
    await gate('Star Lake')
    await room(8)
    await page.locator('#action:visible').getByText('Back to forest',{exact:true}).waitFor({timeout:4000})
    assert.equal(await page.locator('#leave').isVisible(),false)
    assert.equal(await page.locator('#trail-note').isVisible(),false)
    const bank=id%2?5:-6
    await preview(id%2?'Fish by the reeds':'Fish at the pier',id%2)
    await walk(page,bank,1)
    await walk(page,bank,-4.4)
    await arrived()
    await gate('Fish here')
    await page.locator('.fw-main').waitFor()
    await snap('fishing')
    await page.keyboard.press('Escape')
    await page.keyboard.press('g')
    await room(4)
    for(const point of fork.reverse())await walk(page,...point)
    await walk(page,0,8)
    await walk(page,0,-4.5)
    await walk(page,2,-6)
    await walk(page,2,-8.6)
    await snap('mine-gate')
    await gate('Lantern Mine')
    await room(9)
    await page.keyboard.press('g')
    await room(4)
    await walk(page,2,-6)
    await walk(page,0,-4.5)
    await walk(page,0,9.5)
    await gate('Return home')
    await room(0)
    await snap('home')
    console.log('🌲 Leader',id,'walked from the plaza to Star Lake, Lantern Mine and home')
    return
  }
  for(const [z,memory] of [[4,'tracks'],[0,'ice'],[-6,'pine']]) {
    await walk(page,0,z)
    await use()
    assert.ok((await save()).campJournal.seen.includes(memory),memory)
    if(z===0) await snap('ponds')
  }
  if(id===0){
    await walk(page,-7,-6)
    await walk(page,-7,-2)
    await walk(page,-8,1)
    await use()
    await walk(page,-6,5)
    await use()
    const foods=(await save()).camping.trip.gathered
    assert.ok(foods.includes('mushroom') && foods.includes('berry'))
    await walk(page,-8,1)
    await walk(page,-7,-2)
  }
  await walk(page,x,-6)
  await walk(page,x,-2)
  await use()
  assert.ok((await save()).camping.trip.gathered.includes(x<0?'wood-west':'wood-east'))
  await walk(page,x,-5)
  await use()
  assert.equal((await save()).camping.trip.site,site)
  await use()
  assert.equal((await save()).camping.trip.split,true)
  await use()
  const lit=await save()
  assert.equal(lit.camping.trip.lit,true)
  assert.notEqual(lit.place?.room,4)
  await snap('family')
  await page.reload()
  await room(4)
  assert.deepEqual((await save()).camping.trip,lit.camping.trip)
  await use()
  await tap('[data-recipe="skewers"]')
  await snap('cooking')
  for(let i=0;i<4;i++) await tap('[data-cook]')
  await page.locator('[data-star="0"]').waitFor()
  assert.equal((await save()).camping.trip.dish,'skewers')
  for(let i=0;i<4;i++) await tap('[data-star="'+i+'"]')
  await snap('fire')
  if(id===0){
    await tap('[data-tale]')
    for(let i=0;i<3;i++) await tap('[data-next]')
    await tap('#camp-photo')
    await page.keyboard.press('q')
    await page.keyboard.press('h')
    await snap('photo')
    await page.keyboard.press('Escape')
    await use()
  }
  await tap('#enter-tent')
  await room(5)
  await snap('tent')
  assert.equal(await page.locator('#sleeping-bags button').count(),4)
  const before=Date.now()
  await tap('#sleeping-bags button:nth-child('+(id+1)+')')
  await page.locator('.deep-sleep').waitFor()
  await page.waitForTimeout(5200)
  await snap('sleeping')
  assert.equal((await save()).camping.trip.phase,undefined)
  await page.waitForFunction(()=>brightwick.room===4,null,{timeout:16000})
  assert.ok(Date.now()-before>=14500 && Date.now()-before<=20000)
  assert.equal((await save()).camping.trip.phase,'day')
  assert.equal(await page.evaluate(()=>brightwick.daySeconds),290)
  await snap('awake')
  await page.keyboard.press('g')
  await room(0)
  await tap('#menu')
  await tap('#camp-book')
  await page.locator('[data-page="sunrise"]').waitFor()
  const home=await save()
  assert.equal(home.camping.trip,null)
  assert.deepEqual(home.campJournal.seen.slice().sort(),['ice','pine','stars','sunrise','supper','tent','tracks'])
  await snap('journal')
  console.log('🏕️',id,site,protein,page.viewportSize(),'returned home with seven memories')
}

async function tent(browser){
  const seed={version:1,layout:4,actor:2,camping:{version:1,trip:{protein:'tofu',site:'ridge'}}}
  const ctx=await browser.newContext({viewport:{width:1060,height:680},storageState:{cookies:[],origins:[{
    origin:url.origin,localStorage:[{name:'brightwick.village',value:JSON.stringify(seed)}]
  }]}})
  try{
    const page=await ctx.newPage()
    const room=n=>page.waitForFunction(r=>window.brightwick?.ready && brightwick.room===r,n,{timeout:20000})
    const phase=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('brightwick.village')).camping.trip.phase)
    await page.goto(url.href)
    await room(4)
    for(const expected of ['night','day']){
      await walk(page,9.38,-4.8)
      await walk(page,9.38,-6.4)
      await page.keyboard.press('f')
      await room(5)
      await walk(page,-2.35,1.3)
      assert.equal(await page.locator('#action strong').textContent(),'Sleep · Kevin')
      if(expected==='night'){
        await page.keyboard.press('f')
        await page.locator('.deep-sleep').waitFor()
        await page.keyboard.press('Escape')
        assert.equal(await phase(),undefined)
        await page.screenshot({path:folder+'/inside.png'})
      }
      await page.keyboard.press('f')
      await page.locator('.deep-sleep').waitFor()
      await page.waitForTimeout(5000)
      await page.screenshot({path:folder+'/'+expected+'-nap.png'})
      await room(4)
      assert.equal(await phase(),expected)
      await page.reload()
      await room(4)
      assert.equal(await phase(),expected)
      assert.equal(await page.evaluate(()=>brightwick.daySeconds),expected==='night'?151:290)
    }
    console.log('⛺ Tent door, aisle, cancel, two sleeps without supper and reloads passed')
  }finally{await ctx.close()}
}

async function recovery(browser){
  const ctx=await browser.newContext({viewport:{width:850,height:580},storageState:{cookies:[],origins:[{
    origin:url.origin,localStorage:[{name:'brightwick.village',value:JSON.stringify({
      version:1,layout:4,actor:3,place:{room:2,x:-3,z:-2,yaw:0}
    })}]
  }]}})
  try{
    const page=await ctx.newPage()
    const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('brightwick.village')))
    const room=n=>page.waitForFunction(r=>window.brightwick?.ready && brightwick.room===r,n)
    await page.goto(url.href)
    await room(2)
    await page.click('#menu')
    await page.click('#camp')
    await page.click('[data-protein=tofu]')
    await room(4)
    await page.keyboard.press('r')
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    assert.equal((await state()).camping.trip?.protein,'tofu','R preserves the trip')
    await page.reload()
    await room(4)
    await page.keyboard.press('g')
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    assert.equal((await state()).place.room,2,'return to the kitchen')
    assert.equal((await state()).place.x,-3)
    assert.equal((await state()).place.z,-2)
    assert.equal((await state()).camping.trip,null)
    console.log('🏠 Kitchen return, reset and reload passed')
  } finally {await ctx.close()}
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-dev-shm-usage']})
  try {
    if(process.argv.includes('--tent')) return await tent(browser)
    if(!process.argv.includes('--trail') && !url.searchParams.has('textures'))await recovery(browser)
    if(process.argv.includes('--recovery')) return
    const screens=[[1366,768],[390,844],[320,568],[568,320]]
    for(const [id,[width,height]] of screens.entries()) {
      const only=process.argv.find(s=>s.startsWith('--leader='))
      if(only && only!=='--leader='+id) continue
      const phone=id!==0
      const context=await browser.newContext({
        viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?2:1,
        reducedMotion:id>=2?'reduce':'no-preference',
        storageState:{cookies:[],origins:[{origin:url.origin,localStorage:[{
          name:'brightwick.village',value:JSON.stringify({version:1,layout:4,actor:id})
        }]}]}
      })
      context.setDefaultTimeout(10000)
      context.setDefaultNavigationTimeout(60000)
      try { await hike(await context.newPage(),id) }
      finally { await context.close() }
    }
  } finally { await browser.close() }
})().catch(error=>{console.error(error);process.exitCode=1})
