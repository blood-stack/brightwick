// Exercise the same shader, touch input and local PNG that a player sees.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
module.exports=async function photoChrome({page,name,use,key,frame,snap,folder,dialog}){
  const capture=async (id,viaKey=false)=>{
    const download=page.waitForEvent('download')
    if(viaKey)await key('Space')
    else await use('#photo-shot')
    const file=await download
    assert.match(file.suggestedFilename(),/^brightwick-.*\.png$/i)
    const path=folder+'/'+name+'-'+id+'.png'
    await file.saveAs(path)
    const sample=await page.evaluate(async encoded=>{
      const bytes=Uint8Array.from(atob(encoded),s=>s.charCodeAt(0))
      const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
      const {width:w,height:h}=image
      const target=document.createElement('canvas')
      target.width=w;target.height=h
      const ctx=target.getContext('2d')
      ctx.drawImage(image,0,0)
      image.close()
      const data=ctx.getImageData(0,0,w,h).data
      let r=0,g=0,b=0,count=0,spread=0,match=true,low=255,high=0
      const expected=window.lastShutter
      for(let y=7;y<h;y+=23)for(let x=7;x<w;x+=23){
        const i=(y*w+x)*4,j=((h-1-y)*w+x)*4
        r+=data[i];g+=data[i+1];b+=data[i+2];count++
        low=Math.min(low,data[i+1]);high=Math.max(high,data[i+1])
        spread+=Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])
        for(let k=0;k<3;k++)if(Math.abs(expected[j+k]-data[i+k])>1)match=false
      }
      return {w,h,match,range:high-low,r:r/count,g:g/count,b:b/count,spread:spread/count}
    },readFileSync(path).toString('base64'))
    assert.ok(sample.match,'the PNG matches the WebGL scene under the controls')
    assert.ok(sample.w>=320 && sample.h>=320 && sample.g>10 && sample.g<251 && sample.range>64,'non-blank PNG '+id+' '+JSON.stringify(sample))
    return sample
  }
  const camera=()=>page.evaluate(()=>Array.from(brightwick.camera))
  const pan=async()=>{
    const {width:w,height:h}=page.viewportSize()
    const x=w*.47,y=h*.45
    if(name==='desktop') {
      await page.mouse.move(x,y)
      await page.mouse.down()
      await page.mouse.move(x+55,y+28,{steps:5})
      await page.mouse.up()
    } else {
      const cd=await page.context().newCDPSession(page)
      const send=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints})
      await send('touchStart',[{x,y}])
      await send('touchMove',[{x:x+55,y:y+28}])
      await send('touchEnd',[])
      await cd.detach()
    }
    await frame()
  }
  assert.equal(await page.locator('#camera').count(),1,'visible photo shortcut')
  await page.evaluate(()=>{
    const c=document.querySelector('canvas'), native=c.toBlob
    c.toBlob=function(...args){
      const gl=this.getContext('webgl2')
      const pixels=new Uint8Array(c.width*c.height*4)
      gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      window.lastShutter=pixels
      return native.apply(this,args)
    }
  })
  await use('#camera')
  await frame()
  assert.equal(await dialog.getAttribute('data-feature'),'photo')
  const poses=await page.evaluate(()=>Array.from(brightwick.actors))
  const start=await camera()
  await use('#photo-grid')
  await frame()
  await snap('framing')
  const ui=await page.evaluate(()=>Array.from(document.querySelectorAll('#activity button,#activity select,#activity input')).map(b=>{
    const r=b.getBoundingClientRect()
    const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
    return [b.id,r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight && r.height>=44 && r.width>=44 && b.contains(top)]
  }))
  assert.deepEqual(ui.filter(([,visible])=>!visible),[],'no controls clip the viewfinder')
  await pan()
  const shifted=await camera()
  assert.notEqual(shifted[12],start[12])
  assert.notEqual(shifted[13],start[13])
  await use('#photo-in')
  await frame()
  assert.ok(Math.abs((await camera())[0])>Math.abs(start[0]))
  await use('#photo-home')
  await frame()
  assert.deepEqual(await camera(),start,'reset restores framing')
  if(name!=='desktop') {
    const cd=await page.context().newCDPSession(page)
    const {width,height}=page.viewportSize()
    const pinch=(type,d)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:d?[-1,1].map((f,i)=>({
      x:width/2+f*d,y:height*.42,id:i+1
    })):[]})
    await pinch('touchStart',32)
    await pinch('touchMove',58)
    await pinch('touchEnd')
    await cd.detach()
    await frame()
    assert.ok(Math.abs((await camera())[0]/start[0])>1.5,'two fingers magnify the view')
    await use('#photo-home')
  } else {
    await page.mouse.move(600,340)
    await page.mouse.wheel(0,-120)
    await page.waitForFunction(n=>brightwick.camera[0]>n,start[0])
    await key('Home')
  }
  await frame()
  assert.deepEqual(await camera(),start)
  const daylight=await capture('day')
  await page.selectOption('#photo-light','1')
  await page.selectOption('#photo-filter','1')
  await frame()
  const evening=await capture('evening')
  assert.ok(evening.r-evening.b>daylight.r-daylight.b+12,'sunset warms the saved image')
  await page.selectOption('#photo-light','2')
  await page.selectOption('#photo-filter','3')
  await frame()
  const frost=await capture('frost')
  assert.ok(frost.b>frost.r && frost.g<daylight.g-12,'distinct cool moonlight')
  if(await page.evaluate(()=>isSecureContext)){
    await page.context().grantPermissions(['clipboard-read','clipboard-write'],{origin:new URL(page.url()).origin})
    await use('#photo-copy')
    await page.waitForFunction(()=>document.querySelector('.photo-status')?.textContent==='Photo copied')
    const check=await page.evaluate(async()=>{
      const [item]=await navigator.clipboard.read()
      const file=await item.getType('image/png')
      const picture=await createImageBitmap(file)
      const canvas=document.createElement('canvas')
      const w=canvas.width=picture.width,h=canvas.height=picture.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(picture,0,0)
      const arr=ctx.getImageData(0,0,w,h).data
      for(let y=12;y<h;y+=31)for(let x=12;x<w;x+=31)for(let k=0;k<3;k++)
        if(Math.abs(arr[(y*w+x)*4+k]-window.lastShutter[((h-1-y)*w+x)*4+k])>1)return false
      return file.type
    })
    assert.equal(check,'image/png','copied the visible pixels as a PNG')
  }else {
    assert.equal(await page.locator('#photo-copy').count(),0,'insecure link offers direct download')
  }
  await page.selectOption('#photo-filter','2')
  await use('#photo-hide')
  await frame()
  for(const selector of ['header','#labels','#tools','#cancel','.photo-tray','.photo-tools','#stick','#action'])
    assert.equal(await page.locator(selector).isVisible(),false,'no '+selector)
  assert.equal(await page.locator('.photo-scene').evaluate(el=>getComputedStyle(el,'::before').display),'none')
  await snap('hud-free')
  const mono=await capture('mono',true)
  assert.ok(mono.spread<1,'monochrome output')
  await use('.photo-scene')
  assert.equal(await page.locator('#photo-shot').isVisible(),true)
  assert.deepEqual(await page.evaluate(()=>Array.from(brightwick.actors)),poses,'walkers stay put through shooting')
  await key('Escape')
  assert.equal(await dialog.isVisible(),false)
  await key('b')
  await key('3')
  await page.waitForFunction(()=>brightwick.dance===2)
  await page.waitForTimeout(300)
  await key('v')
  await frame()
  const frozen=await camera()
  await page.waitForTimeout(280)
  assert.deepEqual(await camera(),frozen,'freeze a dance for a photo')
  await snap('pose-frame')
  assert.equal(await page.locator('#photo-light').inputValue(),'0')
  await use('#cancel')
  await frame()
  await page.evaluate(()=>{delete document.querySelector('canvas').toBlob;delete window.lastShutter})
  console.log(name,'pan, zoom, grid, hide, four verified photos, restore and return to play')
}
