import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

const index=readFileSync('web/index.html','utf8')
const camp=readFileSync('web/camp.html','utf8')
const style=readFileSync('web/style.css','utf8')
const icon=readFileSync('web/favicon.svg','utf8')

// The supplied Option A vector must stay byte-for-byte intact.
assert.equal(createHash('sha256').update(icon).digest('hex'),
  'bc2d14f94f914e5878acc387ee8250ea68952bf565ab498ebb0c39d81883d636')
assert.match(icon, /<rect width="512" height="512" rx="112" fill="#df4336"\/>/)
assert.match(icon, /fill="#fff7e4"/)

// Both pages point the tab at the snowy B. The game no longer blanks the icon.
const favicon=/<link rel="icon" href="favicon\.svg" type="image\/svg\+xml" sizes="any">/
assert.match(index, favicon)
assert.match(camp, favicon)
assert.ok(!index.includes('<link rel="icon" href="data:,">'))
assert.ok(!camp.includes('<link rel="icon" href="brightwick.svg">'))

// The persistent lockup reuses the live quest node and the existing Menu.
assert.match(index, /<div id="brand-head">/)
assert.match(index, /<button id="brand" popovertarget="pack" aria-label="Brightwick menu"/)
assert.match(index, /<img src="brightwick\.svg" alt="Brightwick" width="330" height="96">/)
assert.match(index, /<div id="guide" hidden>/)
assert.match(index, /<button id="menu" popovertarget="pack"/)
assert.ok(index.indexOf('id="brand-head"')<index.indexOf('id="guide"'))

// The brand is transparent, keeps the source aspect ratio and a 44 px tap target.
assert.match(style, /#brand img\{[^}]*width:clamp\(132px,40vw,155px\)[^}]*aspect-ratio:330\/96/)
assert.match(style, /@media\(min-width:620px\)\{#brand img\{width:clamp\(165px,13vw,180px\)\}\}/)
assert.match(style, /@media\(max-height:440px\)\{#brand img\{width:clamp\(130px,17vw,150px\)\}\}/)
assert.match(style, /#brand\{[^}]*background:none;border:0;box-shadow:none/)
assert.match(style, /#brand\{[^}]*padding:3px 0/)
assert.match(style, /body:has\(#replies:not\(\[hidden\]\)\) :is\(#guide,nav\)\{display:none\}/)
assert.match(style, /body:has\(#greeting:not\(\[hidden\]\)\) :is\(#guide,nav\)\{display:none\}/)
assert.ok(!style.includes('body:has(#replies:not([hidden])) :is(#stick,#talk,header,#labels)'))

console.log('Branding: full wordmark, stacked quest, shared Menu and Option A favicon verified.')
