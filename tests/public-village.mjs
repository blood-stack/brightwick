import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {randomBytes} from 'node:crypto'
import {host} from '../scripts/multiplayer.mjs'

const dir=mkdtempSync(tmpdir()+'/public-village-')
const code=randomBytes(16).toString('base64url')
const server=host(dir,code)
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
let url='http://127.0.0.1:'+server.address().port
async function post(path,body,access,status){
  const headers={'Content-Type':'application/json'}
  if(access) headers.Authorization='Bearer '+access
  const response=await fetch(url+path,{method:'POST',headers,body:JSON.stringify(body)})
  assert.equal(response.status,status)
  const data=await response.json()
  if(status!==200) assert.deepEqual(data,{})
  return data
}
try {
  await post('/kevin',{},null,401)
  await post('/helen',{},'incorrect',401)
  const k=await post('/kevin',{},code,200)
  await post('/kevin',{},'incorrect',401)
  await post('/kevin',{token:k.token},null,200)
  await post('/helen',{token:k.token},null,403)
  await post('/helen',{},code,200)
  await post('/kevin',{},code,200)
  await post('/kevin',{token:k.token},null,403)
  console.log('Private code, role isolation and takeover passed')
} finally {
  server.close()
  rmSync(dir,{recursive:true,force:true})
}

assert.throws(()=>host(dir,'123'),/Invalid village access code/)
const pinHost=host(dir,'0123')
await new Promise(resolve=>pinHost.listen(0,'127.0.0.1',resolve))
try {
  url='http://127.0.0.1:'+pinHost.address().port
  await post('/kevin',{},'123',401)
  const request=ticket=>fetch(url+'/kevin',{method:'POST',headers:{'Content-Type':'application/json',
    ...(ticket?{'x-village-ticket':ticket}:{Authorization:'Bearer 0123'})},body:'{}'})
  const ticket=(await request()).headers.get('x-village-ticket')
  assert.ok(ticket)
  assert.equal((await request(ticket+'x')).status,401)
  const resumed=await request(ticket)
  assert.equal(resumed.status,200)
  const k=await resumed.json()
  const clock=Date.now
  try {
    Date.now=()=>clock()+181*86400000
    assert.equal((await request(ticket)).status,401)
  } finally { Date.now=clock }
  for(let i=0;i<5;i++) await post('/helen',{},'9999',401)
  await post('/kevin',{},'0123',429)
  const login=await fetch(url+'/helen',{method:'POST',headers:{'Content-Type':'application/json','x-village-ticket':ticket},body:'{}'})
  assert.equal(login.status,401)
  await post('/kevin',{token:k.token},null,200)
  console.log('PIN, shared cooldown and active session passed')
} finally {
  pinHost.close()
  rmSync(dir,{recursive:true,force:true})
}
