// node scripts/scene-chrome.cjs [built-web-folder] [capture-name]
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {mkdirSync,writeFileSync}=require('node:fs')
const {join}=require('node:path')
const [web='web',name='current']=process.argv.slice(2)
assert.match(name,/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/,'Use letters, digits, underscores or hyphens')
const folder=join('captures/scenes',name)
mkdirSync(folder,{recursive:true})

async function render(room) {
  const {owner}=await import('/runtime.js')
  const {renderer}=await import('/renderer.js')
  const {frameActivity}=await import('/scene.js')
  const game=await owner(await (await fetch('/brightwick.wasm')).arrayBuffer())
  const canvas=document.querySelector('canvas')
  const w=canvas.width=innerWidth,h=canvas.height=innerHeight
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true})
  const staged=room===6||room===7
  game.arrange(staged?2:4,[])
  if(room===7)game.arrange(12,[])
  if(room!==4)game.arrange(room,[],undefined,0,room===6?1:0)
  const frame=game.frame([0,0,0,0,w/h,1.27,0,staged?8:0],0,1)
  const gpu=renderer(gl,frame)
  if(staged){
    const lesson=await import(room===7?'/family-bedtime.js':'/swim-lesson.js')
    const activity=lesson.open({model:game.model,root:document.querySelector('#root'),leader:0,
      elapsed:()=>room===7?6000:12000,send:()=>true})
    activity.frame()
    activity.view(frame,w,h)
  }else{
    frameActivity(frame.camera,w,h,room===4?[0,1,0]:[0,1,-2],room===4?[20,15]:[18,10],{tilt:.74})
  }
  gpu.draw(frame,12,1)
  await new Promise(resolve=>setTimeout(resolve,450))
  gpu.draw(frame,12,1)
  const url=canvas.toDataURL()
  gpu.dispose()
  return {url,error:gl.getError()}
}

async function capture(browser,width,height) {
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{
    if(m.type()==='error'||/INVALID_(OPERATION|VALUE|ENUM)|WebGL.*(error|lost)|GL_OUT_OF_MEMORY/i.test(m.text()))errors.push(m.text())
  })
  const origin='http://brightwick.test'
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname==='/')return route.fulfill({contentType:'text/html',
      body:'<body style="margin:0"><canvas></canvas><div id="root" style="position:absolute;bottom:70px"></div></body>'})
    return route.fulfill({path:join(web,url.pathname)})
  })
  await page.goto(origin)
  for(const [room,label] of [[4,'forest'],[8,'lake'],[7,'bedtime'],[6,'swim']]){
    const path=join(folder,width+'x'+height+'-'+label+'.png')
    const {url,error}=await page.evaluate(render,room)
    assert.equal(error,0,path)
    assert.deepEqual(errors,[],path)
    writeFileSync(path,Buffer.from(url.split(',')[1],'base64'))
    console.log('📷',path,'GL OK')
  }
  await page.close()
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
  try{
    await capture(browser,880,600)
    await capture(browser,390,760)
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
