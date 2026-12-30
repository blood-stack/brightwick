import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {host} from '../scripts/multiplayer.mjs'
import {features} from '../web/adventures.js'

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const roles=['kevin','helen']
const leaders=[3,2]

async function paired(places,play,joinAt){
  const dir=mkdtempSync(tmpdir()+'/brightwick-pair-')
  const file=dir+'/village.json'
  const save={version:1,layout:4,camping:{version:1,trip:{protein:'tofu'}}}
  writeFileSync(file,JSON.stringify({save,places}))
  let clock=1000000
  const server=host(dir,undefined,joinAt?{now:()=>clock}:{})
  const pages=[],errors=[]
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    for(const [id,role] of roles.entries()){
      const page=await browser.newPage({viewport:{width:680,height:480}})
      pages.push(page)
      page.on('pageerror',e=>errors.push(e.message))
      // The render loop catches frame errors and attempts a reboot.
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      await page.goto('http://127.0.0.1:'+server.address().port+'/'+role+'?bench')
      await page.waitForFunction(()=>window.brightwick?.ready)
      assert.deepEqual(await page.evaluate(()=>[brightwick.player,brightwick.room]),[id,places[id].room])
      if(joinAt&&id===1){
        clock+=joinAt
        await page.locator('#adventure-invite button').first().click()
      }else{
        await page.keyboard.press('f')
        await page.locator('#adventure-leader > button').nth(leaders[id]).click()
      }
      await page.locator('#activity[open]').waitFor()
    }
    await play(pages,file,ms=>clock+=ms)
    for(const page of pages){
      assert.equal(await page.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getError()),0)
    }
  }finally{
    await Promise.all(pages.map(page=>page.close()))
    server.closeAllConnections()
    server.close()
    rmSync(dir,{recursive:true,force:true})
    assert.deepEqual(errors,[])
  }
}

async function saved(page,file,kind){
  // The last caption can render before the next multiplayer exchange.
  await page.waitForResponse(async response=>response.request().method()==='POST' &&
    (await response.json()).save?.[kind]?.done===true)
  assert.equal(JSON.parse(readFileSync(file,'utf8')).save[kind].done,true)
}

async function bedtime(pages,file,advance,delay){
  const [kevin,helen]=pages
  for(const page of pages)await page.getByText(/Sweet dreams/).waitFor()
  advance(4600)
  for(const page of pages)await page.getByText(/one of you tap Done/).waitFor()
  await saved(pages[0],file,'bedtime')
  // Keep Kevin one scene behind without stalling the transport's idle polls.
  let stale
  if(delay)await kevin.route('**/kevin',async route=>{
    const action=route.request().postDataJSON()?.action
    if(action?.kind==='leave')stale=await (await route.fetch()).json()
    else if(action||!stale)return route.continue()
    await route.fulfill({json:stale})
  })
  const responseFor=(page,kind)=>page.waitForResponse(response=>
    response.request().method()==='POST' && response.request().postDataJSON()?.action?.kind===kind)
  async function click(page,kind,name){
    const [response]=await Promise.all([
      responseFor(page,kind),page.getByRole('button',{name,exact:true}).click()
    ])
    return response.json()
  }
  const old=await click(kevin,'leave','Done')
  const replay=await click(helen,'replay','Replay')
  assert.notEqual(replay.scene.id,old.scene.id)
  await helen.getByText(/Harry Pawter says goodnight/).waitFor({timeout:5000})
  if(delay){
    const poll=await responseFor(kevin,undefined)
    assert.equal((await poll.json()).scene.id,old.scene.id)
    assert.equal(await kevin.getByRole('button',{name:'Join bedtime'}).isVisible(),false,
      'Completed bedtime must stay retired during a delayed poll')
    await kevin.unroute('**/kevin')
  }
  const joined=await click(kevin,'join','Join bedtime')
  assert.equal(joined.ack.accepted,true)
  assert.equal(joined.scene.id,replay.scene.id)
  assert.deepEqual(joined.scene.participants,[1,0])
  await kevin.locator('#activity[open]').waitFor()
  advance(5500)
  for(const page of pages)await page.getByText(/Sweet dreams/).waitFor()
  advance(4700)
  await helen.getByRole('button',{name:'Done',exact:true}).click()
  await kevin.getByRole('button',{name:'Replay'}).click()
  await kevin.getByText(/Harry Pawter says goodnight/).waitFor({timeout:5000})
  console.log('🌙 Both players replayed bedtime after joining from opposite ends of the room')
}

