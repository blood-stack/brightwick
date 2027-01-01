// Render a family portrait with the real drawing room, outfits and group-photo poses.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {readFileSync,writeFileSync}=require('node:fs')
const url=new URL(process.argv[2])
assert.ok(['127.0.0.1','localhost'].includes(url.hostname),'Use the local game URL')

async function portrait(){
  const {owner}=await import('./runtime.js')
  const {renderer}=await import('./renderer.js')
  const {gather}=await import('./emote-friends.js')
  const game=await owner(await (await fetch('./brightwick.wasm')).arrayBuffer())
  const canvas=document.querySelector('canvas')
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true})
  const {frameActivity}=await import('./scene.js')
  game.arrange(2,[])
  game.arrange(11,[])
  const data=game.frame([0,0,0,0,2,1.27,0,8],0,1)
  if(data.room!==11 || data.visibilityEnds.length<9) throw Error('Build the furnished drawing room first')
  data.actors[0]=-.52
  data.actors[1]=1.1
  data.actors[4]=.52
  gather(data,3000,1280,640)
  // The indoor group pose leaves the walking shadows at the doorway.
  // Match each one to its portrait position on the 35 mm rug.
  const {scene,instances,groupActors}=data
  for(let i=0;i<4;i++){
    const shadow=(scene[26]+i)*16
    instances[shadow+12]=groupActors[i*4]
    instances[shadow+13]=.035
    instances[shadow+14]=groupActors[i*4+1]
  }
  data.lightSeconds=125
  frameActivity(data.camera,1280,640,[0,1.39,0],[9.6,4.8],{tilt:.47})
  const gpu=renderer(gl,data)
  gpu.draw(data,12,0)
  await new Promise(resolve=>setTimeout(resolve,1200))
  gpu.draw(data,12,0)
  if(gl.getError())throw Error('WebGL error while rendering the drawing room')
}

async function capture(browser){
  const page=await browser.newPage({viewport:{width:1280,height:640}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(!r.ok())errors.push(r.url())})
  await page.route(new URL('/portrait',url).href,route=>route.fulfill({contentType:'text/html',
    body:'<style>body{margin:0} canvas{display:block;width:100%}</style><canvas width="2560" height="1280"></canvas>'}))
  await page.goto(new URL('/portrait',url).href)
  await page.evaluate(portrait)
  assert.deepEqual(errors,[])
  const room=await page.screenshot({type:'jpeg',quality:94})
  const logo=readFileSync('web/brightwick.svg').toString('base64')
  const version=readFileSync('web/index.html','utf8').match(/<title>Brightwick (\d+\.\d+)\./)[1]
  await page.evaluate(async ({logo,version})=>{
    const img=new Image()
    img.src='data:image/svg+xml;base64,'+logo
    img.width=328
    const brand=document.createElement('div')
    brand.style='position:absolute;top:16px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:12px;color:#ffe1a3;font:bold 52px Georgia,serif'
    await img.decode()
    brand.append(img,version)
    document.body.append(brand)
  },{logo,version})
  const image=await page.screenshot()
  assert.ok(image.length<1_000_000 && image.readUInt32BE(16)===1280 && image.readUInt32BE(20)===640)
  for(const [name,bytes] of [['drawing-room.jpg',room],['social-preview.png',image]]){
    writeFileSync('assets/'+name,bytes)
    console.log('📷',name,bytes.length)
  }
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',ignoreDefaultArgs:['--disable-gpu'],args:['--enable-gpu','--use-angle=gl']})
  try {await capture(browser)} finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
