// Reproduce the greeting on an isolated canvas without touching the player's save.
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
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

async function stage(antialias){
  const {owner}=await import('./runtime.js')
  const {renderer}=await import('./renderer.js')
  const game=await owner(await (await fetch('brightwick.wasm')).arrayBuffer())
  const canvas=document.querySelector('canvas'),w=canvas.width=innerWidth,h=canvas.height=innerHeight
  const gl=canvas.getContext('webgl2',{antialias,alpha:false,preserveDrawingBuffer:true})
  if(!gl)throw Error('WebGL2 required for visibility checks')
  const gpu=renderer(gl,game.frame([0,0,0,0,w/h,1.27,5],0,1))
  // The renderer uploads this surface sheet asynchronously. Wait for the
  // shared image resource and compare every frame in one browser task so a
  // cold network load cannot change the material between samples.
  const sheet=new Image()
  sheet.src='./world-textures.jpg'
  await sheet.decode()
  await new Promise(requestAnimationFrame)
  for(const [id,x] of [[0,-.56],[3,.56]]){
    game.select(id)
    if(!game.resume({room:0,x,z:8,yaw:0}))throw Error('Invalid greeting position')
  }
  game.select(0)
  game.turn(0,.12)
  const frame=game.frame([0,0,0,0,w/h,1.27,5,-3],0,1)
  const results={}
  const captures={}
  for(const mode of ['clear','photo','play','photoAgain']){
    const data={...frame,reducedMotion:true}
    if(mode==='photo'||mode==='photoAgain')data.photo={light:0,filter:0,exposure:1}
    if(mode==='clear'){
      // Reference only. Keep the baked shadows and remove the tree from
      // the color pass. Read only the interior of the two heads.
      data.scene=frame.scene.slice()
      data.scene[1]=frame.objects[1]
    }
    gpu.draw(data,1,5)
    const m=frame.camera
    results[mode]=[0,3].map(id=>{
      const x=frame.actors[id*4],y=id===0?1.36:.66,z=frame.actors[id*4+1]
      const cx=(m[0]*x+m[4]*y+m[8]*z+m[12]+1)*w/2
      const cy=(m[1]*x+m[5]*y+m[9]*z+m[13]+1)*h/2
      const r=Math.max(3,Math.floor(w*m[0]*.055))
      const pixels=new Uint8Array(r*r*16)
      gl.readPixels(Math.floor(cx-r),Math.floor(cy-r),2*r,2*r,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      return pixels
    })
    const err=gl.getError()
    if(err)throw Error('WebGL '+err+' on '+mode)
    if(mode==='photo'||mode==='play')captures[mode]=canvas.toDataURL('image/png').split(',')[1]
  }
  const values=results.photo.map((photo,id)=>{
    let gap=0,error=0,restore=0
    for(let i=0;i<photo.length;i++)if(i%4!==3){
      const clear=results.clear[id][i],play=results.play[id][i]
      gap+=Math.abs(photo[i]-clear)
      error+=Math.abs(play-(.2*photo[i]+.8*clear))
      restore+=Math.abs(photo[i]-results.photoAgain[id][i])
    }
    const n=photo.length*.75
    return {gap:gap/n,error:error/n,restore:restore/n,samples:gl.getParameter(gl.SAMPLES)}
  })
  return {values,captures}
}

async function inspect(){
  const {chromium}=createRequire(import.meta.url)('playwright-core')
  const browser=flags.cdp==='chrome'
    ?await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
    :await chromium.connectOverCDP(flags.cdp)
  const folder='captures/visibility'
  mkdirSync(folder,{recursive:true})
  try{
    for(const [width,height,aa] of [[1280,720,true],[390,844,true],[568,320,false]]){
      const page=await browser.newPage({viewport:{width,height}})
      try{
        const errors=[]
        page.on('pageerror',e=>errors.push(e.message))
        page.on('console',m=>{if(/cut draw|draw cut|OUT_OF_MEMORY/i.test(m.text()))errors.push(m.text())})
        await page.goto(new URL('runtime.js',flags.browser).href)
        await page.setContent('<style>body{margin:0}</style><canvas></canvas>')
        const {values,captures}=await page.evaluate(stage,aa)
        for(const [mode,png] of Object.entries(captures))
          writeFileSync(folder+'/'+width+'-'+mode+'.png',Buffer.from(png,'base64'))
        log('📷',width+'×'+height+' '+JSON.stringify(values))
        if(errors.length)throw Error(errors.join(', '))
        for(const v of values)if(v.gap<8 || v.error>3 || v.restore>1)
          throw Error('Expected two visible faces, 20% foreground opacity and exact Camera restoration')
      }finally{await page.close()}
    }
  }finally{await browser.close()}
}

try{
  prepareVercel(true)
  const local='web/brightwick.wasm'
  if(existsSync(local)&&!readFileSync(local).equals(readFileSync('deploy/brightwick.wasm')))
    throw Error('Local Wasm differs from deploy/. Check local changes before rebuilding.')
  if(flags['dry-run'])log('🔎','Would install verified Wasm if missing and check visibility'+(flags.browser?' and rendered pixels':''))
  else{
    if(!existsSync(local))prepareVercel()
    log('🔎','Checking greeting, rooms, co-op, transitions and Camera')
    execFileSync(process.execPath,['tests/visibility.mjs'],{stdio:['ignore','ignore','inherit']})
    if(flags.browser)await inspect()
    log('✅','Visibility checks passed')
  }
}catch(error){
  console.error((flags.plain?'':'❌ ')+'Visibility verification failed. '+error.message)
  process.exitCode=1
}