async function swim(pages,file,advance){
  for(const page of pages){
    await page.getByText(/doggy paddle/).waitFor()
    await page.waitForFunction(()=>brightwick.props>0)
  }
  advance(3900)
  for(const page of pages)await page.getByText(/front crawl!/).waitFor()
  advance(3500)
  for(const page of pages)await page.getByText(/Choose Done/).waitFor()
  await saved(pages[0],file,'swim')
  await pages[0].getByRole('button',{name:'Done',exact:true}).click()
  await pages[1].getByRole('button',{name:'Replay'}).click()
  await pages[1].getByText(/Just my toes/).waitFor({timeout:5000})
  console.log('🏊 Helen joined Harry’s swim during the paddle and both players finished the crawl')
}

async function cast(pages){
  await Promise.all(pages.map(async page=>{
    await page.locator('.fw-main').waitFor()
    // A complete idle frame draws rod, ripples, shoal, net and spotter cue.
    await page.waitForFunction(()=>brightwick.props>=13)
    // Hold at the first settled float while both real network polls catch up.
    // These pages close after this cast, before either player needs a bite.
    await page.evaluate(()=>{
      const frame=window.requestAnimationFrame.bind(window)
      const panel=document.querySelector('.fw-main').closest('[data-phase]')
      let settled
      window.requestAnimationFrame=callback=>frame(now=>{
        callback(settled??now)
        if(panel.dataset.phase==='wait')settled??=now
      })
      return new Promise(frame)
    })
  }))
  const starts=pages.map((page,id)=>page.waitForResponse(async response=>{
    if(response.request().method()!=='POST')return false
    const cast=(await response.json()).casts?.[id]
    return cast?.phase==='cast' && cast.leader===leaders[id] && cast.bank===id
  }))
  const seen=pages.map(page=>page.waitForResponse(async response=>{
    if(response.request().method()!=='POST')return false
    const {casts}=await response.json()
    return leaders.every((leader,id)=>casts?.[id]?.leader===leader &&
      casts[id].bank===id && casts[id].phase==='wait')
  }))
  await Promise.all([...starts,...seen,...pages.map(page=>page.keyboard.press('Space'))])
  console.log('🎣 Harry and Filippe cast from opposite banks on both screens')
}

async function strike(pages,file){
  // Hold both requests until neither client can see the other's first hit.
  const release=Promise.withResolvers()
  const hits=[]
  for(const [id,page] of pages.entries())await page.route('**/'+roles[id],async route=>{
    const action=route.request().postDataJSON()?.action
    if(action?.kind==='strike' && action.payload.stage===0){
      hits.push(action.payload.seam)
      if(hits.length===2)release.resolve()
      await release.promise
    }
    await route.continue()
  })
  const button=(page,name)=>page.getByRole('button',{name})
  try{
    await Promise.all(pages.map(page=>button(page,/Strike/).click()))
    await Promise.all(pages.map(page=>button(page,/Break ore/).waitFor()))
    assert.deepEqual(hits,[0,0])
    await button(pages[1],/Break ore/).click()
    await Promise.all(pages.map(page=>button(page,/Collected/).waitFor()))
    assert.deepEqual(JSON.parse(readFileSync(file,'utf8')).save.mine.totals,[1,0,0])
    console.log('⛏️ Two simultaneous first strikes and one peer break awarded one copper')
  }finally{release.resolve()}
}

try{
  if(features.bedtime.enabled)for(const delay of [false,true]){
    await paired([1,2.85].map(z=>({room:7,x:0,z,yaw:0})),(...args)=>bedtime(...args,delay),5600)
  }
  if(features.swim.enabled)await paired([.25,2.85].map(z=>({room:6,x:0,z,yaw:0})),swim,7700)
  await paired([-6,5].map(x=>({room:8,x,z:-4.4,yaw:0})),cast)
  if(features.mine.enabled)await paired(roles.map(()=>({room:9,x:-4,z:-1.5,yaw:0,variant:0})),strike)
}finally{await browser.close()}
