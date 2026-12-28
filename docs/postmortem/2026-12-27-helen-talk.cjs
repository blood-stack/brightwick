// Run with the same playwright-core setup as scripts/chrome.cjs.
const {chromium} = require('playwright-core')
const assert = require('node:assert/strict')

async function check() {
  const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
  try {
    for (const touch of [false,true]) {
      const page = await browser.newPage({hasTouch:touch,viewport:touch ? {width:390,height:844} : {width:1280,height:720}})
      await page.goto('https://brightwick-hp.vercel.app/?bench')
      await page.waitForFunction(()=>window.brightwick?.ready)
      await page.evaluate(()=>{
        document.querySelector('#reset').click()
        const game = window.brightwick
        game.control = input => {
          input[0] = Number(game.actors[0] < .74)
          if (!input[0]) game.control = null
        }
      })
      await page.waitForFunction(()=>!brightwick.control)
      await page.waitForTimeout(1000)
      const talk = page.locator('#talk')
      assert.equal(await talk.getAttribute('aria-label'),'Talk to Helen')
      if (touch) await talk.tap()
      else await page.keyboard.press('e')
      await page.locator('#greeting').waitFor({state:'visible'})
      assert.equal(await page.locator('#greeting strong').textContent(),'Helen')
      await page.close()
    }
  } finally {
    await browser.close()
  }
}
check().catch(error=>{console.error(error); process.exitCode=1})
