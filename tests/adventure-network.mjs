import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import {host} from '../scripts/multiplayer.mjs'
import {connect} from '../web/multiplayer.js'
import * as beach from '../web/beach.js'

const lesson=kind=>({
  enabled:true,
  nearby: x=>x===0?kind:null,
  restore:raw=>({done:!!raw?.done}),
  apply(s,a){return a.kind==='finish' && !s.done && (s.done=true)}
})
const features={
  beach,swim:lesson('swim'),bedtime:lesson('bedtime'),bath:lesson('bath'),
  lake:{
    enabled:true,
    nearby:x=>x===2?'sit':'fish',target:x=>x,
    restore:raw=>({total:raw?.total??0}),
    apply(s,a){if(a.kind!=='catch') return false; s.total++; return true}
  },
  mine:{
    enabled:true,
    nearby:x=>x===4?'lift':'strike',target:x=>x,
    restore:raw=>({tripId:raw?.tripId??null,stage:raw?.stage??0}),
    apply(s,a){
      if(a.kind==='trip'){s.tripId=a.tripId;s.stage=0;return true}
      if(a.kind!=='strike'||a.tripId!==s.tripId||s.stage!==a.stage||s.stage>=2) return false
      s.stage++
      return true
    }
  }
}
const at=(room,x=0)=>({room,x,z:room===7?1:0,yaw:0,...room===9?{variant:0}:{}})
async function village(t,handshake){
  const dir=mkdtempSync(tmpdir()+'/adventure-')
  let server,url,time=50000
  const request=fetch
  async function restart(){
    if(server) await new Promise(resolve=>server.close(resolve))
    server=host(dir,undefined,{features,now:()=>time,daytime:{chooseIdle:()=> 'dance'}})
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
    url='http://127.0.0.1:'+server.address().port
  }
  t.after(()=>{server.close();rmSync(dir,{recursive:true,force:true})})
  await restart()
  async function login(role,body={adventures:1}){
    async function post(body,status=200){
      const response=await request(url+'/'+role,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      assert.equal(response.status,status,JSON.stringify({...body,token:undefined}))
      return response.json()
    }
    const first=await post(body)
    let seq=first.ack?.seq??0
    return {first,send:(body,status)=>post({...body,token:first.token},status),
      act:(kind,payload={},place)=>post({token:first.token,place,action:{kind,payload,seq:++seq}})}
  }
  return {login,restart,url,file:dir+'/village.json',advance:ms=>time+=ms,k:await login('kevin',handshake),h:await login('helen',handshake)}
}

test('host authenticates roles, validates rooms, coalesces starts and times completion',async t=>{
  const {k,h,advance}=await village(t)
  await k.send({place:at(6)})
  await k.send({place:at(7,6)},400)
  await k.send({place:{...at(9),variant:3}},400)
  assert.equal((await k.act('start',{kind:'swim',leader:4})).ack.accepted,false)
  assert.equal((await k.act('start',{kind:'swim',leader:1},at(6,1))).scene,null)
  const {scene}=await k.act('start',{kind:'swim',leader:3},at(6))
  const other=await h.act('start',{kind:'swim',leader:2},at(6))
  assert.equal(other.scene.id,scene.id)
  assert.equal(other.scene.leader,3)
  assert.deepEqual(other.scene.participants,[0,1])
  const ref={sceneId:scene.id}
  advance(14999)
  assert.equal((await k.act('finish',ref)).ack.accepted,false)
  advance(1)
  assert.ok((await h.act('finish',ref)).save.swim.done)
  assert.deepEqual((await k.act('leave',ref)).scene.participants,[1])
  assert.equal((await h.act('leave',ref)).scene,null)
})

test('busy client receives and joins a scene with host time',async t=>{
  const {url,k,advance}=await village(t)
  const request=fetch,timeout=setTimeout
  t.after(()=>{globalThis.fetch=request;globalThis.setTimeout=timeout;delete globalThis.location})
  globalThis.location={pathname:'/helen'}
  globalThis.fetch=(path,options)=>request(url+path,options)
  const client=await connect()
  let sync,ready
  const started=new Promise(resolve=>ready=resolve)
  globalThis.setTimeout=(fn,ms,...args)=>{
    if(ms!==90) return timeout(fn,ms,...args)
    sync=fn;ready()
  }
  const data=JSON.parse(client.getItem())
  client.start(data,()=>at(7),()=>true,()=>{})
  await started
  const {scene}=await k.act('start',{kind:'bedtime',leader:2},at(7))
  advance(3500)
  await sync()
  assert.equal(client.scene.id,scene.id)
  let attempts=0
  globalThis.fetch=async(path,options)=>{
    const response=await request(url+path,options)
    if(++attempts===1){await response.json();throw Error('Lost acknowledgment')}
    return response
  }
  const joined=client.send('join',{sceneId:scene.id})
  await sync()
  assert.ok(await joined)
  assert.equal(attempts,2)
  assert.deepEqual(client.scene.participants,[0,1])
  assert.ok(client.elapsed()>=3500)
  globalThis.document={createElement:()=>({append(){},showModal(){}}),body:{append(){}}}
  globalThis.addEventListener=()=>{}
  t.after(()=>{delete globalThis.document;delete globalThis.addEventListener})
  globalThis.fetch=async()=>new Response('{}',{status:403})
  await sync()
  assert.ok(client.stopped)
})

test('two anglers land independently, one lost acknowledgment survives restart',async t=>{
  const {k,h,restart,login,advance}=await village(t)
  const anglers=[k,h]
  const fish=bank=>({castId:1,bank,species:bank,grams:500})
  for(const phase of ['cast','wait','bite','reel']){
    await Promise.all(anglers.map((p,bank)=>p.act('cast',{castId:1,bank,phase},at(8,bank))))
    advance(2300)
  }
  assert.equal((await k.act('catch',fish(1))).ack.accepted,false)
  await Promise.all(anglers.map((p,i)=>p.act('catch',fish(i))))
  const retry={action:{kind:'catch',payload:fish(0),seq:6}}
  const result=await k.send(retry)
  assert.ok(result.ack.accepted)
  assert.equal(result.save.lake.total,2)
  assert.equal(result.save.bag.fish,2)
  assert.equal(result.casts[1].phase,'landed')
  await k.send({changes:{lake:[result.save.lake,{total:999}]}},400)
  await restart()
  const resumed=await login('kevin')
  assert.deepEqual((await resumed.send(retry)).ack,result.ack)
  assert.equal((await resumed.act('catch',fish(0))).ack.accepted,false)
  assert.equal((await resumed.act('cast',{...fish(0),phase:'cast'})).ack.accepted,false)
  assert.equal((await resumed.send({})).save.bag.fish,2)
})

test('two walkers share shells and ocean fish without mixing up the lake',async t=>{
  const {k,h,advance,restart,login}=await village(t)
  const shore=spot=>({room:16,x:beach.spots[spot].x,z:beach.spots[spot].z,yaw:0})
  const pier={room:16,x:-5,z:5,yaw:0}
  assert.equal((await k.act('shell',{spot:0},at(8))).ack.accepted,false)
  assert.equal((await k.act('shell',{spot:1},shore(0))).ack.accepted,false)
  assert.ok((await k.act('shell',{spot:0},shore(0))).ack.accepted)
  assert.equal((await k.act('shell',{spot:0},shore(0))).ack.accepted,false,'one pickup per visit')
  assert.ok((await h.act('shell',{spot:7},shore(7))).ack.accepted)
  await k.send({place:{room:15,x:0,z:8,yaw:0}})
  assert.deepEqual((await k.act('shell',{spot:0},shore(0))).save.beach.shells,[3,0,0,0,0])
  const fish={castId:1,bank:0,species:2,grams:480}
  await h.send({place:at(8)})
  for(const phase of ['cast','wait','bite','reel']){
    assert.ok((await k.act('cast',{...fish,phase},pier)).ack.accepted)
    advance(2300)
  }
  assert.deepEqual((await h.send({})).casts,[null,null],'an ocean cast stays out of Star Lake')
  const lake=(await h.send({})).save.lake.total
  const {save}=await k.act('catch',fish)
  assert.deepEqual([save.beach.total,save.beach.catches,save.bag.fish,save.lake.total],[1,[{kind:2,grams:480}],1,lake])
  assert.equal((await k.act('catch',fish)).ack.accepted,false)
  await restart()
  assert.deepEqual((await login('kevin')).first.save.beach,save.beach)
})

test('one trip survives races, one exit and reload until the last explicit exit',async t=>{
  const {k,h,restart,login}=await village(t)
  const {tripId}=await k.send({place:at(9)})
  assert.ok(tripId)
  assert.equal((await h.send({place:at(9)})).tripId,tripId)
  const hit={tripId,floor:0,seam:0,stage:0}
  for(const wrong of [{floor:1},{seam:2},{tripId:'expired'}])
    assert.equal((await k.act('strike',{...hit,...wrong})).ack.accepted,false)
  const race=await Promise.all([k,h].map(p=>p.act('strike',hit)))
  assert.equal(race.filter(r=>r.ack.accepted).length,1)
  assert.equal((await k.send({place:at(0)})).tripId,tripId)
  await restart()
  const other=await login('helen')
  assert.equal(other.first.save.mine.stage,1)
  assert.equal(other.first.tripId,tripId)
  assert.equal((await other.send({place:at(0)})).tripId,null)
  const next=await other.send({place:at(4)})
  assert.notEqual(next.tripId,tripId)
  assert.equal(next.save.mine.stage,0)
})

test('only host-confirmed landings may rebase a pending bag edit',async t=>{
  const {k,h,advance}=await village(t)
  const bag={...k.first.save.bag,fish:9999}
  await k.send({changes:{bag:[k.first.save.bag,bag]}})
  for(const phase of ['cast','wait','bite','reel']){
    await h.act('cast',{castId:1,bank:0,phase},at(8))
    advance(2300)
  }
  await h.act('catch',{castId:1,bank:0,species:0,grams:300})
  const stale={rewards:0,changes:{bag:[bag,{...bag,meal:1}]}}
  const result=await k.send(stale)
  assert.deepEqual(result.save.bag,{...bag,fish:10000,meal:1})
  await k.send(stale,409)
})

test('host chooses one daytime game, shares passes and rejects stale sequences',async t=>{
  const {k,h,advance}=await village(t)
  const args={eligible:[2,3],positions:Array(16).fill(0),daySeconds:112.5}
  await k.send({action:{seq:2,kind:'idle',payload:args}},409)
  assert.equal((await k.act('idle',args,at(0))).idle,null)
  args.daySeconds=262.5
  const {idle}=await k.act('idle',args)
  assert.equal(idle.kind,'dance')
  assert.deepEqual((await h.act('idle',args,at(0))).idle,idle)
  assert.equal((await h.act('pass',{actor:1})).idle.pass,1)
  assert.equal((await k.act('interrupt')).idle,null)
  await k.act('idle',args)
  advance(8000)
  assert.equal((await h.send({})).idle,null)
})

test('only a matching retry receives an earlier acknowledgment',async t=>{
  const {k}=await village(t)
  await k.act('start',{kind:'swim',leader:0},at(6))
  await k.send({action:{seq:1,kind:'finish',payload:{sceneId:'fake'}}},409)
})

test('each walker retains a separate home checkpoint while camping',async t=>{
  const {k,h,restart,login}=await village(t)
  await k.send({place:at(2,1)})
  await h.send({place:at(0,3)})
  await k.send({place:at(4)})
  await h.send({place:at(9)})
  await restart()
  assert.deepEqual((await login('kevin')).first.home,at(2,1))
  assert.deepEqual((await login('helen')).first.home,at(0,3))
})

test('a landing requires ordered cast phases and elapsed host time',async t=>{
  const {k}=await village(t)
  const fish={castId:1,bank:0,species:0,grams:300}
  const step=phase=>k.act('cast',{...fish,phase},at(8))
  await step('cast')
  assert.equal((await step('reel')).ack.accepted,false)
  for(const phase of ['wait','bite','reel']) assert.ok((await step(phase)).ack.accepted)
  assert.equal((await k.act('catch',fish)).ack.accepted,false)
})

test('upgrade a pre-adventure camp once and preserve unknown fields on every write',async t=>{
  const {k,h,file,restart,login}=await village(t)
  const camping=k.first.save.camping
  const trip={protein:'tofu',gathered:[],site:null,split:false,lit:false,dish:null}
  const packed={...camping,trip}
  await k.send({place:at(4),changes:{camping:[camping,packed]}})
  await h.send({place:at(4)})
  const {save,places}=JSON.parse(readFileSync(file))
  save.extension={favorite:'juniper'}
  delete save.mine
  writeFileSync(file,JSON.stringify({save,places}))
  await restart()
  const first=(await login('kevin')).first
  assert.ok(first.tripId)
  assert.equal(first.save.mine.tripId,first.tripId)
  await restart()
  const other=await login('helen')
  assert.equal(other.first.tripId,first.tripId)
  const exit=await other.send({place:at(0),changes:{camping:[packed,camping]}})
  assert.deepEqual(exit.save.camping.trip,trip)
  assert.equal((await (await login('kevin')).send({place:at(0)})).save.camping.trip,null)
  assert.deepEqual(JSON.parse(readFileSync(file)).save.extension,save.extension)
})

test('legacy checkpoints discard omitted adventure fields without losing other edits',async t=>{
  const {login,h}=await village(t)
  const k=await login('kevin',{})
  const {swim,bag}=h.first.save
  const result=await k.send({changes:{swim:[swim,null],bag:[bag,{...bag,meal:1}]}})
  assert.equal(result.save.swim,undefined)
  assert.equal((await k.send({})).save.swim,undefined)
  assert.deepEqual((await h.send({})).save.swim,swim)
  assert.equal(result.save.bag.meal,1)
})

test('legacy login maps adventure rooms to parents before the first checkpoint',async t=>{
  const {k,login}=await village(t)
  await k.send({place:at(6)})
  const old=await login('kevin',{})
  assert.equal(old.first.place.room,2)
  for(const key of ['swim','mine','bedtime','lake','trail']) assert.ok(!(key in old.first.save))
  const legacy=await old.send({place:old.first.place,changes:{trail:[null,null]}})
  assert.equal(legacy.place.room,2)
  const fresh=await login('kevin')
  assert.ok(fresh.first.save.swim)
  await fresh.send({place:at(9)})
  const returning=await login('kevin',{})
  assert.equal(returning.first.place.room,4)
  assert.equal((await returning.send({place:returning.first.place})).tripId,returning.first.tripId)
})

test('old login never writes a solo trail to the shared save',async t=>{
  const {k:old}=await village(t,{})
  const reply=await old.send({changes:{trail:[null,null]}})
  assert.ok(!('trail' in reply.save))
  await old.send({changes:{trail:[null,at(8)]}},400)
})

test('Camp joins only the observed expedition and reserves a place before the last exit',async t=>{
  const {k,h,restart,login}=await village(t)
  const empty=k.first.save.camping
  const packed={...empty,trip:{protein:'tofu',gathered:[],site:null,split:false,lit:false,dish:null}}
  const start=()=>k.send({place:at(4),changes:{camping:[empty,packed]}})
  const home=at(2,1)
  const previous=await start()
  await h.send({place:home})
  await k.send({place:at(0)})
  const late=await h.act('joinTrip',{tripId:previous.tripId},home)
  assert.equal(late.ack.accepted,false)
  assert.deepEqual(late.place,home)
  assert.equal(late.save.camping.trip,null)
  assert.equal(late.tripId,null)

  const current=await start()
  assert.notEqual(current.tripId,previous.tripId)
  const stale=await h.act('joinTrip',{tripId:previous.tripId},home)
  assert.equal(stale.ack.accepted,false)
  assert.deepEqual(stale.place,home)
  const joined=await h.act('joinTrip',{tripId:current.tripId},home)
  assert.equal(joined.ack.accepted,true)
  assert.equal(joined.place.room,4)
  assert.deepEqual(joined.home,home)
  const exit=await k.send({place:at(0)})
  assert.equal(exit.tripId,current.tripId)
  assert.deepEqual(exit.save.camping,packed)
  await restart()
  const resumed=await login('helen')
  assert.equal(resumed.first.place.room,4)
  assert.deepEqual(resumed.first.home,home)
  assert.equal(resumed.first.tripId,current.tripId)
  assert.equal((await resumed.send({place:home})).tripId,null)
})

for(const [kind,room,duration] of [['bedtime',7,10000],['swim',6,15000],['bath',17,22000]]){
  test(kind+' replay belongs to the last participant, even at the room entrance',async t=>{
    const {k,h,advance}=await village(t)
    const entrance=at(room,room===7?-3:1)
    const {scene}=await k.act('start',{kind,leader:2},at(room))
    const ref={sceneId:scene.id}
    assert.ok((await h.act('join',ref,entrance)).ack.accepted)
    advance(duration-1)
    assert.equal((await h.act('replay',ref)).ack.accepted,false)
    advance(1)
    assert.ok((await k.act('finish',ref)).ack.accepted)
    assert.equal((await h.act('replay',ref)).ack.accepted,false)
    assert.ok((await k.act('leave',ref)).ack.accepted)
    assert.equal((await k.act('replay',ref)).ack.accepted,false)
    const next=await h.act('replay',ref)
    assert.ok(next.ack.accepted,'invited walker can replay without returning to the trigger')
    assert.notEqual(next.scene.id,scene.id)
    assert.equal(next.scene.start,next.clock)
    assert.equal(next.scene.leader,2)
    assert.deepEqual(next.scene.participants,[1])
    assert.deepEqual(next.place,entrance)
    assert.equal((await h.act('leave',ref)).ack.accepted,false)
    const again={sceneId:next.scene.id}
    assert.equal((await h.act('replay',again)).ack.accepted,false)
    advance(duration)
    assert.equal((await h.act('finish',again)).ack.accepted,false)
    assert.ok((await h.act('leave',again)).ack.accepted)
    assert.equal((await h.act('start',{kind,leader:2})).ack.accepted,false)
  })
}

test('the shared village owns new activity progress and keeps town trips out of camp',async t=>{
  const {k,h}=await village(t)
  for(const key of ['bath','beach']){
    const initial=k.first.save[key]
    await k.send({changes:{[key]:[initial,initial]}},400)
  }
  for(const room of [15,16,15,3,15,0,2,12,7,17]){
    const place={room,x:0,z:1,yaw:0}
    const reply=await k.send({place})
    assert.deepEqual(reply.home,place)
    assert.deepEqual((await h.send({})).peer.place,place)
    assert.equal(reply.tripId,null)
  }
})

test('estate positions survive a host restart and reject nonexistent rooms and blocked ground',async t=>{
  const {k,h,login,restart,file}=await village(t)
  for(const room of [2,10,2,11,2,12,13,12,7,12,14]){
    const place={room,x:0,z:2,yaw:0}
    assert.deepEqual((await k.send({place})).place,place)
    assert.deepEqual((await h.send({})).peer.place,place)
    await k.send({place:{...place,variant:3}},400)
  }
  for(const [room,x,z] of [[18,0,0],[15,10.1,0],[16,0,-10.1],[17,0,3.7],[10,0,-1],[11,0,-2.8],[13,0,-1],[14,0,-1],[0,7,-8],[0,6,22],[0,12,25]]){
    await k.send({place:{room,x,z,yaw:0}},400)
  }
  await h.send({place:{room:15,x:0,z:8,yaw:0}})
  await restart()
  assert.equal((await login('kevin')).first.place.room,14)
  assert.equal((await login('helen')).first.place.z,8)
  const raw=JSON.parse(readFileSync(file))
  raw.save.layout=4
  raw.places[0]=raw.homes[0]={room:0,x:4,z:-7,yaw:0}
  raw.places[1]=raw.homes[1]={room:7,x:4.5,z:3.4,yaw:0}
  writeFileSync(file,JSON.stringify(raw))
  await restart()
  assert.equal((await login('kevin')).first.home.z,-4)
  assert.equal((await login('helen')).first.place.x,-3)
})

test('drawing room only moves displaced saved walkers when the host loads its file',async t=>{
  const {k,h,login,restart,file}=await village(t)
  for(const z of [.15,-2]){
    const place={room:11,x:0,z,yaw:0}
    assert.deepEqual((await k.send({place})).place,place)
    assert.deepEqual((await h.send({})).peer.place,place)
  }
  const chair={room:11,x:-3.43,z:-1.12,yaw:0}
  const sofa={room:11,x:3.55,z:.55,yaw:0}
  const open={room:11,x:-2,z:1,yaw:.25}
  for(const place of [chair,sofa])await k.send({place},400)
  const raw=JSON.parse(readFileSync(file))
  raw.save.layout=5
  raw.places=[chair,open]
  raw.homes=[sofa,open]
  writeFileSync(file,JSON.stringify(raw))
  await restart()
  const visitor=await login('kevin')
  const mat={room:11,x:-3,z:1,yaw:Math.PI/2}
  assert.deepEqual(visitor.first.place,mat)
  assert.deepEqual(visitor.first.home,mat)
  assert.deepEqual(visitor.first.peer.place,open)
  await visitor.send({place:chair},400)
})
