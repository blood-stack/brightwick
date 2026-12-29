import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import relay from '../api/village.js'

const config=JSON.parse(readFileSync('vercel.json'))
for(const role of ['kevin','helen']) assert.ok(config.rewrites.some(r=>r.source==='/'+role && r.destination==='/index.html'))
process.env.VILLAGE_HOST='https://example.invalid:8443'
const req={method:'POST',headers:{origin:'https://bloodstack.dev','content-type':'application/json',authorization:'Bearer sample'},query:{role:'kevin'},body:{}}
const res={setHeader(){},end(){},status(code){this.statusCode=code;return this},json(){}}
let calls=0
globalThis.fetch=async(url,options)=>{
  calls++
  assert.equal(String(url),'https://example.invalid:8443/kevin')
  assert.equal(options.headers.authorization,'Bearer sample')
  assert.equal(options.body,'{}')
  assert.equal(options.redirect,'error')
  return new Response('{}',{status:401})
}
for(const change of [{method:'GET'},{query:{role:'../other'}},{headers:{...req.headers,origin:'https://example.org'}}]){
  await relay({...req,...change},res)
  assert.equal(res.statusCode,403)
}
assert.equal(calls,0)
await relay(req,res)
assert.equal(res.statusCode,401)
assert.equal(calls,1)
console.log('Role links and restricted relay passed')
let cookie
res.setHeader=(key,value)=>{if(key==='Set-Cookie')cookie=value}
globalThis.fetch=async()=>new Response('{}',{headers:{'x-village-ticket':'123.abc'}})
await relay(req,res)
assert.match(cookie,/^bw-kevin=123\.abc;.*HttpOnly.*Secure.*SameSite=Strict/)
req.cookies={'bw-kevin':'123.abc'}
delete req.headers.authorization
globalThis.fetch=async(url,options)=>{
  assert.equal(options.headers['x-village-ticket'],'123.abc')
  return new Response('{}')
}
await relay(req,res)
assert.equal(res.statusCode,200)
