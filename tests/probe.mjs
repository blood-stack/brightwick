import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const {instance:{exports:e}}=await WebAssembly.instantiate(readFileSync('web/brightwick.wasm'))
e.__wasm_call_ctors?.()
assert.equal(e.version(),1)
assert.equal(e.stride(),36)
assert.ok(e.memory instanceof WebAssembly.Memory)
assert.ok(e.blood_alloc(64,16))
