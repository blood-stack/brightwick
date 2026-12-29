const assert=require('node:assert/strict')
const {project}=require('./placement-chrome.cjs')

module.exports=async({page,name,features,use,frame,snap,key,walk,save,dialog,choose})=>{
  const {items}=await import('../web/market.js')
  const item=page.locator('#stock-item')
  async function reload(){
    await page.reload()
    await page.waitForFunction(()=>window.brightwick?.ready)
    await frame()
  }
  async function point(x,z){
    await frame()
    const p=await project(page,x,z)
    await (name==='desktop'?page.mouse.click(p.x,p.y):page.touchscreen.tap(p.x,p.y))
    await frame()
  }
  async function controls(){
    const blocked=await dialog.locator('button:visible').evaluateAll(buttons=>buttons.filter(button=>{
      const {x,y,width,height}=button.getBoundingClientRect()
      return width<44 || height<44 || !button.contains(document.elementFromPoint(x+width/2,y+height/2))
    }).map(b=>b.id))
    assert.deepEqual(blocked,[],'Every control is reachable')
  }
  if(features.has('market')){
    await use('#menu')
    await snap('market-menu')
    await use('#market')
    for(const {kind} of items){
      await frame()
      assert.equal(await item.getAttribute('data-kind'),kind)
      await controls()
      await snap('market-'+kind)
      await use('#stock-next')
    }
    await use('#stock-item')
    assert.equal(await item.getAttribute('data-kind'),'lantern')
    await use('#stock-item')
    await use('#stock-map')
    await frame()
    await snap('market-map')
    assert.equal(await page.evaluate(()=>brightwick.fences),48,'map includes the entire fence beyond the walker’s view')
    await point(-13,-13)
    await use('#stock-turn')
    await use('#stock-color')
    await use('#stock-apply')
    const arch={kind:'arch',x:-13,z:-13,turn:1,color:0x217568}
    assert.deepEqual((await save()).market.pieces,[arch])
    await controls()
    await snap('market-placed')
    await use('#stock-remove')
    assert.deepEqual((await save()).market.pieces,[])
    await use('#stock-back')
    assert.deepEqual((await save()).market.pieces,[arch])
    await key('ArrowRight')
    await key('f')
    assert.deepEqual((await save()).market.pieces,[{...arch,x:-12}])
    await use('#cancel')
    await reload()
    assert.deepEqual((await save()).market.pieces,[{...arch,x:-12}])
    await key('o')
    await item.waitFor()
    await use('#cancel')
    console.log(name,'market catalog, turn, paint, map, return, undo, move, reload')
  }
  if(features.has('market-walk')){
    await walk(page,[0,5.7],[-4,5.7],[-4,13.6],[-10,13.6])
    assert.equal(await page.locator('#action strong').textContent(),'Free decorations')
    await snap('market-stall')
    await use('#action')
    await item.waitFor()
    await use('#cancel')
    console.log(name,'walked to Snow Market')
  }
  if(features.has('market-saves')){
    const piece={x:-13,z:-13,kind:'well',turn:0,color:0xb33552,ribbon:'holly'}
    await page.evaluate(data=>localStorage.setItem('brightwick.village',JSON.stringify(data)),
      {version:1,layout:4,actor:0,place:{room:0,x:13,z:13,yaw:0},market:{version:1,pieces:[piece]}})
    await reload()
    await choose(1)
    await key('o')
    await use('#stock-map')
    await point(-13,-13)
    assert.equal(await item.getAttribute('data-kind'),'well')
    await use('#stock-map')
    await point(13,13)
    assert.equal(await page.locator('#stock-apply').textContent(),'Find space')
    await use('#stock-apply')
    assert.deepEqual((await save()).market.pieces,[piece],'a walker is still on the requested plot')
    await use('#stock-apply')
    const [moved]=(await save()).market.pieces
    assert.equal(moved.ribbon,piece.ribbon)
    assert.notEqual(moved.x,piece.x)
    assert.ok(Math.hypot(moved.x-13,moved.z-13)>1.6)
    await use('#stock-back')
    assert.deepEqual((await save()).market.pieces,[piece],'undo keeps the original ribbon')
    await use('#cancel')
    await choose(0)
    await walk(page,[13,14])
    console.log(name,'protected parked walker and moved compatible saved details')
  }
  if(features.has('market-all')){
    for(const [i,{kind,verb}] of items.entries()){
      const piece={kind,turn:i%4,x:12,z:13,color:0xb33552}
      const angle=piece.turn*Math.PI/2
      const place={room:0,x:12+Math.sin(angle)*1.4,z:13+Math.cos(angle)*1.4,yaw:angle-Math.PI}
      await page.evaluate(data=>localStorage.setItem('brightwick.village',JSON.stringify(data)),
        {version:1,layout:4,actor:i%4,place,market:{version:1,pieces:[piece]}})
      await reload()
      assert.equal(await page.locator('#action strong').textContent(),verb,kind)
      await use('#action')
      await page.waitForTimeout(750)
      await controls()
      await snap('use-'+kind)
      if(kind==='swing'){
        await use('#play-photo')
        await frame()
        await snap('market-seat-photo')
        await key('Escape')
        if(!await page.locator('#play-edit').isVisible()) await use('#action')
      }
      await use('#play-edit')
      assert.equal(await item.getAttribute('data-kind'),kind)
      assert.ok(await page.locator('#stock-apply').isDisabled())
      await use('#cancel')
      assert.deepEqual((await save()).market.pieces,[piece])
      console.log(name,'visited and edited',kind)
    }
  }
}
