// Run from a fresh checkout. With --browser <game URL>, also save controlled
// frames from the live WebGL renderer for a visual check of the stroke.
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {prepareVercel} from './prepare.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const {values:flags}=parseArgs({options:{
  'dry-run':{type:'boolean'},plain:{type:'boolean'},browser:{type:'string'},
  cdp:{type:'string',default:'http://127.0.0.1:9222'}
}})
const log=(icon,message)=>console.log(flags.plain?message:icon+' '+message)
const tests=['canoe','star-lake','openvfx','wardrobe-import','audio','adventure-network']

async function stage(){
  const {owner}=await import('./runtime.js')
  const {renderer}=await import('./renderer.js')
  const canoe=await import('./canoe.js')
  const bytes=async name=>new Uint8Array(await (await fetch(name)).arrayBuffer())
  const game=await owner(await bytes('brightwick.wasm'),null,await bytes('wardrobe.bin'))
  const canvas=document.querySelector('canvas')
  const w=canvas.width=innerWidth,h=canvas.height=innerHeight
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true})
  if(!gl)throw Error('WebGL2 required for the canoe check')
  game.arrange(4,[])
  game.arrange(8,[],w===390?[6,8,10,7]:[0,0,0,0])
  const frame=()=>game.frame([0,0,0,0,w/h,1.27,0,8],0,1)
  const gpu=renderer(gl,frame())
  let ms=0
  const root=document.querySelector('#activity-body')
  document.querySelector('#activity').showModal()
  const ctx={root,model:game.model,leader:3,elapsed:()=>ms,send:()=>true}
  const scene=canoe.open(ctx)
  window.drawCanoe=time=>{
    ctx.now=ms=time
    scene.frame()
    if(ms===5000)scene.key({code:'KeyF'})
    const f=frame()
    scene.view(f,w,h)
    gpu.draw(f,time/1000,1)
    const error=gl.getError()
    if(error)throw Error('WebGL '+error+' at '+ms+' ms')
    return root.querySelector('.ball-caption').textContent
  }
  window.drawCanoe(0)
}

async function inspect(){
  const {chromium}=createRequire(import.meta.url)('playwright-core')
  const browser=flags.cdp==='chrome'
    ?await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
    :await chromium.connectOverCDP(flags.cdp)
  const folder='captures/canoe'
  mkdirSync(folder,{recursive:true})
  try{
    for(const [width,height] of [[1280,720],[390,844],[568,320]]){
      const page=await browser.newPage({viewport:{width,height}})
      try{
        const errors=[]
        page.on('pageerror',e=>errors.push(e.message))
        await page.goto(new URL('runtime.js',flags.browser).href)
        await page.setContent('<canvas></canvas><dialog id="activity" class="in-world" data-feature="canoe"><div id="activity-body"></div></dialog>')
        for(const name of ['style','village','party'])await page.addStyleTag({url:new URL(name+'.css',flags.browser).href})
        await page.evaluate(stage)
        for(const time of [2450,2850,3650,5000,6000,7200,11320,17000,20000]){
          const caption=await page.evaluate(t=>window.drawCanoe(t),time)
          if(time===6000 && !caption.includes('Harry waves back'))throw Error('Missing wave response')
          await page.screenshot({path:folder+'/'+width+'-'+time+'.png',timeout:12000})
        }
        if(errors.length)throw Error(errors.join(', '))
        log('📷',width+'x'+height+' frames in '+folder)
      }finally{await page.close()}
    }
  }finally{await browser.close()}
}

try{
  prepareVercel(true)
  const installed=existsSync('web/brightwick.wasm')
  if(installed && !readFileSync('web/brightwick.wasm').equals(readFileSync('deploy/brightwick.wasm')))
    throw Error('Local Wasm differs from deploy/. Check local Blood changes before rebuilding.')
  if(flags['dry-run']){
    if(!installed)log('🧱','Would install the verified release Wasm')
    log('🔎','Would check '+tests.join(', ')+(flags.browser?' and capture browser frames':''))
  }else{
    if(!installed)prepareVercel()
    for(const test of tests){
      log('🔎','Checking '+test)
      execFileSync(process.execPath,['tests/'+test+'.mjs'],{stdio:['ignore','ignore','inherit']})
    }
    if(flags.browser)await inspect()
    log('✅','Canoe checks passed')
  }
}catch(error){
  console.error((flags.plain?'':'❌ ')+'Canoe verification failed. '+error.message)
  process.exitCode=1
}
