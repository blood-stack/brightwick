import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {host} from '../scripts/multiplayer.mjs'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright')
const dir=mkdtempSync(tmpdir()+'/village-')
const code='a-test-only-village-code'
const server=host(dir,code)
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors=[]
async function open(name,mobile=false){
  const page=await browser.newPage({viewport:mobile?{width:390,height:760}:{width:680,height:480},hasTouch:mobile})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400 && ![401,403].includes(r.status())) errors.push([r.status(),r.url()])})
  await page.goto('http://127.0.0.1:'+server.address().port+'/'+name+'?bench')
  const input=page.getByLabel('Private access code')
  if(!mobile){
    await input.fill('incorrect')
    await page.getByRole('button',{name:'Join village'}).click()
    await page.getByText('Incorrect code. Try again.').waitFor()
  }
  await input.fill(code)
  await page.getByRole('button',{name:'Join village'}).click()
  await page.waitForFunction(()=>window.brightwick?.ready)
  assert.equal(await page.evaluate(()=>brightwick.player),Number(name==='helen'))
  assert.equal(await page.evaluate(()=>localStorage.getItem('brightwick.village')),null)
  return page
}
const x=(page,id)=>page.evaluate(i=>brightwick.actors[i*4],id)
async function move(page,id,key){
  const start=await x(page,id)
  await page.keyboard.down(key)
  await page.waitForFunction(([id,start])=>Math.abs(brightwick.actors[id*4]-start)>.26,[id,start])
  await page.keyboard.up(key)
  await page.waitForTimeout(900)
  return x(page,id)
}
try {
  const k=await open('kevin'),h=await open('helen')
  const a=await move(k,0,'a'),b=await move(h,1,'d')
  for(const [page,id,pos] of [[h,0,a],[k,1,b]]){
    await page.waitForFunction(([id,pos])=>Math.abs(brightwick.actors[id*4]-pos)<.08,[id,pos])
  }
  await k.keyboard.press('p')
  await k.getByRole('button',{name:'Erase paths',exact:true}).click()
  await k.keyboard.press('Escape')
  await h.waitForResponse(async r=>r.request().method()==='POST' && (await r.json()).save?.paving.tool==='erase')
  await h.keyboard.press('p')
  assert.equal(await h.getByRole('button',{name:'Erase paths',exact:true}).getAttribute('aria-pressed'),'true')
  await h.getByRole('button',{name:'Paint paths',exact:true}).click()
  assert.equal(await h.locator('#save-status').textContent(),'Shared village')
  await h.keyboard.press('Escape')
  await k.waitForResponse(async r=>r.request().method()==='POST' && (await r.json()).save?.paving.tool==='paint')
  assert.ok(Math.abs(await x(h,0)-a)<.08 && Math.abs(await x(k,1)-b)<.08)
  for(const [old,name,pos,id] of [[k,'kevin',a,0],[h,'helen',b,1]]){
    const phone=await open(name,true)
    await old.getByText('Another device took control.',{exact:false}).waitFor()
    assert.ok(Math.abs(await x(phone,id)-pos)<.08)
    assert.equal(await phone.locator('#switch').isDisabled(),true)
    assert.equal(await phone.locator('#start-over').isDisabled(),true)
  }
  assert.deepEqual(errors,[])
  console.log('Four browser contexts passed')
} finally {
  console.log('Browser errors',errors)
  await browser.close()
  server.close()
  rmSync(dir,{recursive:true,force:true})
}
