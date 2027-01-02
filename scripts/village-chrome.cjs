// Run after building, with Google Chrome and playwright-core available.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {mkdirSync,writeFileSync}=require('node:fs')
const url=new URL(process.argv[2])
url.searchParams.set('bench','')
const folder='captures/village/checks'
const features=new Set(process.argv.slice(3))
const run=id=>!features.size || features.has(id)
mkdirSync(folder,{recursive:true})

// Drive the same stick axes as the player. Every door and activity still
// requires walking within reach and activating the real on-screen control.
async function walk(page,...route) {
  await page.evaluate(points=>{
    const b=brightwick
    b.control=input=>{
      const [x,z]=points[0], i=b.player*4
      const dx=x-b.actors[i], dz=z-b.actors[i+1], d=Math.hypot(dx,dz)
      if(d<.22) {
        points.shift()
        if(!points.length) b.control=null
        return
      }
      input[0]=dx/d
      input[1]=dz/d
      input[2]=Number(d>.65)
    }
  },route)
  try {
    await page.waitForFunction(()=>!brightwick.control,null,{timeout:16000})
  } catch(error) {
    const pose=await page.evaluate(()=>Array.from(brightwick.actors))
    throw new Error('Blocked walking '+JSON.stringify(route)+' at '+JSON.stringify(pose),{cause:error})
  }
}

