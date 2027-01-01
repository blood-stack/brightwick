// Use the Wardrobe viewer's own materials, lighting and original full-resolution meshes.
// Pin the camera and block the optional cloth-motion download for still comparisons.
const {chromium}=require('playwright-core')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const root='https://wardrobe-physika.floralbox256.chatgpt.site/'
const dir='captures/tailor'
const rows=fs.readFileSync('scripts/wardrobe.sha256','utf8').trim().split('\n').map(line=>line.split(/\s+/)).filter(([sha])=>sha!=='retired')
async function run(){
  fs.mkdirSync(dir,{recursive:true})
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage({viewport:{width:800,height:800},reducedMotion:'reduce'})
    await page.route(root+'parts/*',route=>{
      const [sha,key]=rows.find(([hash])=>route.request().url().endsWith(hash))??[]
      if(!key)return route.abort()
      const body=fs.readFileSync('.blood/wardrobe/'+key+'.gz')
      if(createHash('sha256').update(body).digest('hex')!==sha)throw Error(key)
      return route.fulfill({body})
    })
    await page.route(root,async route=>{
      const response=await route.fetch()
      const marker='function AD(e,A){'
      const html=await response.text()
      if(!html.includes(marker))throw Error('Review the current Wardrobe viewer camera controls')
      const body=html.replace(marker,'window.setView=yaw=>{CA.auto=false;II.yaw=yaw;II.tilt=.16;vI=true};'+marker)
      await route.fulfill({response,body})
    })
    for(const [,key] of rows){
      if(process.argv[2]!==undefined && process.argv[2]!=='--sample' && rows.findIndex(row=>row[1]===key)%2!==Number(process.argv[2]))continue
      if(fs.existsSync(dir+'/'+key+'-3.png'))continue
      await page.goto('about:blank')
      await page.goto(root+'#piece/'+key,{waitUntil:'domcontentloaded'})
      await page.addStyleTag({content:'#model{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important} #viewer>*:not(#model),#model>*{visibility:hidden!important}'})
      await page.waitForFunction(k=>document.querySelector('#download:enabled') && location.hash==='#piece/'+k && window.setView!==undefined,key,{timeout:20000})
      await page.waitForTimeout(500)
      for(let view=0;view<4;view++){
        await page.evaluate(v=>{
          window.setView(v*Math.PI/2)
          return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
        },view)
        await page.screenshot({path:dir+'/'+key+'-'+view+'.png'})
      }
      console.log(key)
      if(process.argv.includes('--sample'))break
    }
  } finally {await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
