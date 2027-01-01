const assert=require('node:assert/strict')

module.exports=async({page,name,tap,use,key,snap,frame,save,door})=>{
  const clock=page.locator('#village-time')
  const set=async seconds=>{
    await page.evaluate(t=>brightwick.sampleDay=t,seconds)
    await frame()
    await frame()
  }
  const sample=()=>page.evaluate(()=>new Promise(res=>requestAnimationFrame(()=>{
    const canvas=document.querySelector('canvas')
    const c=document.createElement('canvas')
    c.width=160
    c.height=100
    const ctx=c.getContext('2d')
    ctx.drawImage(canvas,0,0,160,100)
    const data=ctx.getImageData(0,0,160,100).data
    const sums=[0,0,0]
    let amber=0,snow=0,shade=0
    for(let i=0;i<data.length;i+=4){
      for(let j=0;j<3;j++) sums[j]+=data[i+j]
      const r=data[i],g=data[i+1],b=data[i+2]
      // The morning sun warms the powder. Amber lamps and sunset are more saturated.
      if(r>210 && g>195 && b>170 && r>g && g>b && r-b>7 && r-b<38) snow++
      if(r>120 && b>r+12 && b>g+10) shade++
      if(data[i]>190 && data[i]>data[i+2]+70) amber++
    }
    res([...sums.map(v=>Math.round(v/16000)),amber,snow,shade])
  })))
  await set(0)
  await tap('#menu')
  assert.equal(await clock.count(),1,'clock in the menu')
  assert.ok(await clock.isVisible())
  assert.match(await clock.innerText(),/9:00 AM/)
  await snap('morning-menu')
  for(const [seconds,display] of [[100,'5:00 PM'],[175,'11:00 PM'],[300,'9:00 AM']]){
    await set(seconds)
    assert.ok((await clock.innerText()).includes(display))
  }
  await key('Escape')
  assert.ok(await clock.isHidden())
  const before=await save()
  const colors=[]
  await page.mouse.wheel(0,-1700)
  await page.waitForTimeout(460)
  for(const [seconds,label] of [[0,'morning'],[100,'sunset'],[175,'lights'],[300,'sunrise']]) {
    await set(seconds)
    await snap(label)
    colors.push(await sample())
  }
  const [day,gold,night,next]=colors
  console.log(name,'sky samples',JSON.stringify(colors))
  assert.ok(day[1]>150 && day[4]>500 && day[5]>20,'cream sunlight and cool shade on snow')
  assert.ok(gold[4]<day[4]/2 && night[4]<day[4]/2,'the snow reflects the change in light')
  assert.ok(gold[0]-gold[2]>day[0]-day[2]+20,'warm afternoon')
  assert.ok(night[2]-night[0]>24 && night[1]<day[1]-32 && night[1]>51,'legible blue night')
  assert.ok(night[3]>12,'warm Christmas lights')
  assert.ok(day.slice(0,3).every((x,i)=>Math.abs(x-next[i])<4),'same morning five minutes later')
  assert.deepEqual((await save()).story,before.story)
  if(name==='desktop') {
    const draws=[]
    for(const t of [0,175]) {
      await set(t)
      await page.evaluate(()=>{brightwick.frames=[];brightwick.record=true})
      await page.waitForFunction(()=>brightwick.frames.length>=180)
      draws.push(await page.evaluate(()=>{
        brightwick.record=false
        const frames=brightwick.frames.slice(30)
        const mid=i=>frames.map(f=>f[i]).filter(Number.isFinite).sort((a,b)=>a-b)[Math.floor(frames.length/2)]
        return {ms:mid(0),gpu:mid(3),calls:mid(4),triangles:mid(5)}
      }))
    }
    console.log('day and night cost',JSON.stringify(draws))
    assert.equal(draws[1].calls,draws[0].calls,'the lights share the snow and smoke draw')
    assert.ok(draws.every(d=>d.calls<=10),'ten steady courtyard draws')
    assert.ok(draws.every(d=>d.triangles<99796))
  }
  await set(175)
  await key('v')
  await frame()
  await snap('night-photo')
  await page.selectOption('#photo-light','3')
  await frame()
  const sunny=await sample()
  assert.ok(sunny[1]>night[1]+25,'daylight override in camera')
  await key('Escape')
  await door(2)
  await set(175)
  await snap('warm-inside')
  const exit='#leave:visible,#action:visible'
  assert.equal(await page.locator(exit).count(),1)
  await use(exit)
  await page.waitForFunction(()=>brightwick.room===0)
  await page.evaluate(()=>delete brightwick.sampleDay)
  await frame()
  console.log(name,'menu only, sunrise, sunset, Christmas bulbs, photo and warm room')
}
