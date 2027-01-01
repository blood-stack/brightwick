// Capture the real mirror on an isolated canvas without opening a player's save.
const {chromium}=require('playwright-core')
const {mkdirSync,writeFileSync,readFileSync}=require('node:fs')
const [url,label,angle='0',pack,release]=process.argv.slice(2)
const folder='captures/wardrobe'
mkdirSync(folder,{recursive:true})

async function capture(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try {
    const page=await browser.newPage()
    if(release){
      if(!/^v[0-9]+\.[0-9]+\.[0-9]+$/.test(release))throw Error('Expected a release tag')
      for(const file of ['wardrobe.bin','wardrobe.webp','brightwick.wasm','runtime.js']){
        const path=(file.endsWith('wasm')?'deploy/':'web/')+file
        const body=require('node:child_process').execFileSync('git',['show',release+':'+path],{maxBuffer:4<<20})
        await page.route('**/'+file,route=>route.fulfill({body}))
      }
    }
    if(pack==='views'||pack==='collection'){
      // Raise only the portrait buffer cap for high-resolution exports.
      await page.route('**/renderer.js',async route=>{
        const response=await route.fetch()
        const body=(await response.text()).replace('Math.min(384,gl.drawingBufferWidth','Math.min(640,gl.drawingBufferWidth')
        await route.fulfill({response,body})
      })
    }else if(pack && pack!=='all' && pack!=='imports' && pack!=='latest')await page.route('**/wardrobe.bin',route=>route.fulfill({body:readFileSync(pack)}))
    await page.goto(new URL('runtime.js',url).href)
    await page.setContent('<canvas></canvas>')
    const png=await page.evaluate(async ([degrees,all,views,latest])=>{
      const {owner}=await import('./runtime.js'),{renderer,wardrobeSheet}=await import('./renderer.js')
      const get=async name=>new Uint8Array(await (await fetch(name)).arrayBuffer())
      const engine=await owner(await get('brightwick.wasm'),null,await get('wardrobe.bin'))
      const frame=()=>engine.frame([0,0,0,0,1.5,1.27,0],0,1)
      const canvas=document.querySelector('canvas')
      canvas.width=canvas.height=views?640:384
      const gl=canvas.getContext('webgl2'),gpu=renderer(gl,frame(),false,await wardrobeSheet())
      const image=new Image()
      image.src='world-textures.jpg'
      await image.decode()
      await new Promise(requestAnimationFrame)
      const sheet=document.createElement('canvas')
      if(views){
        const {looks}=await import('./boutique.js')
        const actor=degrees
        const result=[]
        const targets=Array.from({length:4},()=>document.body.appendChild(document.createElement('canvas')))
        for(const slots of latest?[[14,15,16],[17,18]]:[[6,7,8],[9,10],[11,12,13],[0,1,2],[3,4,5]]){
          sheet.width=2560
          sheet.height=96+slots.length*700
          const ctx=sheet.getContext('2d')
          ctx.fillStyle='#443127'
          ctx.fillRect(0,0,sheet.width,sheet.height)
          ctx.textAlign='center'
          ctx.font='bold 38px Georgia'
          ctx.fillStyle='#fff6e1'
          const name=['Kevin','Helen','Filippe','Harry Pawter'][actor]
          ;['Front','Left','Back','Right'].forEach((view,i)=>ctx.fillText(name+' · '+view,320+640*i,62))
          for(const [row,slot] of slots.entries()){
            engine.arrange(0,[],Array(4).fill(slot))
            targets.forEach((t,i)=>gpu.portrait(actor,t,i*Math.PI/2))
            gpu.draw(frame(),0,0)
            if(gl.getError()||targets[0].width!==640)throw Error('Portrait export failed')
            targets.forEach((t,i)=>ctx.drawImage(t,i*640,96+row*700))
            ctx.fillText((slot+1)+'   '+looks[actor][slot],1280,780+row*700)
          }
          result.push(sheet.toDataURL().split(',')[1])
        }
        return result
      }
      const count=all?(await import('./boutique.js')).looks[0].length:5
      sheet.width=256*count
      sheet.height=1024
      const targets=Array.from({length:4},()=>document.body.appendChild(document.createElement('canvas')))
      for(let i=0;i<count;i++){
        engine.arrange(0,[],Array(4).fill(i+(all?0:latest?14:6)))
        targets.forEach((t,id)=>gpu.portrait(id,t,degrees*Math.PI/180))
        gpu.draw(frame(),0,0)
        if(gl.getError())throw Error('WebGL portrait failed')
        targets.forEach((t,id)=>sheet.getContext('2d').drawImage(t,256*i,256*id,256,256))
      }
      return sheet.toDataURL().split(',')[1]
    },[Number(angle),pack==='all',pack==='views'||pack==='collection',pack==='collection'||pack==='latest'])
    if(Array.isArray(png))return png.forEach((data,i)=>writeFileSync(folder+'/'+label+i+'.png',Buffer.from(data,'base64')))
    writeFileSync(folder+'/'+label+'.png',Buffer.from(png,'base64'))
  } finally {await browser.close()}
}
capture().catch(e=>{console.error(e);process.exitCode=1})