async function play(page, name) {
  const key=code=>page.keyboard.press(code)
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('brightwick.village')))
  const snap=step=>page.screenshot({path:folder+'/'+name+'-'+step+'.png',scale:'css'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error' || /INVALID_OPERATION/.test(m.text()))console.error(m.text())})
  const checkGL=async step=>assert.equal(await page.evaluate(()=>
    document.querySelector('canvas').getContext('webgl2').getError()),0,step)
  // The full run harvests its own flowers. The focused editor test starts with one.
  if(run('decorating') && !run('greenhouse')) {
    await page.addInitScript(()=>{
      if(!localStorage.getItem('brightwick.village'))
        localStorage.setItem('brightwick.village',JSON.stringify({version:1,bag:{flower:1}}))
    })
  }
  await page.goto(url.href)
  await page.waitForFunction(()=>window.brightwick?.ready || !document.querySelector('output').hidden && !document.querySelector('output').textContent.startsWith('Lighting'))
  assert.equal(await page.evaluate(()=>document.querySelector('output').hidden),true,await page.locator('output').textContent())
  console.log(name,await page.evaluate(()=>{
    const gl=document.querySelector('canvas').getContext('webgl2')
    return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
  }))
  await snap('start')
  assert.equal(await page.locator('#tools').count(),1,'village tools are present')
  const dialog=page.locator('#activity')
  const tap=selector=>name==='desktop'?page.locator(selector).click():page.locator(selector).tap()
  const use=async selector=>{
    if(['#reset','#stars','#camera','#emote','#edit','#help','#settings','#names'].includes(selector)
        && !await page.locator(selector).isVisible()) await tap('#menu')
    await tap(selector)
  }
  const frame=()=>page.evaluate(()=>new Promise(requestAnimationFrame))
  const woodLoads=()=>page.evaluate(()=>performance.getEntriesByType('resource')
    .filter(e=>new URL(e.name).pathname.endsWith('/wood-table-001.jpg') && e.decodedBodySize>0).length)
  assert.equal(await woodLoads(),0,'the courtyard starts without interior textures')
  async function checkInterior(editing) {
    await frame()
    const [right,bottom]=await page.evaluate(editing=>{
      if(!editing) return [innerWidth,innerHeight]
      const dock=document.querySelector('#activity').getBoundingClientRect()
      return dock.left>innerWidth*.35 ? [dock.left,innerHeight] : [innerWidth,dock.top]
    },editing)
    const points=await page.evaluate(()=>{
      const m=brightwick.camera
      const corners=[[-5.13,3.36,-4.1],[5.13,3.36,-4.1],[-5.13,0,4],[5.13,0,4],
        [-1.2,-.34,4.96],[1.2,-.34,4.96]]
      return corners.map(([x,y,z])=>[(1+m[0]*x+m[4]*y+m[8]*z+m[12])*innerWidth/2,
                                      (1-m[1]*x-m[5]*y-m[9]*z-m[13])*innerHeight/2])
    })
    for(const [x,y] of points) assert.ok(x>=2 && y>=2 && x<=right-2 && y<=bottom-2,
      name+' '+(editing?'editor':'walk')+' corner ('+[x,y].map(Math.round)+') outside '+[right,bottom])
  }
  async function door(room) {
    await use('#reset')
    await frame()
    if(room===1) await walk(page,[-2,4.4],[-6.1,6.3],[-9.1,7.53],[-10.97,9.95],[-13.7,9.95])
    else if(room===3) await walk(page,[1,5.4],[2.59,7.58],[2.59,18],[2.59,25.63],[6,25.4])
    else await walk(page,[0,1.25],[0,-5.15])
    await snap('door'+room)
    await use('#action')
    await page.waitForFunction(place=>brightwick.room===place,room)
    if(room===2 && run('materials')) {
      await page.waitForFunction(()=>performance.getEntriesByType('resource')
        .some(e=>e.name.endsWith('/wood-table-001.jpg')),{},{timeout:3000})
      assert.equal(await woodLoads(),1,'the kitchen lazily loads one local wood texture')
      await frame()
      await checkGL('load wood grain')
    }
    await snap(['','greenhouse','house','tailors'][room])
    await checkInterior(false)
  }
  async function choose(id) {
    await use('#switch')
    await use('.seat[data-id="'+id+'"]')
    await page.waitForFunction(id=>brightwick.player===id,id)
    assert.equal((await save()).actor,id)
    assert.equal(await dialog.isVisible(),false)
  }
  const walker=Number(process.env.WALKER??0)
  assert.ok([0,1,2,3].includes(walker))
  if(features.has('whole-day')){
    await tap('#menu')
    const start=await page.evaluate(()=>({t:performance.now(),sky:brightwick.daySeconds}))
    for(const [at,title] of [[37.5,'12:00 PM'],[100,'5:00 PM'],[175,'11:00 PM'],[250,'5:00 AM'],[299,'8:45 AM']]) {
      await page.waitForFunction(at=>brightwick.daySeconds>=at,at,{timeout:95000})
      await frame()
      assert.equal(await page.locator('#village-time').textContent(),title)
      await snap('clock-'+at)
    }
    await page.waitForFunction(()=>brightwick.daySeconds<2,null,{timeout:5000})
    const elapsed=await page.evaluate(()=>performance.now())-start.t+start.sky*1000
    assert.ok(Math.abs(elapsed-300000)<1500,'cycle takes five minutes of visible play')
    await key('Escape')
    const checkpoint=await page.evaluate(()=>brightwick.daySeconds)
    await key('v')
    await frame()
    await page.waitForTimeout(1200)
    const frozen=await page.evaluate(()=>brightwick.daySeconds)
    assert.ok(frozen-checkpoint<.4,'the photo holds the light')
    await key('Escape')
    console.log(name,'whole day and photograph pause passed',elapsed)
  }
  if(features.has('doors')) {
    for(const room of [1,2,3]){
      await door(room)
      await walk(page,[0,3.47])
      await frame()
      assert.equal(await page.locator('#action strong').textContent(),'Go outside')
      await use('#action')
      await page.waitForFunction(()=>brightwick.room===0)
      await frame()
      assert.ok(!await page.locator('#action').isVisible(),'return clears the door prompt')
      await walk(page,[null,[-13.7,9.95],[0,-5],[6,25.4]][room])
      await frame()
      assert.equal(await page.locator('#action strong').textContent(),['','Enter greenhouse','Entrance hall','Enter clothing shop'][room])
    }
    console.log(name,'walked to all three fronts, entered, left and found each door again')
  }
  if(features.has('library')){
    await choose(walker)
    await door(2)
    await walk(page,[0,0])
    await frame()
    assert.equal(await page.locator('#action strong').textContent(),'Read together')
    const before=await save()
    await use('#action')
    const selected=()=>page.locator('.library-views [aria-pressed=true]').textContent()
    assert.equal(await selected(),['Room','Room','Above','Snow'][walker])
    for(const view of ['Room','Fire','Snow','Above']){
      await tap('.library-views button:text-is("'+view+'")')
      await frame()
      assert.equal(await selected(),view)
      await snap('library-'+view)
      await checkGL(view)
    }
    await key('f')
    assert.equal(await selected(),'Room')
    await key('ArrowLeft')
    assert.equal(await selected(),'Above')
    await use('#cancel')
    await frame()
    assert.deepEqual((await save()).decorating,before.decorating)
    assert.equal(await page.locator('#action strong').textContent(),'Read together')
    await key('f')
    await key('Escape')
    assert.equal(await dialog.isVisible(),false)
    await key('g')
    await page.waitForFunction(()=>brightwick.room===0)
    console.log(name,'read together, changed views, returned to the rug and left the house')
  }
  if(features.has('placement')) await require('./placement-chrome.cjs').test({page,name,frame,snap,key,use,save,door})
  if([...features].some(id=>id.startsWith('market'))) await require('./market-chrome.cjs')({page,name,features,use,frame,snap,key,walk,save,dialog,choose})
  if(features.has('playground')) await require('./playground-chrome.cjs')({page,name,use,key,frame,snap,save,walk,dialog,choose,walker})
  if(features.has('daylight')) await require('./daylight-chrome.cjs')({page,name,tap,use,key,snap,frame,save,door})
  if(features.has('story')) await require('./story-chrome.cjs')({page,name,tap,use,key,dialog,snap,save,frame,walk,door})
  if(features.has('saves')) await require('./save-chrome.cjs')({page,name,use,key,frame,snap,walk,door,choose,save})
  if(features.has('guide')) {
    await choose(0)
    await use('#reset')
    await frame()
    assert.equal(await page.locator('#quest strong').textContent(),'Lay a stone')
    await use('#edit')
    await key('Enter')
    await key('z')
    await key('Escape')
    await frame()
    assert.deepEqual((await save()).story.done,['kevin'])
    const quest=page.locator('#quest')
    const read=()=>page.evaluate(()=>Array.from(brightwick.camera))
    const pose=()=>page.evaluate(()=>Array.from(brightwick.actors.slice(brightwick.player*4,brightwick.player*4+2)))
    assert.equal(await quest.count(),1,'one recommended action in the walking view')
    assert.equal(await quest.locator('strong').textContent(),'Plant Frostbell')
    assert.equal(await page.locator('button:visible').count()<=4,true,'a quiet HUD at spawn')
    assert.ok(await page.locator('#fps').isHidden())
    await tap('#menu')
    await snap('menu')
    const blocked=await page.evaluate(()=>Array.from(document.querySelectorAll('#pack button:not([hidden])')).filter(b=>{
      const r=b.getBoundingClientRect()
      return r.width<44 || r.height<44 || !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }).map(b=>b.id))
    assert.deepEqual(blocked,[],'menu buttons are reachable')
    await key('Escape')
    assert.ok(await page.locator('#pack').isHidden() && await page.locator('#graphics').isHidden())
    await tap('#menu')
    await tap('#help')
    assert.ok(await page.locator('#controls').isVisible())
    await key('Escape')
    assert.ok(await page.locator('#controls').isHidden())
    const initial=await read(), where=await pose()
    await tap('#quest')
    await page.waitForFunction(()=>brightwick.props===1)
    await page.waitForTimeout(590)
    await snap('quest')
    if(process.env.REDUCED) assert.deepEqual(await read(),initial,'no camera travel in reduced motion')
    else assert.notDeepEqual(await read(),initial,'show the real destination')
    assert.deepEqual(await pose(),where)
    await key('Escape')
    await frame()
    assert.deepEqual(await read(),initial,'skip returns to the same camera')
    assert.ok(await page.locator('#graphics').isHidden())
    await key('n')
    await tap('#another')
    assert.equal(await quest.locator('strong').textContent(),'Catch a fish')
    await page.keyboard.down('s')
    await page.waitForFunction(z=>brightwick.actors[brightwick.player*4+1]>z+.1,where[1])
    await page.keyboard.up('s')
    assert.ok(await page.locator('#quest-tip').isHidden(),'moving skips instantly')
    await use('#reset')
    await frame()
    await tap('#quest')
    await page.waitForFunction(()=>document.querySelector('#quest-tip').hidden,null,{timeout:4300})
    await frame()
    assert.deepEqual(await read(),initial)
    await snap('guided')
    await door(1)
    const exits=await page.locator('#action:visible,#leave:visible').count()
    assert.equal(await quest.locator('strong').textContent(),'Plant Frostbell')
    await walk(page,[0,1])
    await frame()
    await snap('tip')
    assert.ok(await page.locator('#quest-tip').isVisible(),'keep the arrival tip while stepping forward')
    assert.match(await page.locator('#quest-tip').textContent(),/Frostbell/)
    assert.ok(await page.locator('#action').isVisible())
    assert.equal(exits,1,'one exit prompt at the door')
    await use('#action')
    assert.ok(!await quest.isVisible())
    await use('.gh-pot[data-pot="0"]')
    await use('#cancel')
    await frame()
    assert.equal(await quest.locator('strong').textContent(),'Water a seed')
    await use('#leave')
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready)
    assert.equal(await quest.locator('strong').textContent(),'Water a seed')
    if(walker) await choose(walker)
    console.log(name,'minimal HUD, menu targets, quest preview, skip, movement, planting and reload')
  }
  if(features.has('atlas')) {
    const samples=await page.evaluate(async()=>{
      const {atlas}=await import('./atlas.js')
      const unique=new Set(), times=[]
      for(let i=0;i<12;i++){
        const start=performance.now(), texture=atlas()
        const pixels=texture.getContext('2d').getImageData(512,512,512,330)
        if(i) times.push(performance.now()-start)
        const hash=await crypto.subtle.digest('SHA-256',pixels.data)
        unique.add(new Uint8Array(hash).join())
        texture.width=1
      }
      return {count:unique.size, median:times.sort((a,b)=>a-b)[5]}
    })
    console.log(name,'atlas and hair readback, median ms',samples.median,'distinct hair textures',samples.count)
    assert.equal(samples.count,1,'the same close shave after rebuilding the graphics context')
    const looks=new Set()
    for(let i=0;i<10;i++) {
      await key('c')
      await frame()
      looks.add(await page.locator('.seat[data-id="0"] canvas').evaluate(c=>c.toDataURL()))
      await page.reload()
      await page.waitForFunction(()=>window.brightwick?.ready)
    }
    console.log(name,'distinct portraits across 10 loads',looks.size)
    assert.equal(looks.size,1,'stable portrait with a new WebGL context')
  }
  if(features.has('portrait-quality')) {
    let expected
    for(const level of [0,5,3,1]){
      await page.evaluate(q=>{brightwick.quality=q},level)
      await frame()
      await key('c')
      await frame()
      const wheel=await page.locator('.seat canvas').evaluateAll(nodes=>nodes.map(c=>c.toDataURL()))
      console.log(name,'graphics',level,await page.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('.seat canvas').width]))
      expected??=wheel
      assert.ok(wheel.every((face,i)=>face===expected[i]),'changing graphics quality keeps identical portraits')
      await key('Escape')
    }
  }
  if(run('achievements')){
    const count=page.locator('#stars strong')
    assert.equal(await count.textContent(),'0 / 21')
    await use('#stars')
    await frame()
    assert.equal(await dialog.getAttribute('data-feature'),'achievements')
    assert.equal(await page.locator('.star-tabs button').count(),7)
    const pose=await page.evaluate(()=>{
      const {camera:m,actors:a}=brightwick
      const bottom=innerWidth>innerHeight ? innerHeight : document.querySelector('#activity').getBoundingClientRect().top
      const feet=[0,1,2,3].map(id=>{
        const x=a[4*id], z=a[4*id+1]
        return [(1+m[0]*x+m[8]*z+m[12])*innerWidth*.5,(1-m[1]*x-m[9]*z-m[13])*innerHeight*.5,
          m[2]*x+m[10]*z+m[14]]
      })
      return {feet,bottom,roof:m[6]*4.9-m[10]*8+m[14],top:(1-m[5]*5.4-m[9]*10-m[13])*innerHeight*.5}
    })
    assert.ok(pose.roof < -1,'group picture excludes foreground roof')
    assert.ok(pose.top>0,'the star stays in shot')
    assert.ok(pose.feet.every(([x,y,z],i)=>x>(pose.feet[i-1]?.[0]??0) && x<page.viewportSize().width &&
      y>0 && y<pose.bottom-3 && Math.abs(z)<1),'all four walkers fit in screen order')
    await snap('stars')
    for(const id of ['village','greenhouse','cooking','fishing','decorating','paving','playground']) {
      await use('.star-tabs [data-page="'+id+'"]')
      assert.equal(await page.locator('.star-goal').count(),3)
      const fits=await dialog.evaluate(d=>[d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight])
      assert.ok(fits[0]<=1 && fits[1]<=1,name+' goal list overflow '+fits)
    }
    await key('ArrowRight')
    assert.equal(await page.locator('.star-page h3').textContent(),'Village')
    await key('Escape')
    // Focused checks exercise a pre-achievement save and the actual first award.
    if(features.size===1) {
      await key('p')
      await key('ArrowDown')
      await key('Enter')
      await key('Escape')
      assert.equal(await count.textContent(),'1 / 21')
      assert.ok(await page.locator('#star-toast').isVisible())
      await page.waitForFunction(()=>document.querySelector('#star-toast').getAnimations().length===0)
      await snap('earned')
      await page.reload()
      await page.waitForFunction(()=>window.brightwick?.ready)
      assert.equal(await count.textContent(),'1 / 21')
      assert.ok(!await page.locator('#star-toast').isVisible())
      await page.evaluate(()=>{
        const pots=Array.from({length:6},()=>({stage:'ready',seed:'rose'}))
        const pieces=['chair','lamp','table','vase'].map((kind,i)=>({x:i+1,z:0,kind,bouquet:kind==='vase'}))
        const tiles=Array.from({length:8},(_,i)=>({x:i-4,z:7,color:0xd9a45f,turn:i%4}))
        localStorage.setItem('brightwick.village',JSON.stringify({version:1,
          fishing:{total:9,records:[1,2,3,4,5,6]},cooking:{meals:3,best:{pine:2,snowberry:3,honey:1}},
          greenhouse:{picked:['frostbell','rose','aurora'],pots},characters:{walks:[1,1,1,1]},
          decorating:{pieces},paving:{tiles},boutique:{wear:[1,2,1,2]},playground:{scores:[3,1]}}))
      })
      await page.reload()
      await page.waitForFunction(()=>window.brightwick?.ready)
      assert.equal(await count.textContent(),'21 / 21')
      assert.equal((await save()).achievements.earned.length,21)
      await key('j')
      await frame()
      assert.ok(await page.evaluate(()=>[0,1,2,3].every(i=>
        Math.abs(brightwick.actors[4*i]-(1.5-i)*.86)<.01 && Math.abs(brightwick.actors[4*i+1]-7.4)<.01)))
      await snap('allstars')
      assert.equal(await dialog.locator('[data-earned=true]').count(),3)
      await use('#cancel')
      await checkGL('achievement stars')
      console.log(name,'earned, saved and restored all 21 stars')
    }
  }
  if(run('characters')){
    await key('c')
    await dialog.waitFor({state:'visible'})
    assert.equal(await dialog.getAttribute('data-feature'),'characters')
    const portraits=page.locator('#activity canvas')
    assert.equal(await portraits.count(),5,'four actor models and the active walker')
    await frame()
    const models=await portraits.evaluateAll(items=>items.map(c=>c.toDataURL()))
    assert.equal(new Set(models).size,4,'one unique mesh per actor with matching selection')
    assert.ok(models.every(model=>model.length>2000),'rendered actor pixels')
    await snap('wheel')
    await key('ArrowRight')
    const {greeting}=await import('../web/characters.js')
    assert.equal(await dialog.locator('.seat[aria-pressed=true]').getAttribute('data-id'),'1')
    assert.equal(await dialog.locator('.blurb').textContent(),greeting(1,0,(await save())?.bag))
    await key('Enter')
    assert.equal((await save()).actor,1)
    await key('c')
    await key('Escape')
    for(const actor of [0,1,2,3]) {
      await choose(actor)
      const coordinate=()=>page.evaluate(()=>brightwick.actors[brightwick.player*4+1])
      const start=await coordinate()
      await page.keyboard.down('s')
      await page.waitForFunction(start=>brightwick.actors[brightwick.player*4+1]>start+.12,start)
      await page.keyboard.up('s')
    }
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready && brightwick.player===3)
    await key('c')
    await key('1')
    await page.waitForFunction(()=>brightwick.player===0)
    await key('r')
    console.log(name,'switched, moved each walker, cancelled, persisted and reset')
  }
  if(walker && !features.has('guide')) await choose(walker)
  if(run('orbit')) await require('./orbit-chrome.cjs')({page,name,key,use,frame,snap,walk,door})
  if(run('photo')) await require('./photo-chrome.cjs')({page,name,use,key,frame,snap,folder,dialog})
  if(run('emotes')){
    const view=()=>page.evaluate(()=>Array.from(brightwick.camera))
    await key('r')
    await frame()
    const current=()=>page.evaluate(()=>brightwick.dance)
    const wait=i=>page.waitForFunction(i=>brightwick.dance===i,i,{timeout:5500})
    const button=page.locator('#emote')
    assert.equal(await button.count(),1,'dance shortcut')
    await tap('#menu')
    const size=await button.boundingBox()
    assert.ok(size.width>=44 && size.height>=44)
    const place=()=>page.evaluate(()=>Array.from(brightwick.actors.slice(brightwick.player*4,brightwick.player*4+2)))
    const initial=await place()
    await use('#emote')
    await frame()
    assert.equal(await dialog.getAttribute('data-feature'),'emotes')
    assert.equal(await page.locator('[data-emote]').count(),7)
    const targets=await page.evaluate(()=>Array.from(document.querySelectorAll('.emote-wheel button,#cancel'),b=>{
      const r=b.getBoundingClientRect()
      return r.width>=44 && r.height>=44 && r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
        b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
    }))
    assert.deepEqual(targets,Array(8).fill(true),'seven touch targets and cancel')
    await key('ArrowRight')
    await frame()
    assert.equal(await page.locator('[data-emote="1"]').getAttribute('data-active'),'true')
    assert.equal(await current(),-1,'preview keeps the wheel open')
    await snap('emotes')
    await use('[data-emote="2"]')
    await wait(2)
    assert.equal(await dialog.isVisible(),false)
    await page.waitForTimeout(420)
    assert.equal(await page.locator('#talk:visible,#labels:visible,#action:visible,#tools:visible').count(),0,'clear the dance floor')
    await snap('hop')
    const close=await view()
    const duration=await page.evaluate(async()=> (await import('./emotes.js')).emotes[2].duration)
    await page.waitForTimeout((name==='desktop'?2:1)*duration+100)
    assert.equal(await current(),2,'repeat instead of ending after four beats')
    assert.deepEqual(await view(),close,'keep the same camera across the loop')
    assert.deepEqual(await place(),initial,'dancing stays in place')
    assert.equal(await page.locator('#quest').isVisible(),false,'hide the quest while dancing')
    const {width,height}=page.viewportSize(),x=width/2,y=height/2
    if(name==='desktop'){
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.mouse.move(x+36,y)
      await page.mouse.up()
      await frame()
      assert.ok((await view())[12]>close[12])
      await page.mouse.down({button:'right'})
      await page.mouse.move(x+68,y)
      await page.mouse.up({button:'right'})
      await page.mouse.wheel(0,-100)
    }else{
      const touch=await page.context().newCDPSession(page)
      const fingers=(type,points)=>touch.send('Input.dispatchTouchEvent',{type,
        touchPoints:points.map(([x,y],id)=>({x,y,id}))})
      await fingers('touchStart',[[x-35,y],[x+35,y]])
      await fingers('touchMove',[[x-50,y-15],[x+50,y+15]])
      await fingers('touchEnd',[])
      await touch.detach()
    }
    await frame()
    const adjusted=await view()
    assert.ok(Math.hypot(adjusted[0],adjusted[8])>Math.hypot(close[0],close[8]))
    assert.notEqual(Math.atan2(adjusted[8],adjusted[0]),Math.atan2(close[8],close[0]))
    await tap('#menu')
    await frame()
    assert.equal(await current(),2,'the camera must be able to freeze the live dance')
    await tap('#camera')
    await frame()
    assert.equal(await dialog.getAttribute('data-feature'),'photo')
    assert.equal((await view())[0],adjusted[0],'menu photo preserves the dance crop')
    await tap('#cancel')
    await wait(-1)
    await key('b')
    await key('1')
    await wait(0)
    await page.waitForTimeout(450)
    const centered=await view()
    for(const code of ['ArrowLeft','q','Equal']){
      const before=await view()
      await key(code)
      await frame()
      assert.notDeepEqual(await view(),before,code)
      assert.equal(await current(),0)
    }
    await key('Home')
    await frame()
    assert.deepEqual(await view(),centered)
    await tap('#stop-dance')
    await wait(-1)
    assert.equal(await page.locator('#stop-dance').isVisible(),false)
    await key('b')
    await key('1')
    await wait(0)
    await key('Escape')
    await wait(-1)
    assert.equal(await page.locator('#graphics').isVisible(),false)
    await key('b')
    await frame()
    assert.equal(await page.locator('.emote-wheel [data-active=true]').getAttribute('data-emote'),'0',
      'reopening under a stationary pointer preserves the default selection')
    await key('ArrowLeft')
    await key('Enter')
    await wait(6)
    await page.keyboard.down('s')
    await wait(-1)
    await page.keyboard.up('s')
    await key('b')
    const r=await page.locator('.emote-wheel').boundingBox()
    const cd=await page.context().newCDPSession(page)
    const send=(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x:r.x+r.width*x,y:r.y+r.height*y}]})
    if(name==='desktop'){
      await page.mouse.move(r.x+r.width*.50,r.y+r.height*.5)
      await page.mouse.down()
      await page.mouse.move(r.x+r.width*.82,r.y+r.height*.315,{steps:5})
      await page.mouse.up()
    }else{
      await send('touchStart',.5,.5)
      await send('touchMove',.82,.315)
      await send('touchEnd')
    }
    await cd.detach()
    await wait(1)
    await key('c')
    await frame()
    assert.equal(await current(),-1)
    await key('Escape')
    await key('b')
    await use('#cancel')
    assert.equal(await current(),-1)
    assert.equal(await dialog.isVisible(),false)
    await use('#reset')
    await frame()
    console.log(name,'looped with steady framing, took a photo, moved and switched after radial drag')
  }
  if(run('paving')){
    await key('p')
    await dialog.waitFor({state:'visible'})
    assert.equal(await dialog.getAttribute('data-feature'),'paving')
    await key('ArrowDown')
    await key('Enter')
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    const cursor=page.locator('#preview polygon')
    const box=await cursor.boundingBox()
    assert.ok(box && box.width>20 && box.height>10,'visible tile preview')
    const editor=await dialog.boundingBox()
    assert.ok(box.y+box.height<editor.y || box.x+box.width<editor.x,'editor leaves the cursor visible')
    const first=(await save()).paving.tiles[0]
    assert.ok(first)
    await key('2')
    await key('Enter')
    const changed=(await save()).paving.tiles
    assert.equal(changed.length,1)
    assert.notEqual(changed[0].color, first.color)
    await snap('pave')
    if(name==='desktop') await key('z')
    else await use('[aria-label="Undo last path edit"]')
    assert.deepEqual((await save()).paving.tiles,[first],'undo restores the original material')
    await key('Escape')
    await key('p')
    await key('ArrowDown')
    await key('2')
    await key('Enter')
    assert.deepEqual((await save()).paving.tiles,changed)
    await key('Escape')
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready)
    assert.deepEqual((await save()).paving.tiles,changed)
    await key('p')
    await key('ArrowDown')
    await key('Delete')
    assert.equal((await save()).paving.tiles.length,0)
    await page.evaluate(()=>new Promise(requestAnimationFrame))
    const spot=await cursor.boundingBox()
    const px=spot.x+spot.width/2, py=spot.y+spot.height/2
    if (name==='desktop') await page.mouse.click(px,py)
    else await page.touchscreen.tap(px,py)
    assert.equal((await save()).paving.tiles.length,1,'pointer placement')
    for (const turn of [1,2,3]) {
      await use('.pp-pattern')
      if(name==='desktop') await page.mouse.click(px,py)
      else await page.touchscreen.tap(px,py)
      assert.equal((await save()).paving.tiles[0].turn,turn)
    }
    await snap('patterns')
    await page.locator('#cancel').click()
    console.log(name,'placed, replaced, reloaded, erased and closed')
  }
  if(run('greenhouse')){
    await door(1)
    await walk(page,[0,1.28])
    await use('#action')
    await frame()
    const centers=await page.evaluate(()=>{
      const m=brightwick.camera
      return [...document.querySelectorAll('.gh-pot')].map((el,i)=>{
        const x=i%3*2-2, z=i<3?-2:0, b=el.getBoundingClientRect()
        const px=(1+m[0]*x+m[4]*.61+m[8]*z+m[12])*innerWidth/2
        const py=(1-m[1]*x-m[5]*.61-m[9]*z-m[13])*innerHeight/2
        return {px,py,hit:el.contains(document.elementFromPoint(px,py)),w:b.width,h:b.height}
      })
    })
    assert.equal(centers.length,6)
    assert.ok(centers.every(p=>p.hit && p.w>=44 && p.h>=44),'tap the six native planter rims directly')
    await snap('planters')
    const pot='.gh-pot[data-pot="0"]'
    const {px,py}=centers[0]
    if(name==='desktop') await page.mouse.click(px,py)
    else await page.touchscreen.tap(px,py)
    assert.equal((await save()).greenhouse.pots[0].stage,'dry')
    await use(pot)
    if(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      await frame()
      assert.equal(await page.evaluate(()=>brightwick.props),0,'skip pouring in reduced motion')
    } else await page.waitForFunction(()=>brightwick.props>=2,null,{timeout:1300})
    await snap('growing')
    await checkGL('plant and water')
    await key('Escape')
    await use('#action')
    await page.locator(pot+'[data-stage=ready]').waitFor({timeout:18000})
    await checkGL('draw the first ripe crop')
    assert.equal(await page.evaluate(()=>brightwick.props),0,'the can goes away by itself')
    await snap('bloom')
    await use(pot)
    assert.equal((await save()).bag.flower,1)
    await frame()
    assert.equal(await page.evaluate(()=>brightwick.props),1,'harvest appears in the basket')
    const seed=id=>use('.gh-seeds [data-seed="'+id+'"]')
    const nextPot=i=>'.gh-pot[data-pot="'+i+'"]'
    assert.ok(await page.locator('[data-seed=aurora]').isDisabled())
    for (const [i,id] of ['rose','turnip'].entries()) {
      await seed(id)
      await use(nextPot(i))
      await use(nextPot(i))
    }
    await page.locator(nextPot(1)+'[data-stage=ready]').waitFor({timeout:15000})
    await use(nextPot(0))
    await use(nextPot(1))
    assert.equal((await save()).bag.vegetable,1)
    assert.equal((await save()).bag.flower,2)
    await seed('aurora')
    await use(nextPot(2))
    await use(nextPot(2))
    await use('#cancel')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('brightwick.village'))
      .greenhouse.pots[2]?.stage==='ready',null,{timeout:15000})
    await checkGL('grow a flower while walking')
    await snap('crop')
    await use('#action')
    await page.locator(nextPot(2)+'[data-stage=ready]').waitFor({timeout:15000})
    await snap('aurora')
    await use(nextPot(2))
    assert.deepEqual((await save()).greenhouse.picked,['frostbell','rose','aurora'])
    for (const [i,id] of ['rose','turnip','aurora','frostbell','rose','aurora'].entries()) {
      await seed(id)
      await use(nextPot(i))
      await use(nextPot(i))
    }
    await use('#cancel')
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('brightwick.village'))
      .greenhouse.pots.every(p=>p?.stage==='ready'),null,{timeout:15000})
    await checkGL('six grown plants in 3D')
    await snap('garden')
    await use('#action')
    assert.match(await page.locator(nextPot(1)).getAttribute('aria-label'),/Harvest 2/)
    for(const i of [4,5]) assert.equal(await page.locator(nextPot(i)).getAttribute('data-paired'),'true')
    assert.equal(await page.locator(nextPot(2)).getAttribute('data-paired'),'false')
    await snap('pairing')
    await use(nextPot(1))
    assert.equal((await save()).bag.vegetable,3,'pick the surrounded turnip first for two')
    const flowers=(await save()).bag.flower
    await use(nextPot(5))
    assert.equal((await save()).bag.flower,flowers+2,'Aurora beside a rose')
    assert.equal(await page.locator(nextPot(4)).getAttribute('data-paired'),'false')
    await use('#cancel')
    await use('#leave')
    await page.waitForFunction(()=>brightwick.room===0)
    console.log(name,'entered conservatory, grew, reopened, picked, replanted and left')
  }
  if(features.has('supper')) {
    await door(2)
    await walk(page,[-2.96,1.15],[-2.96,-1.72])
    await use('#action')
    for(let n=1;n<=3;n++) {
      await use('.cook-request')
      await use('.cook-action')
      await page.waitForFunction(()=>document.querySelector('.cook-track.is-hot'))
      await use('.cook-pot')
      await frame()
      assert.equal((await save()).cooking.streak,n)
      assert.equal(await page.evaluate(()=>brightwick.props),n+1)
      assert.equal(await page.locator('.cook-request').getAttribute('data-run'),String(n))
      await snap('supper-'+n)
    }
    await use('#cancel')
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready)
    assert.equal((await save()).cooking.bestStreak,3)
    console.log(name,'three 3D suppers, guest streak and record on reload')
  }
  if(run('cooking') || run('decorating') || run('materials')) await door(2)
  if(run('cooking')){
    await walk(page,[-2.96,1.15],[-2.96,-1.72])
    await use('#action')
    await frame()
    assert.equal(await page.evaluate(()=>brightwick.props),7,'kitchen counter and six plates in the scene')
    const food=await page.evaluate(()=>{
      const m=brightwick.camera
      return [...document.querySelectorAll('.cook-chip')].map((button,i)=>{
        const x=-3+1.12*(i%3-1),z=i<3?-2.03:-1.17
        const px=(1+m[0]*x+m[4]*1.04+m[8]*z+m[12])*innerWidth/2
        const py=(1-m[1]*x-m[5]*1.04-m[9]*z-m[13])*innerHeight/2
        const b=button.getBoundingClientRect()
        return {px,py,hit:button.contains(document.elementFromPoint(px,py)),w:b.width,h:b.height}
      })
    })
    assert.equal(food.length,6)
    assert.ok(food.every(p=>p.hit && p.w>=44 && p.h>=44),'tap real plates in the kitchen '+JSON.stringify(food))
    await snap('pantry')
    const visible=await page.locator('.cook-action').evaluate(b=>
      b.getBoundingClientRect().bottom<=b.closest('dialog').getBoundingClientRect().bottom-4)
    assert.ok(visible,'the stove must be reachable without scrolling past the pantry')
    const honey=food[2]
    if(name==='desktop') await page.mouse.click(honey.px,honey.py)
    else await page.touchscreen.tap(honey.px,honey.py)
    assert.equal(await page.locator('.cook-chip-honey').getAttribute('aria-pressed'),'true')
    await use('.cook-action')
    await frame()
    assert.ok(await page.evaluate(()=>brightwick.props>=1 && brightwick.props<7),'stir with the animated spoon')
    await snap('stove')
    const spoon=await page.evaluate(()=>{
      const m=brightwick.camera
      const x=-3, z=-3.12
      const px=(1+m[0]*x+m[4]*1.59+m[8]*z+m[12])*innerWidth/2
      const py=(1-m[1]*x-m[5]*1.59-m[9]*z-m[13])*innerHeight/2
      return {px,py,pot:document.elementFromPoint(px,py)?.className}
    })
    assert.equal(spoon.pot,'cook-pot','the native pot is a live stir target')
    await page.waitForFunction(()=>document.querySelector('.cook-track.is-hot'))
    if(name==='desktop') await page.mouse.click(spoon.px,spoon.py)
    else await page.touchscreen.tap(spoon.px,spoon.py)
    assert.equal((await save()).bag.meal,1)
    assert.ok((await save()).cooking.recipes[0].ingredients.includes('honey'))
    assert.equal((await save()).cooking.recipes[0].name,'Snowberry Honey Cakes')
    await frame()
    assert.ok(await page.evaluate(()=>brightwick.props>=2),'serve the cakes on the counter')
    assert.ok((await save()).cooking.best['honey,snowberry']>=1)
    assert.match(await page.locator('.cook-shelf-title').textContent(),/1 \/ 41/)
    await snap('meal')
    await use('.cook-shelf summary')
    await use('.cook-repeat')
    await page.waitForFunction(()=>document.querySelector('.cook-track.is-hot'))
    await use('.cook-action')
    assert.equal((await save()).bag.meal,2)
    assert.equal((await save()).cooking.recipes[1].name,(await save()).cooking.recipes[0].name)
    await use('.cook-request')
    await use('.cook-action')
    await page.waitForFunction(()=>document.querySelector('.cook-track.is-hot'))
    await use('.cook-action')
    assert.equal((await save()).bag.meal,3)
    assert.equal((await save()).cooking.recipes[0].name,'Snowcap Breakfast Buns')
    const guest=['Harry','Kevin','Helen','Filippe'][walker]
    assert.ok((await page.locator('.cook-note').textContent()).includes(guest+' · “Thank'))
    await snap('guest')
    const gap=await page.evaluate(()=>document.querySelector('.cook-bar').getBoundingClientRect().top-
      document.querySelector('.cook-request').getBoundingClientRect().bottom)
    assert.ok(gap>=5,'leave space between the next guest and the served dish controls, gap '+gap)
    await use('.cook-change')
    await frame()
    assert.equal(await page.evaluate(()=>brightwick.props),7,'change the next meal on the 3D board')
    await use('.cook-pot')
    await use('.cook-cancel')
    assert.equal((await save()).bag.meal,3,'cancelling a fourth plate keeps all supplies')
    await use('.cook-action')
    await key('Escape')
    await use('#action')
    await use('#cancel')
    console.log(name,'cooked with honey, repeated, fulfilled a request, heard thanks and cancelled')
  }
  if(run('decorating')){
    await use('#edit')
    const floor=()=>use('.decor-floor summary')
    await floor()
    const cell=(x,z)=>'[data-x="'+x+'"][data-z="'+z+'"]'
    const pieces=async()=>(await save()).decorating.pieces
    await use('[data-kind="chair"]')
    await use(cell(-2,0))
    assert.equal((await pieces())[0].kind,'chair')
    await use('[data-act=rotate]')
    assert.equal((await pieces())[0].turn,1)
    await use('[data-act=move]')
    await use(cell(-3,1))
    assert.equal((await pieces())[0].x,-3)
    await snap('furniture')
    await key('Escape')
    await use('#edit')
    await floor()
    await use(cell(-3,1))
    await use('[data-act=remove]')
    assert.equal((await pieces()).length,0)
    for (const [i,kind] of ['lamp','table','chair','vase'].entries()) {
      await use('[data-kind="'+kind+'"]')
      await use(cell(i<2?-2:2,i%2))
    }
    assert.equal((await pieces()).length,4)
    const original=(await save()).bag.flower
    await use('.decor-arrange')
    assert.ok((await pieces()).find(p=>p.kind==='vase').bouquet)
    assert.equal((await save()).bag.flower,original)
    await floor()
    for(const theme of ['cranberry','pine','moonlit']) {
      await use('[data-theme="'+theme+'"]')
      assert.equal((await save()).decorating.theme,theme)
    }
    await checkInterior(true)
    await snap('themes')
    await use('#cancel')
    await snap('furnished')
    console.log(name,'placed, rotated, moved, reopened, removed and arranged four pieces')
  }
  if(run('cooking')||run('decorating')) {
    await key('g')
    await page.waitForFunction(()=>brightwick.room===0)
  }
  if(run('boutique')){
    await door(3)
    assert.ok(await page.locator('#edit').evaluate(b=>b.hidden),'no furniture editor in the shop')
    await walk(page,[0,.85])
    const photo=async selector=>{
      await frame()
      return page.locator(selector).evaluate(c=>c.toDataURL())
    }
    const mirror=()=>photo('.boutique-model')
    const clothes=[0,0,0,0], models=[]
    for(const actor of [0,1,2,3]){
      await choose(actor)
      const position=()=>page.evaluate(()=>brightwick.actors.slice(brightwick.player*4,brightwick.player*4+3).join(','))
      const original=await position()
      await use('#action')
      const base=await mirror()
      assert.equal(await position(),'0,0,0','try on the rug facing the camera')
      assert.ok(await page.locator('.boutique-stage').isVisible(),'the shop is the fitting room')
      assert.ok(await dialog.locator('button').evaluateAll(buttons=>buttons.every(button=>{
        const b=button.getBoundingClientRect()
        return b.width>=44 && b.height>=44 && b.x>=0 && b.y>=0 && b.bottom<=innerHeight && b.right<=innerWidth
      })),'all fitting controls fit on screen')
      const views=[base]
      for(let n=1;n<=18;n++) {
        await use('[data-look="'+n+'"]')
        views.push(await mirror())
        await checkGL('preview '+actor+' look '+n)
      }
      assert.equal(new Set(views).size,19,'each walker can see all nineteen outfits')
      await snap('fitting-'+actor)
      const fits=await dialog.evaluate(d=>[d.scrollWidth-d.clientWidth,d.scrollHeight-d.clientHeight])
      assert.ok(fits[0]<=1 && fits[1]<=1,name+' fitting room overflow '+fits)
      await key('e')
      assert.ok(await mirror()!==views[18],'show a second angle')
      assert.ok(Math.abs(Number((await position()).split(',')[2])-Math.PI/4)<.001,'the walker turns with the mirror')
      await key('q')
      assert.ok(await mirror()===views[18],'return to front')
      if(actor===0) {
        const rect=await page.locator('.boutique-model').boundingBox()
        const x=rect.x+rect.width*.3,y=rect.y+rect.height*.5
        await page.mouse.move(x,y)
        await page.mouse.down()
        await page.mouse.move(x+rect.width*.4,y,{steps:4})
        await page.mouse.up()
        const angle=await mirror()
        assert.ok(angle!==views[18],'drag to inspect clothes')
        const pose=await position()
        const stage=await page.locator('.boutique-stage').boundingBox()
        const sx=stage.width*.36,sy=stage.height*.36
        if(name==='desktop'){
          await page.mouse.move(sx,sy)
          await page.mouse.down()
          await page.mouse.move(sx+54,sy,{steps:4})
          await page.mouse.up()
        }else{
          const touch=await page.context().newCDPSession(page)
          const drag=(type,offset)=>touch.send('Input.dispatchTouchEvent',{type,
            touchPoints:offset==null?[]:[{id:1,x:sx+offset,y:sy}]})
          await drag('touchStart',0)
          await drag('touchMove',54)
          await drag('touchEnd')
          await touch.detach()
        }
        assert.ok(await mirror()!==angle && await position()!==pose,'drag on the shop floor also turns the mirror')
      }
      if(actor===0){
        // Archive leaves the live rail, keeps the thumbnail and reverses.
        await use('[data-look="2"]')
        await use('.boutique-archive')
        assert.ok(await page.locator('[data-look="2"]').isHidden(),'archive hides the selected look')
        assert.deepEqual((await save()).boutique.archived[0],[2],'archive is saved')
        assert.equal(await page.locator('.boutique-filter').textContent(),'Archived (1)')
        await use('.boutique-filter')
        assert.equal(await page.locator('.boutique-filter').textContent(),'Back to wardrobe')
        assert.ok(await page.locator('[data-look="2"]').isVisible(),'archived shelf keeps the thumbnail')
        await use('[data-look="2"]')
        assert.equal(await page.locator('[data-look="2"] .boutique-badge').textContent(),'Archived')
        assert.equal(await page.locator('.boutique-archive').textContent(),'Unarchive')
        await use('.boutique-archive')
        assert.deepEqual((await save()).boutique.archived[0],[],'unarchive is saved')
        assert.ok(await page.locator('[data-look="2"]').isVisible(),'unarchive restores the look')
        assert.equal(await page.locator('.boutique-filter').textContent(),'Archived (0)')
      }
      await key('Escape')
      await frame()
      assert.equal(await position(),original,'cancel restores the same spot and angle')
      assert.deepEqual((await save()).boutique.wear,clothes)
      await key('c')
      const seat='.seat[data-id="'+actor+'"] canvas'
      assert.ok(await photo(seat)===base,'cancel fits the previous outfit again')
      await key('Escape')
      await use('#action')
      const n=18-actor
      await key('1234567890-=[]asdfg'[n])
      assert.ok(await mirror()===views[n],'keyboard and pointer agree')
      if(actor%2===0) await use('.boutique-wear')
      else await key('Enter')
      clothes[actor]=n
      assert.deepEqual((await save()).boutique.wear,clothes)
      await key('c')
      models.push(await photo(seat))
      assert.ok(models[actor]===views[n],'the fitted outfit must match the wheel')
      await key('Escape')
      await checkGL('fitting '+actor)
    }
    await walk(page,[0,2.8])
    await use('#action:visible,#leave:visible')
    await page.waitForFunction(()=>brightwick.room===0)
    await snap('new-coat')
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready && brightwick.player===3)
    assert.deepEqual((await save()).boutique.wear,clothes)
    await key('c')
    for(const [id,pixels] of models.entries()) {
      const loaded=await photo('.seat[data-id="'+id+'"] canvas')
      if(loaded!==pixels) for(const [phase,source] of Object.entries({pixels,loaded}))
        writeFileSync(folder+'/'+name+'-look-'+id+'-'+phase+'.png',Buffer.from(source.split(',')[1],'base64'))
      assert.ok(loaded===pixels,'wardrobe persisted '+id)
    }
    await snap('outfits')
    await key('Escape')
    await choose(walker)
    console.log(name,'walked to Snowdrop Tailors, inspected 24 looks, cancelled, wore, matched wheel pixels and reloaded')
  }
  if(run('fishing')){
    await use('#reset')
    await frame()
    await walk(page,[0,5.5],[3,5.5],[3,3.68])
    await use('#action')
    await frame()
    assert.ok(await dialog.evaluate(el=>el.classList.contains('in-world')),'fish in the real courtyard')
    assert.equal(await page.locator('svg.fw-scene').count(),0)
    const playerAtDock=await page.evaluate(()=>brightwick.actors[brightwick.player*4])
    assert.ok(playerAtDock>3.54 && playerAtDock<4.6,'stands on the dock')
    const castPoint=async(x,z)=>{
      const aim=await page.evaluate(([x,z])=>{
        const m=brightwick.camera
        const px=(1+m[0]*x+m[4]*.024+m[8]*z+m[12])*innerWidth*.5
        const py=(1-m[1]*x-m[5]*.024-m[9]*z-m[13])*innerHeight*.5
        return {px,py,water:document.elementFromPoint(px,py)?.className}
      },[x,z])
      assert.equal(aim.water,'fw-scene')
      if(name==='desktop')await page.mouse.click(aim.px,aim.py)
      else await page.touchscreen.tap(aim.px,aim.py)
    }
    assert.equal(await page.locator('.fw-shoal').innerText(),'+200 g')
    await snap('pond')
    await castPoint(7.1,3.22)
    assert.equal(await page.locator('.fw-spot').evaluate(el=>el.selectedIndex),1,'tap the reeds')
    await frame()
    assert.ok(await page.evaluate(()=>brightwick.props>=3),'a cane, line and float')
    await use('.fw-stop')
    await key('Escape')
    await use('#action')
    await page.locator('.fw-spot').selectOption({index:1})
    await page.locator('.fw-bait').selectOption({index:1})
    await frame()
    await castPoint(6.88,3.59)
    await frame()
    assert.equal(await page.locator('#activity-body').getAttribute('data-phase'),'cast','a touch must leave the line out')
    const phase=state=>page.waitForFunction(state=>document.querySelector('#activity-body').dataset.phase===state,state)
    await phase('bite')
    await snap('bite')
    assert.ok(await page.evaluate(()=>brightwick.props>=5),'the shadow reaches the rippling float')
    const button=await page.locator('.fw-main').boundingBox()
    const point={x:button.x+button.width/2,y:button.y+button.height/2}
    const touch=await page.context().newCDPSession(page)
    const reel=async hold=>{
      if(name==='desktop') await page.keyboard[hold?'down':'up']('Space')
      else await touch.send('Input.dispatchTouchEvent',{type:hold?'touchStart':'touchEnd',touchPoints:hold?[point]:[]})
    }
    await reel(true)
    await phase('reel')
    const state=page.locator('#activity-body')
    const threshold=direction=>page.waitForFunction(direction=>{
      const bar=document.querySelector('.fw-tension-track')
      const value=Number(bar.getAttribute('aria-valuenow'))
      return document.querySelector('#activity-body').dataset.phase!=='reel' || (direction?value>=70:value<=40)
    },direction)
    for(let i=0;i<6;i++){
      await threshold(true)
      await reel(false)
      if(await state.getAttribute('data-phase')==='landed')break
      assert.equal(await state.getAttribute('data-reeling'),'false','releasing eases tension')
      await threshold(false)
      await reel(true)
    }
    await phase('landed')
    await frame()
    assert.ok(await page.evaluate(()=>brightwick.props>=1),'actual landed fish')
    await page.waitForFunction(()=>Math.abs(brightwick.camera[9]/brightwick.camera[5])<.46)
    await snap('landed')
    assert.ok(await page.locator('.fw-bait').isVisible(),'change the lure without leaving the pond')
    const rail=await page.locator('.fw-bar').boundingBox()
    assert.ok(rail.y>=65 && rail.y+rail.height<=page.viewportSize().height,'catch controls below close')
    await page.locator('.fw-bait').selectOption({index:0})
    await touch.detach()
    await use('.fw-book summary')
    assert.equal(await page.locator('.fw-pages > div').count(),6)
    assert.equal((await save()).fishing.records.filter(Boolean).length,1)
    assert.ok((await save()).fishing.best>200,'land a fish on the shoal')
    await snap('caught')
    assert.equal((await save()).bag.fish,1)
    await use('.fw-main')
    await use('#cancel')
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready)
    assert.equal((await save()).fishing.total,1)
    console.log(name,'cast, cancelled, hooked, eased, landed, recast and reloaded')
  }
  if(['paving','greenhouse','fishing','cooking'].every(run)) {
    assert.deepEqual((await save()).story.done.slice().sort(),['filippe','harry','helen','kevin'])
    assert.equal(await page.locator('#quest strong').textContent(),'Snow Ball')
    await use('#reset')
    await walk(page,[0,7.3])
    await frame()
    await use('#action')
    assert.match(await page.locator('.ball-line').textContent(),/dance|squeeze/)
    for(let i=0;i<4;i++) await use('#story-go')
    await use('#story-go')
    assert.ok((await save()).story.seen.includes('party'))
    console.log(name,'earned four favors in play and danced at the tree')
  }
  await checkGL(name+' completed activities')
  assert.deepEqual(errors,[])
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-dev-shm-usage']})
  try {
    const layouts=process.env.SMALL ? [['small',320,568],['short',568,320]]
      : [['desktop',1366,768],['portrait',390,844],['landscape',844,390]]
    const screens=layouts.filter(([name])=>!process.env.SCREEN || process.env.SCREEN===name)
    assert.ok(screens.length,'unknown screen')
    for(const [name,width,height] of screens) {
      const phone=name!=='desktop'
      const context=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:phone?2:1})
      context.setDefaultTimeout(10000)
      const page=await context.newPage()
      if(process.env.NO_MSAA) await page.addInitScript(()=>{
        const context=HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext=function(type,options) {
          return context.call(this,type,type==='webgl2'?{...options,antialias:false}:options)
        }
      })
      if(process.env.REDUCED) await page.emulateMedia({reducedMotion:'reduce'})
      await play(page,name)
      await context.close()
    }
  } finally { await browser.close() }
})().catch(error=>{console.error(error);process.exitCode=1})
