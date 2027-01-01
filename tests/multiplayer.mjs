import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {host} from '../scripts/multiplayer.mjs'

const dir=mkdtempSync(tmpdir()+'/brightwick-')
const start=async()=>{
  const server=host(dir)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  return server
}
let server=await start()
async function post(role,body={},status=200){
  const response=await fetch('http://127.0.0.1:'+server.address().port+'/'+role,{
    method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)
  })
  assert.equal(response.status,status)
  return response.json()
}
try {
  for(const [name,mime] of [['effects.js','javascript'],['outside.mp3','audio/mpeg'],['effects.wav','audio/wav']]){
    const sound=await fetch('http://127.0.0.1:'+server.address().port+'/audio/'+name)
    assert.equal(sound.status,200,name)
    assert.ok(sound.headers.get('content-type').includes(mime))
    assert.deepEqual(Buffer.from(await sound.arrayBuffer()),readFileSync(new URL('../web/audio/'+name,import.meta.url)))
  }
  for(const [name,mime] of [['camp-detail.bin','application/octet-stream'],['wardrobe.webp','image/webp']]){
    const asset=await fetch('http://127.0.0.1:'+server.address().port+'/'+name)
    assert.equal(asset.status,200,name)
    assert.equal(asset.headers.get('content-type'),mime)
    assert.deepEqual(Buffer.from(await asset.arrayBuffer()),readFileSync(new URL('../web/'+name,import.meta.url)))
  }
  const k=await post('kevin'), h=await post('helen')
  // Both browsers credit the already furnished house on their first frame.
  const earned={earned:['nest','collection','flowers','stone','trail','mosaic']}
  const changes={achievements:[k.save.achievements,earned]}
  await post('kevin',{token:k.token,changes})
  assert.deepEqual((await post('helen',{token:h.token,changes})).save.achievements,earned)
  await post('helen',{token:h.token,changes:{achievements:[h.save.achievements,{earned:['nest']}]}},409)
  const place={room:0,x:2,z:3,yaw:0}
  const bag={...k.save.bag,flower:1}
  await post('kevin',{token:k.token,place,changes:{bag:[k.save.bag,bag]}})
  const other=await post('helen',{token:h.token,place:{...place,x:-2}})
  assert.equal(other.save.bag.flower,1)
  assert.equal(other.peer.place.x,2)
  await post('helen',{token:h.token,changes:{bag:[h.save.bag,{...bag,fish:1}]}},409)
  const next=await post('kevin')
  assert.deepEqual(next.place,place)
  await post('kevin',{token:k.token,place:{...place,x:9}},403)
  await post('helen',{token:next.token},403)
  await post('helen',{token:h.token})
  await post('kevin',{token:next.token,place:{...place,x:999}},400)
  await new Promise(resolve=>server.close(resolve))
  server=await start()
  assert.equal((await post('helen')).place.x,-2)
  const resumed=await post('kevin')
  assert.deepEqual(resumed.place,place)
  assert.deepEqual(resumed.save.bag,bag)
  console.log('Takeover, shared progress, conflicts, validation and restart passed')
} finally {
  server.close()
  rmSync(dir,{recursive:true,force:true})
}
