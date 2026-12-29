const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
async function play(browser,width,height){
  const touch=width<900
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:touch?'reduce':'no-preference'})
  page.setDefaultTimeout(18000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(process.argv[2])
  const bubble=page.locator('#thoughts button[aria-label="Ask Harry about the pond"]:enabled')
  const answers=page.locator('#replies button')
  const chat=page.locator('#greeting')
  const use=button=>touch?button.tap():button.click()
  const replies=new Set()
  for(let n=0;n<3;n++){
    if(n===0 && !touch){
      await bubble.waitFor()
      await page.waitForFunction(()=>document.querySelector('#talk').getAttribute('aria-label')==='Ask Harry')
      await page.keyboard.press('e')
    }else await use(bubble)
    await answers.first().waitFor()
    assert.equal(await answers.count(),3)
    assert.match(await chat.innerText(),/fish/)
    for(const button of await answers.all()){
      const b=await button.boundingBox()
      assert.ok(b.width>=44 && b.height>=44 && b.y+b.height<=height)
    }
    if(touch)await use(answers.nth(n))
    else await page.keyboard.press(String(n+1))
    await answers.first().waitFor({state:'hidden'})
    replies.add(await chat.locator('em').innerText())
    await use(chat)
    await chat.waitFor({state:'hidden'})
  }
  assert.equal(replies.size,3)
  assert.deepEqual(errors,[])
  console.log(width,height,[...replies])
  await page.close()
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--disable-dev-shm-usage']})
  try{for(const [w,h] of [[1366,768],[320,568],[568,320]])await play(browser,w,h)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
