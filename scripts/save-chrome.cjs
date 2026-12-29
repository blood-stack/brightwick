const assert=require('node:assert/strict')

// Run in the disposable browser context created for this layout.
module.exports=async function saves({page,name,use,key,frame,snap,walk,door,choose,save}) {
  const ready=async()=>{
    await page.waitForFunction(()=>window.brightwick?.ready)
    await frame()
  }
  const reload=async()=>{ await page.reload(); await ready() }
  const pose=()=>page.evaluate(()=>{
    const {room,player,actors}=brightwick
    const [x,z,yaw]=actors.slice(player*4,player*4+3)
    return {room,x,z,yaw}
  })
  const restart=page.locator('#restart')
  const open=async()=>{
    if(!await page.locator('#graphics').isVisible())await use('#settings')
    await use('#start-over')
    assert.ok(await restart.isVisible())
    assert.equal(await page.evaluate(()=>document.activeElement.id),'keep-village')
  }
  assert.equal(await page.locator('#start-over').count(),1,'restart lives in Settings')
  await walk(page,[0,4.65],[-2,4.65])
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('brightwick.village'))?.place?.x<-1.7)
  await frame()
  const before=await pose()
  await reload()
  assert.deepEqual(await pose(),before)
  await door(2)
  await walk(page,[0,1])
  await choose(3)
  const inside=await pose()
  assert.equal(inside.room,2)
  assert.equal((await save()).actor,3)
  await key('b')
  await key('1')
  await frame()
  await reload()
  assert.deepEqual(await pose(),inside,'load a real pose, never a dance pose')
  assert.equal(await page.evaluate(()=>brightwick.dance),-1)
  await use('#leave')
  await frame()
  assert.equal((await pose()).z,-5,'go outside through the correct door')
  await key('r')
  await frame()
  assert.equal((await save()).actor,3,'movement reset keeps my walker')
  await use('#settings')
  await use('#graphics input[value="Medium"]')
  assert.match(await page.locator('#save-status').innerText(),/Saved locally/)
  await snap('saved')
  const snapshot=await save()
  for(const by of ['button','Escape','Enter','outside']) {
    await open()
    if(by==='button') {
      await snap('restart')
      const {w,h,bg,fit}=await page.locator('#keep-village').evaluate(b=>{
        const r=b.getBoundingClientRect(), d=b.closest('dialog')
        return {w:r.width,h:r.height,bg:getComputedStyle(b).backgroundColor,
          fit:d.scrollWidth===d.clientWidth && d.scrollHeight===d.clientHeight && r.bottom<=innerHeight}
      })
      assert.ok(w>=220 && h>=54 && fit,'cancel stays large and visible')
      const [r,g,b]=bg.match(/\d+/g).map(Number)
      assert.ok(r>2*g && r>2*b)
      await key('r')
      await key('m')
      assert.ok(await restart.isVisible())
      await use('#keep-village')
    } else if(by==='outside') {
      if(name==='desktop')await page.mouse.click(4,4)
      else await page.touchscreen.tap(4,4)
    } else await key(by)
    assert.equal(await restart.isVisible(),false,by)
    assert.deepEqual(await save(),snapshot,by+' leaves the village intact')
  }
  await open()
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(k==='brightwick.village') throw new DOMException('Full','QuotaExceededError')
      return write.call(this,k,v)
    }
  })
  await use('#start-fresh')
  assert.ok(await restart.isVisible())
  assert.ok(await page.locator('#restart-error').isVisible())
  assert.deepEqual(await save(),snapshot)
  await use('#keep-village')
  await reload()
  assert.equal((await save()).actor,3)
  const older=await page.context().newPage()
  try {
    await older.goto(page.url())
    await older.waitForFunction(()=>window.brightwick?.ready)
    await open()
    await Promise.all([page.waitForEvent('load'),use('#start-fresh')])
    await ready()
    const fresh=await save()
    assert.equal(fresh.actor,0)
    assert.equal(fresh.place.room,0)
    assert.deepEqual(fresh.achievements.earned,[])
    assert.equal(await page.evaluate(()=>localStorage.getItem('brightwick.quality')),'Medium')
    await older.waitForFunction(()=>!document.getElementById('unsaved').hidden,null,{timeout:2000})
    assert.match(await older.locator('#unsaved').innerText(),/Reload/)
    await older.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide')))
    assert.deepEqual(await save(),fresh,'an old tab cannot undo restart')
  } finally { await older.close() }
  const replace=doc=>page.evaluate(doc=>localStorage.setItem('brightwick.village',JSON.stringify(doc)),doc)
  await replace({...await save(),bag:{acorn:4},post:{version:2,letters:3},story:{done:[],seen:[],album:7}})
  await reload()
  await choose(2)
  await reload()
  const edited=await save()
  assert.equal(edited.actor,2)
  assert.deepEqual(edited.post,{version:2,letters:3})
  assert.equal(edited.story.album,7)
  assert.equal(edited.bag.acorn,4)
  const future={...edited,greenhouse:{version:9,crops:['winter']}}
  await replace(future)
  await reload()
  assert.match(await page.locator('#unsaved').textContent(),/newer/i)
  await use('#settings')
  assert.ok(await page.locator('#start-over').isDisabled())
  await key('Escape')
  await key('r')
  await reload()
  assert.deepEqual(await save(),future)
  await replace({version:1,layout:3})
  await reload()
  console.log(name,'newer features survived two loads and incompatible data stayed read-only')
  console.log(name,'local saves, walking, rooms, four cancel paths, quota failure and protected restart passed')
}
