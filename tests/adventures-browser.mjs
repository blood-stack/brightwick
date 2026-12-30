import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {host} from '../scripts/multiplayer.mjs'
import {features} from '../web/adventures.js'

const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const roles=['kevin','helen']
const leaders=[3,2]

async function paired(places,play){
  const dir=mkdtempSync(tmpdir()+'/brightwick-pair-')
  const file=dir+'/village.json'
  const save={version:1,layout:4,camping:{version:1,trip:{protein:'tofu'}}}
  writeFileSync(file,JSON.stringify({save,places}))
  let clock=1000000
  const server=host(dir,undefined,play===swim?{now:()=>clock}:{})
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
      if(play===swim&&id===1){
        clock+=7700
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

async function swim(pages,file,advance){
  for(const page of pages){
    await page.getByText(/doggy paddle/).waitFor()
    await page.waitForFunction(()=>brightwick.props>0)
  }
  advance(3900)
  for(const page of pages)await page.getByText(/front crawl!/).waitFor()
  advance(3500)
  for(const page of pages)await page.getByText(/Choose Done/).waitFor()
  assert.equal(JSON.parse(readFileSync(file,'utf8')).save.swim.done,true)
  await pages[0].getByRole('button',{name:'Done',exact:true}).click()
  await pages[1].waitForFunction(()=>!document.querySelector('[aria-keyshortcuts="R"]').disabled)
  console.log('🏊 Helen joined Harry’s swim during the paddle and both players finished the crawl')
}

async function cast(pages){
  await Promise.all(pages.map(async page=>{
    await page.locator('.fw-main').waitFor()
    // A complete idle frame draws rod, ripples, shoal, net and spotter cue.
    await page.waitForFunction(()=>brightwick.props>=13)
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
  if(features.swim.enabled)await paired(roles.map(()=>({room:6,x:0,z:.25,yaw:0})),swim)
  await paired([-6,5].map(x=>({room:8,x,z:-4.4,yaw:0})),cast)
  if(features.mine.enabled)await paired(roles.map(()=>({room:9,x:-4,z:-1.5,yaw:0,variant:0})),strike)
}finally{await browser.close()}
