import assert from 'node:assert/strict'
import {previewMatch} from '../scripts/check-pbr-preview.mjs'

const original=Buffer.from('<main>Brightwick</main>\n')
const tag='<script async data-explicit-opt-in="true" data-deployment-id="dpl_123abc" src="https://vercel.live/_next-live/feedback/feedback.js"></script>'
const html=value=>previewMatch('index.html',original,Buffer.from(value))
assert.equal(html(original),'exact')
assert.equal(html(original+tag),'toolbar')
for (const body of [
  original+'extra', original+tag+tag, original+tag+'\n',
  original+tag.replace('live/','live.example/'), original+tag.replace('123abc','123" onclick="x'),
  '<main>other</main>\n'+tag, original.subarray(0,-1)
]) assert.equal(html(body),false)
const bytes=Buffer.from([0,0,0xff,1,2,0xfa])
assert.equal(previewMatch('brightwick.wasm',bytes,bytes),'exact')
assert.equal(previewMatch('brightwick.wasm',bytes,Buffer.concat([bytes,Buffer.from(tag)])),false)
assert.equal(previewMatch('renderer.js',original,Buffer.from(original+tag)),false)
console.log('Preview matching passed for exact files, one toolbar and changed HTML, JS or binary data')
