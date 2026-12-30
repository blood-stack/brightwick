import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const {instance:{exports:e}}=await WebAssembly.instantiate(readFileSync('web/brightwick.wasm'))
e.__wasm_call_ctors?.()
assert.equal(e.version(),1)
assert.equal(e.stride(),36)
assert.ok(e.memory instanceof WebAssembly.Memory)
assert.ok(e.blood_alloc(64,16))
const base = e.blood_alloc(e.capacity(),16)
assert.equal(e.init(base),base)
const h = new Uint32Array(e.memory.buffer,base,16)
const palette = new Uint32Array(e.memory.buffer,h[12],h[13])
assert.equal(palette[34],34,'the palette includes the last sleeping bag material')
const vertices = new DataView(e.memory.buffer,h[4],h[5]*e.stride())
for (let i=35; i<vertices.byteLength; i+=36) {
  const tile = vertices.getUint8(i)
  assert.equal(palette[tile],tile,'every visible material has a palette entry')
}
assert.ok(h[12]+h[13]*4<=h[8])
