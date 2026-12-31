// Verify activity close-ups and the dance camera frame the canvas, not the
// window, in Google Chrome. Run against a built preview:
//   node scripts/activity-view-chrome.cjs http://127.0.0.1:3002
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')

const save={
  version:1,layout:5,place:{room:0,x:-9.5,z:5,yaw:0}
}

async function axisScales(page){
  return page.evaluate(()=>{
    const m=brightwick.camera, c=document.querySelector('canvas')
    return [c.clientWidth*Math.hypot(m[0],m[4],m[8]),
      c.clientHeight*Math.hypot(m[1],m[5],m[9])]
  })
}
async function settings(page,percent,square){
  await page.evaluate(async ({percent,square})=>{
    const slider=document.querySelector('#view-width')
    slider.value=percent
    slider.dispatchEvent(new Event('input',{bubbles:true}))
    const box=document.querySelector('#square')
    if(box.checked!==square) box.click()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  },{percent,square})
}

async function checkView(page,label){
  for(const [width,height] of [[1280,720],[390,844],[568,320]]){
    await page.setViewportSize({width,height})
    for(const percent of [100,50,75]) for(const square of [false,true]){
      await settings(page,percent,square)
      await page.waitForTimeout(250)
      const [x,y]=await axisScales(page)
      const mode=JSON.stringify({label,width,height,percent,square,x,y})
      assert.ok(x>0 && Math.abs(x-y)<.02*y,'horizontal scale must match vertical: '+mode)
    }
  }
}

async function boot(browser,url){
  const page=await browser.newPage({viewport:{width:1280,height:720}})
  page.on('pageerror',error=>console.error('page error:',error.message))
  await page.addInitScript(save=>localStorage.setItem('brightwick.village',JSON.stringify(save)),save)
  await page.goto(url.href)
  await page.waitForFunction(()=>window.brightwick?.ready,null,{timeout:60000})
  await page.evaluate(()=>brightwick.quality=5)
  return page
}

async function check(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try{
    const url=new URL(process.argv[2])
    url.searchParams.set('bench','')
    const bench=await boot(browser,url)
    assert.equal(await bench.evaluate(()=>brightwick.room),0)
    await bench.waitForTimeout(400)
    await bench.keyboard.press('f')
    await bench.waitForFunction(()=>document.querySelector('#activity').dataset.feature==='playground')
    await checkView(bench,'bench')
    await bench.close()
    console.log('✓ Bench close-up matches the canvas')

    const dance=await boot(browser,url)
    await dance.waitForTimeout(400)
    await dance.keyboard.press('b')
    await dance.waitForFunction(()=>document.querySelector('#activity').dataset.feature==='emotes')
    await dance.keyboard.press('1')
    await dance.waitForTimeout(600)
    await checkView(dance,'dance')
    await dance.close()
    console.log('✓ Dance framing matches the canvas')
  } finally {await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1})
