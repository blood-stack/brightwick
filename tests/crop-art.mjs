import assert from 'node:assert/strict'
import {cropArt} from '../web/crop-art.js'

const ids = new Set()
const crops = new Set()
for (const seed of ['strawberry', 'pineapple', 'tomato', 'melon']) {
  for (const stage of ['grow', 'ready']) {
    const art = cropArt(seed, stage, 'sample')
    assert.match(art, /^<svg [^>]*aria-hidden="true"/)
    assert.match(art, /viewBox="0 0 100 100"/)
    crops.add(art)
  }
  for (const slot of ['tray', 'bed']) {
    const svg = cropArt(seed, 'ready', slot + seed)
    const local = [...svg.matchAll(/ id="([^"]+)"/g)].map(match => match[1])
    assert.ok(local.length)
    for (const id of local) {
      assert.ok(!ids.has(id), id)
      ids.add(id)
    }
    for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(local.includes(ref), ref)
  }
}
assert.equal(crops.size, 8)
