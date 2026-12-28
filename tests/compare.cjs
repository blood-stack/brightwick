// Optional matched renderer check. Run from the checkout with playwright-core and Chrome.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')
const {execFileSync} = require('node:child_process')
const {mkdtempSync, rmSync} = require('node:fs')
const {tmpdir} = require('node:os')
const {join, resolve} = require('node:path')

async function compare([width,height]) {
  const runs = []
  for (const name of ['original','current']) {
    const {owner} = await import('/'+name+'/runtime.js')
    const {renderer} = await import('/'+name+'/renderer.js')
    const game = await owner(await (await fetch('/'+name+'/brightwick.wasm')).arrayBuffer())
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const gl = canvas.getContext('webgl2',{alpha:false,antialias:true})
    if (!gl || gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height) throw Error('Wrong WebGL buffer')
    const input = [0,0,0,0,width/height,1.27,0,0]
    const gpu = renderer(gl,game.frame(input,0,1))
    const pixel = new Uint8Array(4)
    const samples = []
    let draws = 0, triangles = 0
    runs.push({
      batch(step) {
        const view = Math.abs(step)%4
        input[5] = [1.27,2.55,.72,.32][view]
        input[7] = view === 3 ? 1 : 0
        input[3] = view === 1 || view === 2 ? 1 : 0
        const start = performance.now()
        for (let i=0; i<16; i++) {
          const stats = gpu.draw(game.frame(input,1,1),(16*step+i)/60,0)
          if (step >= 0) {
            draws = Math.max(draws,stats.calls)
            triangles = Math.max(triangles,stats.triangles)
          }
        }
        // Wait for GPU completion before switching builds.
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
        if (step >= 0) samples.push((performance.now()-start)/16)
        if (gl.getError()) throw Error(name+' WebGL error')
      },
      summary() {
        samples.sort((a,b)=>a-b)
        const at = p => +samples[Math.ceil(samples.length*p)-1].toFixed(3)
        return {name,medianMs:at(.5),p95Ms:at(.95),draws,triangles}
      }
    })
  }
  for (let step=-8; step<48*4; step++) {
    const first = Math.floor(Math.abs(step)/4)%2
    runs[first].batch(step)
    runs[1-first].batch(step)
  }
  return runs.map(run=>run.summary())
}

;(async()=>{
  const original = mkdtempSync(join(tmpdir(),'brightwick-original-'))
  let browser
  try {
    const archive = execFileSync('git',['archive','v1.0.0','brightwick','brightwickcore',
      'brightwicknative','web','workspace.blood','package.json','package.lock'])
    execFileSync('tar',['-x','-C',original],{input:archive})
    for (const cwd of [original,process.cwd()]) {
      execFileSync(process.execPath,[resolve('scripts/prepare.mjs'),'--quiet'],{cwd})
    }
    browser = await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-dev-shm-usage']})
    for (const size of [[2560,1440],[780,1688],[1688,780]]) {
      console.error(process.env.CLI_PLAIN ? 'Comparing' : '⏱ Comparing',size.join('x'))
      const page = await browser.newPage()
      await page.route('**/*',route=>{
        const path = new URL(route.request().url()).pathname
        if (path === '/') return route.fulfill({contentType:'text/html',body:'<body></body>'})
        const match = /^\/(original|current)\/([\w-]+\.(?:js|wasm))$/.exec(path)
        if (!match) return route.abort()
        return route.fulfill({path:join(match[1]==='original' ? original : process.cwd(),'web',match[2]),
          contentType:path.endsWith('.wasm') ? 'application/wasm' : 'text/javascript'})
      })
      await page.goto('http://127.0.0.1/')
      const [baseline,current] = await page.evaluate(compare,size)
      console.log(JSON.stringify({size,baseline,current}))
      assert.equal(baseline.name,'original')
      assert.equal(baseline.draws,33)
      assert.ok(current.draws > 0 && current.draws <= 10,'batch the 24 character joints')
      await page.close()
    }
  } finally {
    await browser?.close()
    rmSync(original,{recursive:true,force:true})
  }
})()
