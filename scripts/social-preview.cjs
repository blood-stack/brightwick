// Capture a real game in a clean Chrome profile and lay out the public card.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {readFileSync,writeFileSync}=require('node:fs')
const url=new URL(process.argv[2])
assert.ok(['127.0.0.1','localhost'].includes(url.hostname),'Use the local game URL')
url.searchParams.set('bench','')

async function capture(browser) {
  const page=await browser.newPage({viewport:{width:1440,height:880},reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  const key=k=>page.keyboard.press(k)
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url.href)
  await page.waitForFunction(()=>window.brightwick?.ready && !document.querySelector('#talk').hidden)
  assert.equal(await page.title(),readFileSync('web/index.html','utf8').match(/<title>(.*?)<\/title>/)[1])
  const headline=await page.locator('meta[property="og:title"]').getAttribute('content')
  const logo=readFileSync('web/brightwick.svg').toString('base64')
  await page.mouse.move(600,340)
  await page.mouse.wheel(0,-1800)
  await frame()
  const village=await page.screenshot({type:'jpeg',quality:93})
  await key('Home')
  await page.getByRole('button',{name:'Talk to Filippe'}).click()
  await page.locator('#greeting').waitFor()
  await frame()
  assert.match(await page.locator('#greeting strong').textContent(),/Filippe/)
  const chat=await page.screenshot({type:'jpeg',quality:93})
  await key('Escape')
  await page.setViewportSize({width:1680,height:1440})
  await key('j')
  await page.locator('.star-page').waitFor()
  await frame()
  const clip=await page.evaluate(()=>{
    const {camera:m,actors:a}=brightwick
    const feet=[0,4,8,12].map(i=>[(1+m[0]*a[i]+m[8]*a[i+1]+m[12])*innerWidth/2,
      (1-m[1]*a[i]-m[9]*a[i+1]-m[13])*innerHeight/2])
    return {x:Math.round((feet[0][0]+feet[3][0])/2)-400,y:Math.round(feet[0][1])-537,width:800,height:640}
  })
  const group=await page.screenshot({clip})
  assert.deepEqual(errors,[])
  const card=await browser.newPage({viewport:{width:1280,height:640}})
  await card.setContent(`<style>
    body{margin:0;display:flex;background:#123e38;color:#fff4d7}
    main{width:480px;display:grid;place-items:center;align-content:center;gap:24px}
    h1{font:700 32px Georgia;margin:0;text-align:center}
    main img{width:434px}
    </style><main><img src="data:image/svg+xml;base64,${logo}"><h1></h1></main>
    <img src="data:image/png;base64,${group.toString('base64')}">`)
  await card.locator('h1').evaluate((h,text)=>{h.textContent=text},headline.split(' · ')[1])
  await card.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
  assert.ok(await card.locator('h1').evaluate(h=>h.clientWidth<463 && h.clientHeight<64))
  const image=await card.screenshot()
  assert.ok(image.length<1_000_000 && image.readUInt32BE(16)===1280 && image.readUInt32BE(20)===640)
  for(const [path,bytes] of [['courtyard.jpg',village],['filippe.jpg',chat],['social-preview.png',image]]) {
    writeFileSync('assets/'+path,bytes)
    console.log(path,bytes.length)
  }
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu']})
  try {await capture(browser)} finally {await browser.close()}
})().catch(error=>{ console.error(error);process.exitCode=1 })
