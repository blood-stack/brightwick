// Capture the actual cast panel at a fixed landing time, using disposable in-memory journals.
const {chromium}=require('playwright-core')
const {mkdirSync,writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const [origin,endpoint='http://127.0.0.1:9222']=process.argv.slice(2)
const plain=process.argv.includes('--plain')
const folder='captures/fishing'

async function landAll(){
  const {owner}=await import('./runtime.js')
  const {renderer}=await import('./renderer.js')
  const pond=await import('./fishing.js'),lake=await import('./star-lake.js'),beach=await import('./beach.js')
  const game=await owner(await (await fetch('./brightwick.wasm')).arrayBuffer())
  const canvas=document.querySelector('canvas'),root=document.querySelector('#activity-body')
  const w=canvas.width=innerWidth,h=canvas.height=innerHeight
  const gl=canvas.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true})
  if(!gl)throw Error('WebGL2 is required for fish captures')
  const gpu=renderer(gl,game.frame([0,0,0,0,w/h,1.27,0],0,1))
  const shots=[],masks=[]
  // Use the browser's SVG rasterizer, so different commands describing
  // the same curve and a simple recolour both fail the silhouette check.
  const mask=document.createElement('canvas')
  mask.width=64
  mask.height=32
  const ctx=mask.getContext('2d',{willReadFrequently:true})
  document.querySelector('#activity').showModal()
  for(const [area,mod,rooms] of [['fish',pond,[0]],['lake',lake,[4,8]],['beach',beach,[0,15,16]]]){
    for(const room of rooms)game.arrange(room,[])
    const catalog=mod.catalog??mod.FISH
    for(const [kind,fish] of catalog.entries()){
      const leader=kind%4,bank=fish.spot
      game.select(leader)
      // The first bread cast rolls 0, 61 or 93 for these saved totals.
      const state=mod.restore({total:[0,1,13][kind>>1]}),bag={fish:0}
      let clock=0
      const rod=mod.open({root,state,bag,leader,actor:leader,bank,action:'fish',
        model:game.model,fishModel:area,elapsed:()=>clock,reducedMotion:kind%2===0,
        casts:()=>[],castPhase(){},save(){return true},
        ...(mod===lake?{catchSink:({kind:species,grams})=>lake.apply(state,{kind:'catch',bank,species,grams,castId:1})}:{})})
      const key=type=>rod.key({type,code:'Space'})
      key('keydown')
      for(;clock<30000&&root.dataset.phase!=='landed';clock+=100){
        rod.frame(clock)
        const tension=Number(root.querySelector('.fw-tension-track').getAttribute('aria-valuenow'))
        if(root.dataset.phase==='bite'||root.dataset.phase==='reel'&&tension<40)key('keydown')
        if(tension>76)key('keyup')
      }
      rod.frame(clock+700)
      if(root.dataset.phase!=='landed'||!root.querySelector('.fw-status').textContent.includes(fish.name))throw Error('Wrong landing for '+fish.name)
      const [x,z,yaw]=rod.pose()
      const frame=game.frame([x,z,0,yaw,w/h,1.27,0,6],0,1)
      rod.view(frame,w,h)
      gpu.draw(frame,0,5)
      const error=gl.getError()
      if(error)throw Error('WebGL '+error+' for '+fish.name)
      const image=canvas.toDataURL()
      const book=root.querySelector('.fw-book')
      book.open=true
      const icon=root.querySelectorAll('.fw-pages svg')[kind]
      if(icon.getBoundingClientRect().width!==50||book.scrollWidth>book.clientWidth+1)throw Error('Journal layout for '+fish.name)
      const svg=new XMLSerializer().serializeToString(icon)
      const {x:left,y:top,width,height}=icon.getBBox()
      if(left<0||top<0||left+width>84||top+height>44)throw Error('Clipped '+fish.name)
      const img=new Image()
      img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
      await img.decode()
      ctx.clearRect(0,0,64,32)
      ctx.drawImage(img,-64*left/width,-32*top/height,64*84/width,32*44/height)
      const alpha=ctx.getImageData(0,0,64,32).data.filter((_,i)=>i%4===3)
      for(const other of masks){
        let changed=0,union=0
        for(let i=0;i<alpha.length;i++){
          const a=alpha[i]>=128,b=other.alpha[i]>=128
          if(a||b)union++
          if(a!==b)changed++
        }
        if(!union||changed/union<.05)throw Error('Journal lookalikes: '+fish.name+' and '+other.name)
      }
      masks.push({name:fish.name,alpha})
      shots.push({image,svg,name:fish.name})
      rod.dispose()
    }
  }
  gpu.dispose()
  return shots
}

async function check(){
  const browser=endpoint==='chrome'?await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']}):await chromium.connectOverCDP(endpoint)
  mkdirSync(folder,{recursive:true})
  try{
    for(const [width,height] of [[1280,720],[390,844],[568,320]]){
      const page=await browser.newPage({viewport:{width,height}})
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto(new URL('runtime.js',origin).href)
      await page.setContent('<canvas></canvas><dialog id="activity" class="in-world" data-feature="fishing"><div id="activity-body"></div></dialog>')
      for(const name of ['style','village','fishing'])await page.addStyleTag({url:new URL(name+'.css',origin).href})
      const shots=await page.evaluate(landAll)
      assert.equal(shots.length,18)
      for(const [i,{image}] of shots.entries())writeFileSync(folder+'/'+width+'-'+i+'.png',Buffer.from(image.split(',')[1],'base64'))
      if(width===1280){
        await page.setContent('<body style="margin:0;background:#fff7e3;color:#55321f;font:16px system-ui;display:grid;grid-template-columns:repeat(3,1fr)">'+
          shots.map(({name,svg,image})=>'<section style="display:flex;align-items:center;gap:10px"><img width="255" src="'+image+'"><div style="width:135px">'+svg+name+'</div></section>').join(''))
        await page.screenshot({path:folder+'/comparison.png',fullPage:true})
      }
      assert.deepEqual(errors,[])
      console.log((plain?'':'✅ ')+width+(plain?'x':'×')+height,'all 18 landings and journal rows')
      await page.close()
    }
  }finally{await browser.close()}
}
check().catch(e=>{console.error((plain?'':'❌ ')+e.message);process.exitCode=1})
