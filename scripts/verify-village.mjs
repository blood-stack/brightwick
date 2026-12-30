// Probe the persistent host without signing in or replacing either walker.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {tailnetIPv4} from './serve.mjs'
import {verifyRelease} from './verify-live.mjs'

const ip=tailnetIPv4()
assert.ok(ip,'Connect the host to Tailscale before testing the shared village')
const page=readFileSync(new URL('../web/index.html',import.meta.url))
const files=new Map([['kevin',page],['helen',page]])
for(const name of ['adventure-activities.js','brightwick.wasm']){
  files.set(name,readFileSync(new URL('../web/'+name,import.meta.url)))
}
await verifyRelease('http://'+ip+':4317/',files)
for(const role of ['kevin','helen']){
  const response=await fetch('http://127.0.0.1:4318/'+role,{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(5000),
    headers:{'content-type':'application/json'},body:'{"adventures":1}'
  })
  assert.equal(response.status,401,role+' should require private sign-in')
}
console.log('Kevin and Helen match the local build. Both relay routes require sign-in.')
