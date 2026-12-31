// Render a family portrait with the real village, outfits and group-photo poses.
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
  const data=game.frame([0,0,0,0,2,1.27,0,8],0,1)
  data.actors[0]=-.52
  data.actors[1]=1.65
  data.actors[4]=.52
  gather(data,3000,1280,640,undefined,-.55)
  data.daySeconds=52
  // A low perspective camera fits the roof behind the family on the compass.
  const y=.79,z=8.35,angle=.20,f=2.65
  const c=Math.cos(angle),s=Math.sin(angle)
  const depth=c*z-s*y
  data.camera.set([
    f/2,0,0,0, 0,f*c,s*1.003,s, 0,f*s,-c*1.003,-c,
    0,-f*(y*c+z*s),depth*1.003-.2,depth
  ])
  const gpu=renderer(gl,data)
  gpu.draw(data,12,0)
  await new Promise(resolve=>setTimeout(resolve,1200))
  gpu.draw(data,12,0)
  if(gl.getError())throw Error('WebGL error while rendering the estate')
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
  const village=await page.screenshot({type:'jpeg',quality:94})
  const logo=readFileSync('web/brightwick.svg').toString('base64')
  await page.evaluate(async logo=>{
    const img=new Image()
    img.src='data:image/svg+xml;base64,'+logo
    img.style='position:absolute;top:12px;left:50%;transform:translateX(-50%);width:394px'
    await img.decode()
    document.body.append(img)
  },logo)
  const image=await page.screenshot()
  assert.ok(image.length<1_000_000 && image.readUInt32BE(16)===1280 && image.readUInt32BE(20)===640)
  for(const [name,bytes] of [['courtyard.jpg',village],['social-preview.png',image]]){
    writeFileSync('assets/'+name,bytes)
    console.log('📷',name,bytes.length)
  }
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=gl']})
  try {await capture(browser)} finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
