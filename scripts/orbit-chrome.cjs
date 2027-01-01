// Actual pointer sequences across both yaw seams, including losing a finger.
const assert=require('node:assert/strict')

module.exports=async function orbitChecks({page,name,key,use,frame,snap,walk,door}) {
  const camera=async()=>{
    await frame()
    return page.evaluate(()=>Array.from(brightwick.camera))
  }
  const pos=()=>page.evaluate(()=>Array.from(brightwick.actors.slice(brightwick.player*4,brightwick.player*4+2)))
  const saved=()=>page.evaluate(()=>localStorage.getItem('brightwick.village'))
  const yaw=m=>Math.atan2(-m[8],m[0])
  const pitch=m=>Math.atan2(Math.hypot(m[1],m[9]),m[5])
  const pixels=m=>Math.hypot(m[0],m[8])
  const delta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b))
  const {width:w,height:h}=page.viewportSize()
  const center=[w*.5,h*.45], radius=Math.min(w,h)*.135
  const cd=await page.context().newCDPSession(page)
  const send=(type,touchPoints)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints})
  const pair=(angle,scale=1,down=0)=>[-1,1].map((s,i)=>({
    x:center[0]+s*radius*Math.cos(angle)*scale,y:center[1]+s*radius*Math.sin(angle)*scale+down,id:i+8
  }))
  async function circle(photo=false) {
    const initial=await camera()
    await send('touchStart',pair(0))
    for(let i=1;i<=32;i++){
      const angle=i*Math.PI/16
      await send('touchMove',pair(angle))
      if(i%8===0) {
        const m=await camera()
        assert.ok(Math.abs(delta(yaw(m),angle+yaw(initial)))<.018,'turn through '+Math.round(angle*180/Math.PI)+' degrees')
        assert.ok(Math.abs(pixels(m)/pixels(initial)-1)<.012,'a pure twist preserves zoom')
        assert.ok(Math.abs(pitch(m)-pitch(initial))<.01,'a pure twist preserves tilt')
        if(i===16) await snap(photo?'photo-back':'orbit-back')
      }
    }
    await send('touchMove',pair(.65,1.3,30))
    const changed=await camera()
    assert.ok(pixels(changed)>pixels(initial)*1.18,'a spread zooms in')
    assert.ok(Math.abs(delta(yaw(changed),yaw(initial)+.65))<.02)
    assert.ok(pitch(changed)>pitch(initial)+.1,'slide both fingers to tilt')
    await send('touchEnd',[])
    await snap(photo?'photo-turn':'orbit-turn')
  }
  const home=page.locator('#recenter')
  assert.equal(await home.count(),1,'camera-only reset')
  assert.ok(await home.isHidden(),'a default view needs no reset')
  await key('r')
  await frame()
  const start=await camera(), before=await pos(), save=await saved()
  if(name!=='desktop') {
    await circle()
    await use('#recenter')
    assert.equal(await saved(),save,'a pure twist and camera reset leave the save byte-identical')
    const stick=await page.locator('#stick').boundingBox()
    const finger={id:1,x:stick.x+stick.width/2,y:stick.y+stick.height*.79}
    for(let i=0;i<3;i++){
      await send('touchStart',[finger])
      await send('touchStart',[finger,{id:2,x:w*.7,y:h*.4}])
      await send('touchMove',[finger,{id:2,x:w*.55,y:h*.4}])
      await send('touchEnd',[])
      await page.locator('#menu').tap()
      await frame()
      assert.ok(await page.locator('#reset').isVisible(),'the first tap after a multitouch turn opens the menu')
      await page.locator('#reset').tap()
      await frame()
    }
    // The three stick drags above walk before Reset, advancing the saved sky.
    const {daySeconds,...progress}=JSON.parse(await saved())
    const {daySeconds:initial,...original}=JSON.parse(save)
    assert.deepEqual(progress,original,'walking then resetting restores the original checkpoint')
    assert.ok(daySeconds>=initial && daySeconds<=await page.evaluate(()=>brightwick.daySeconds))
    await key('PageUp')
    await frame()
  }
  else {
    const [x,y]=center
    await page.mouse.move(x,y)
    await page.mouse.down()
    await page.mouse.move(x-155,y+35,{steps:6})
    await page.mouse.up()
    const turn=await camera()
    assert.ok(yaw(turn)>.9 && pitch(turn)>pitch(start)+.15,'drag both axes')
  }
  assert.ok(await home.isVisible())
  const beforeHome=name==='desktop'?save:await saved()
  await use('#recenter')
  assert.deepEqual(await camera(),start)
  assert.deepEqual(await pos(),before)
  assert.equal(await saved(),beforeHome)
  assert.ok(await home.isHidden())
  await walk(page,[0,4.5])
  await key('PageUp')
  await frame()
  assert.ok(pitch(await camera())>pitch(start))
  const spot=await pos()
  await key('Home')
  assert.deepEqual(await pos(),spot,'Home does not teleport the walker')
  assert.ok(Math.abs(pitch(await camera())-pitch(start))<.001)
  assert.ok(await home.isHidden())

  await key('v')
  const shot=await camera()
  if(name!=='desktop') await circle(true)
  else {
    const [x,y]=center
    await page.mouse.move(x,y)
    await page.mouse.down({button:'right'})
    await page.mouse.move(x-208,y+44,{steps:10})
    await page.mouse.up({button:'right'})
    assert.ok(Math.abs(yaw(await camera()))>1.5)
    await snap('photo-turn')
  }
  await use('#photo-home')
  assert.deepEqual(await camera(),shot)
  await key('q')
  await key('w')
  assert.ok(pitch(await camera())>pitch(shot))
  await key('Home')
  assert.deepEqual(await camera(),shot)
  await key('Escape')
  async function checkWalker(label,clear=true){
    // Sample Kevin’s trousers in the resolved framebuffer.
    const patch=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{
      const {actors:a,camera:m,player:id}=brightwick
      if(id!==0) return resolve()
      const gl=document.querySelector('canvas').getContext('webgl2')
      const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
      const r=Math.ceil(w*Math.hypot(m[0],m[8])*.12)
      const x=(m[0]*a[0]+m[8]*a[1]+m[12]+1)*w*.5
      const y=(m[1]*a[0]+m[5]*.47+m[9]*a[1]+m[13]+1)*h*.5
      const pixels=new Uint8Array(r*r*16)
      gl.readPixels(Math.floor(x-r),Math.floor(y-r),r*2,r*2,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      let red=0
      for(let i=0;i<pixels.length;i+=4) {
        if(pixels[i]-pixels[i+1]>25 && pixels[i]-pixels[i+2]>18 && pixels[i]<230) red++
      }
      resolve({samples:gl.getParameter(gl.SAMPLES),ratio:red/(r*r*4)})
    })))
    if(patch) {
      console.log(name,label,patch)
      // The rear wall is warm wood throughout, including the gaps between legs.
      if(label==='wall') assert.ok(patch.ratio>.09 && patch.ratio<.95,'trousers show through faded wood')
      else assert.equal(patch.ratio>.09,clear,'walker visibility at '+label)
    }
    await snap('behind-'+label)
  }
  async function reverse(){
    for(let i=0;i<2;i++) {
      const step=Math.PI/.009/4
      await page.mouse.move(w/2+step,h*.44)
      await page.mouse.down()
      await page.mouse.move(w/2-step,h*.44,{steps:5})
      await page.mouse.up()
    }
    await frame()
    assert.ok(Math.abs(yaw(await camera()))>3.12)
  }
  await walk(page,[0,6])
  for(let i=0;i<6;i++) await key('PageDown')
  await frame()
  await checkWalker('tree')
  await key('v')
  await key('h')
  await frame()
  await checkWalker('tree-photo',false)
  await key('Escape')
  await key('Home')
  for(let i=0;i<9;i++) await key('PageUp')
  await frame()
  await checkWalker('raised-tree',true)
  await key('Home')
  await walk(page,[2.7,6])
  await frame()
  await key('r')
  await frame()
  await walk(page,[0,-3.5])
  await reverse()
  await checkWalker('cottage')
  await key('Home')
  await frame()
  await checkWalker('house-front',true)
  await door(2)
  const room=await camera()
  await walk(page,[0,-1.5])
  await reverse()
  await checkWalker('wall')
  await key('Home')
  await frame()
  await key('PageUp')
  assert.ok(pitch(await camera())>pitch(room))
  await use('#recenter')
  assert.deepEqual(await camera(),room)
  assert.equal(await page.evaluate(()=>brightwick.room),2)
  await key('g')
  await frame()
  // Reset and open before the renderer has a chance to replace the door pose.
  await page.evaluate(()=>{
    document.querySelector('#reset').click()
    document.querySelector('#camera').click()
  })
  await frame()
  assert.equal(await page.locator('#activity[open]').getAttribute('data-feature'),'photo')
  assert.deepEqual(await pos(),before,'Camera opens at the reset walker')
  const instant=await camera()
  assert.ok(Math.abs(pitch(instant)-pitch(shot))<.001)
  assert.ok(Math.abs(yaw(instant)-yaw(shot))<.001)
  await key('Escape')
  await frame()
  assert.equal(await page.evaluate(()=>brightwick.room),0)
  assert.deepEqual(await pos(),before)
  await key('v')
  assert.deepEqual(await camera(),instant,'same view as opening Camera after the reset settles')
  await key('Escape')
  await cd.detach()
  console.log(name,'3D camera orbit, pinch, pitch, Home, indoor reset and clean return')
}
