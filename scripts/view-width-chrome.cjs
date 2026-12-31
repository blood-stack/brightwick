// Run against a built preview with Google Chrome and playwright-core.
const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')

async function check(){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try {
    const url=new URL(process.argv[2])
    url.searchParams.set('bench','')
    for(const room of [1,2,0]){
      const page=await browser.newPage()
      await page.addInitScript(room=>localStorage.setItem('brightwick.village',JSON.stringify({
        version:1,layout:5,place:{room,x:0,z:room===1?1.28:2.85,yaw:0}
      })),room)
      await page.goto(url.href)
      await page.waitForFunction(()=>window.brightwick?.ready)
      await page.evaluate(()=>brightwick.quality=5)
      assert.equal(await page.evaluate(()=>brightwick.room),room)
      if(room===1){
        await page.locator('#action').click()
        await page.locator('.gh-pot').first().waitFor()
      }
      for(const [width,height] of [[1280,720],[390,844],[568,320]]){
        await page.setViewportSize({width,height})
        let full
        for(const percent of [50,100,75,40]) for(const square of [false,true]){
          const [w,h,x,y]=await page.evaluate(async ({percent,square})=>{
            const slider=document.querySelector('#view-width')
            slider.value=percent
            slider.dispatchEvent(new Event('input',{bubbles:true}))
            if(square) document.querySelector('#square').click()
            await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
            const m=brightwick.camera,canvas=document.querySelector('canvas')
            const rect=canvas.getBoundingClientRect()
            for(const [i,button] of document.querySelectorAll('.gh-pot').entries()){
              const x=i%3*2-2,z=i<3?-2:0
              const px=rect.left+(1+m[0]*x+m[4]*.61+m[8]*z+m[12])*rect.width/2
              const py=rect.top+(1-m[1]*x-m[5]*.61-m[9]*z-m[13])*rect.height/2
              const b=button.getBoundingClientRect()
              if(Math.abs(px-b.x-b.width/2)>1 || Math.abs(py-b.y-b.height/2)>1 ||
                 !button.contains(document.elementFromPoint(px,py)))
                throw Error('Missed pot '+i+' at '+[innerWidth,innerHeight,percent,square,px,py,b.x,b.y])
            }
            return [canvas.clientWidth,canvas.clientHeight,
                    canvas.clientWidth*Math.hypot(m[0],m[4],m[8]),
                    canvas.clientHeight*Math.hypot(m[1],m[5],m[9])]
          },{percent,square})
          const mode=JSON.stringify({room,width,percent,square,x,y})
          const crop=Math.round(width*percent/100),side=Math.min(height,crop)
          assert.deepEqual([w,h],square?[side,side]:[crop,height],mode)
          assert.ok(Math.abs(x-y)<.01,mode)
          if(!square && room!==1){
            full??=x
            assert.ok(Math.abs(x-full)<.01,mode)
          }
        }
        console.log('✓',['Yard','Greenhouse','Hall'][room],width,height)
      }
      await page.close()
    }
    url.searchParams.delete('bench')
    const saved=await browser.newPage({viewport:{width:1280,height:720}})
    await saved.addInitScript(()=>{
      localStorage.setItem('brightwick.width','50')
      localStorage.setItem('brightwick.square','1')
    })
    await saved.goto(url.href)
    await saved.waitForFunction(()=>document.querySelector('canvas').clientWidth===640)
    assert.equal(await saved.locator('#square').isChecked(),true)
    assert.equal(await saved.locator('canvas').evaluate(el=>el.clientHeight),640)
    console.log('✓ Saved Square at 50%')
  } finally {await browser.close()}
}
check().catch(error=>{console.error(error);process.exitCode=1})
