const assert=require('node:assert/strict')

async function project(page,x,z){
  return page.evaluate(([x,z])=>{
    const m=brightwick.camera
    return {x:(1+m[0]*x+m[8]*z+m[12])*innerWidth/2,y:(1-m[1]*x-m[9]*z-m[13])*innerHeight/2}
  },[x,z])
}

async function gesture(page,name){
  if(name==='desktop') return {
    async down(p){ await page.mouse.move(p.x,p.y);await page.mouse.down() },
    async move(p){ await page.mouse.move(p.x,p.y) },
    async up(){ await page.mouse.up() },
    async close(){}
  }
  const cd=await page.context().newCDPSession(page)
  const send=(type,p)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]})
  return {down:p=>send('touchStart',p),move:p=>send('touchMove',p),up:()=>send('touchEnd'),cancel:()=>send('touchCancel'),close:()=>cd.detach()}
}

async function test({page,name,frame,snap,key,use,save,door}){
  const touch=await gesture(page,name)
  await key('p')
  await frame()
  assert.equal(await page.evaluate(()=>brightwick.props),1,'real stone before tapping')
  await snap('brush')
  if(name!=='desktop'){
    const swatches=await page.locator('.pp-color').evaluateAll(nodes=>nodes.map(n=>{
      const box=n.getBoundingClientRect(), chip=n.querySelector('.pp-swatch').getBoundingClientRect()
      return [box.width,box.height,Math.abs((chip.left+chip.right-box.left-box.right)/2)]
    }))
    assert.equal(swatches.length,6)
    assert.ok(swatches.every(([w,h,d])=>w>=43.9 && h>=43.9 && d<1),'44 px, centered paint swatches '+JSON.stringify(swatches))
  }
  const [start,end]=await Promise.all([-2,2].map(x=>project(page,x,3)))
  await touch.down(start)
  await touch.move(end)
  await touch.up()
  await frame()
  assert.deepEqual((await save()).paving.tiles.map(p=>[p.x,p.z]),[-2,-1,0,1,2].map(x=>[x,3]),'fill skipped tiles on a quick drag')
  await snap('trail')
  await use('[aria-label="Undo last path edit"]')
  assert.equal((await save()).paving.tiles.length,0,'undo the stroke in one tap')
  await key('Escape')
  await door(2)
  await use('#edit')
  await frame()
  assert.equal(await page.evaluate(()=>brightwick.props),1,'real chair before tapping')
  await use('[data-theme=cranberry]')
  await use('[data-act=rotate]')
  await frame()
  await snap('preview-chair')
  const first=await project(page,-2,0),next=await project(page,2,0)
  if(touch.cancel){
    await touch.down(first)
    await touch.move(next)
    await touch.cancel()
    assert.equal((await save()).decorating.pieces.length,0)
  }
  await touch.down(first)
  await touch.move(next)
  await frame()
  assert.equal((await save()).decorating.pieces.length,0)
  await touch.up()
  await frame()
  assert.deepEqual((await save()).decorating.pieces,[{kind:'chair',x:2,z:0,turn:1}])
  await snap('chair-down')
  await touch.close()
  await use('#cancel')
  console.log(name,'real previews, continuous brush, one undo, rotated drag and release')
}
module.exports={project,gesture,test}
