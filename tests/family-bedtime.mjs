import assert from 'node:assert/strict'
import {route,localActions,features} from '../web/adventures.js'
import {act,initAdventures} from '../scripts/adventure-host.mjs'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {visibility} from '../web/visibility.js'
import {progress} from '../web/village-state.js'

const bed=features.bedtime
assert.equal(route(7,0,1,0)?.action,'bedtime','Gather at the shared bed')
assert.equal(route(2,1,-3,0)?.room,12)
assert.equal(route(12,4.4,1,0)?.room,7)
assert.equal(route(7,-4.3,1,0)?.room,12)
assert.equal(route(7,4,1,0)?.room,17)

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))
const render=()=>game.frame([0,0,0,0,1.6,1.27,0,8],0,1)
const load=bedtime=>progress({getItem:()=>JSON.stringify({version:1,layout:4,bedtime})},{bedtime:bed})
assert.equal(load().bedtime.done,false)
assert.ok(load({version:2}).newer())
assert.equal(load({version:1,done:'true'}).bedtime.done,false)
const finish={kind:'finish',leader:0,elapsed:10000}
for(const change of [{kind:'start'},{elapsed:9999},{elapsed:Infinity},{leader:4}]){
  assert.equal(bed.apply(bed.restore(),{...finish,...change}),false)
}

// Compare each limb vertex to the actual cross-section of the solid quilt beneath the stitching.
function checkCover({scene,instances,vertices,indices,parts}){
  const {matrix:q,mesh}=parts[0]
  const quilt=new Float32Array(mesh.vertices.buffer,mesh.vertices.byteOffset,mesh.vertices.length/4)
  const top=[]
  for(let i=0;i<quilt.length;i+=9){
    if(Math.abs(quilt[i+2]-1.29)<.001 && quilt[i]>=0 && quilt[i+1]>.10001)top.push([quilt[i],quilt[i+1]])
  }
  top.sort((a,b)=>a[0]-b[0])
  const points=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  for(let id=0;id<4;id++)for(let joint=2;joint<6;joint++){
    const row=32+id*24+joint*4,k=scene[row+2]*16
    for(const index of indices.subarray(scene[row],scene[row]+scene[row+1])){
      const i=index*9
      const coord=n=>instances[k+12+n]+points[i]*instances[k+n]+points[i+1]*instances[k+4+n]+points[i+2]*instances[k+8+n]
      const x=Math.abs(coord(0)-q[12])/q[0],z=(coord(2)-q[14])/q[10]
      if(z<-.39 && (joint<4 || id>=2))continue // Shoulders and plush hips can rest beside the pillows.
      const y=(coord(1)-q[13])/q[5]
      const edge=top.findIndex(([u],i)=>i>0 && u>=x)
      assert.ok(edge>0 && z>=-.39 && z<=1.29)
      const [a,b]=top[edge-1],[c,d]=top[edge]
      assert.ok(y<b+(d-b)*(x-a)/(c-a),
        'Uncovered limb '+id+'/'+joint+' at '+[x,y,z])
    }
  }
}

for(let leader=0;leader<4;leader++){
  game.select(leader)
  game.arrange(2,[])
  game.arrange(12,[])
  game.arrange(7,[])
  const entry=game.position()
  assert.equal(route(7,entry.x,entry.z,0),null)
  for(let i=0;i<40 && game.position().x< -1;i++)game.frame([1,0,0,0,1.6,1.27,0],6,1)
  assert.equal(route(7,game.position().x,game.position().z,0)?.action,'bedtime')
  assert.equal(game.resume({...entry,x:0,z:-1}),false)
  assert.equal(game.resume({...entry,x:3,z:-1.77}),false)
  assert.ok(game.resume({...entry,x:4,z:-1.77}))
  assert.ok(game.resume({...entry,x:0,z:1}))
  const walking=render()
  // Each pillow gets its own upholstered headboard panel, clear of the pillow tops.
  const room=new Float32Array(walking.vertices.buffer,walking.vertices.byteOffset,walking.vertices.length/4)
  for(const x of [-1.74,-.58,.58,1.74]){
    const panel=[]
    for(let i=0;i<room.length;i+=9){
      if(Math.abs(room[i]-x)<.57 && room[i+1]>.82 && room[i+1]<1.47
        && room[i+2]>-2.97 && room[i+2]<-2.85)panel.push(room[i]-x)
    }
    assert.ok(Math.min(...panel)<-.45 && Math.max(...panel)>.45,'Missing wide headboard panel at '+x)
  }
  bed.draw(walking,{model:game.model})
  assert.ok(walking.parts[0].mesh.indices.length)
  const actors=walking.actors.slice(),instances=walking.instances.slice()
  const start={kind:'bedtime',area:7,floor:0,leader}
  for(const reducedMotion of [true,false]){
    let now=0,saves=0,requests=0,replays=0
    const data={actor:leader,daySeconds:123,camping:{trip:{phase:'night'}},bedtime:bed.restore({version:1,extra:7})}
    const channel=localActions(data,()=>saves++,features,()=>now)
    const begin=()=>channel.send('start',start)
    const leave=()=>channel.send('leave',{sceneId:channel.scene.id})
    const controls={children:[{},{style:{}},{style:{}}]}
    const ctx={leader,reducedMotion,model:game.model,elapsed:channel.elapsed,
      root:{children:[{style:{}},{style:{}},controls]},
      send:async kind=>{
        requests++
        return channel.send(kind,{sceneId:channel.scene.id})
      },
      close:leave,replay(){leave();begin();replays++}}
    assert.ok(begin())
    let session=bed.open(ctx)
    function sample(ms){
      now=channel.scene.start+ms
      session.frame()
      const frame={...walking,camera:walking.camera.slice()}
      session.view(frame,390,844)
      assert.ok(frame.instances.every(Number.isFinite))
      assert.ok(frame.staged)
      return frame
    }
    sample(9999)
    assert.equal(requests,0)
    assert.equal(session.key({code:'KeyF'}),false)
    assert.equal(session.key({code:'KeyR'}),false)
    assert.equal(replays,0)
    assert.ok(channel.scene)
    ctx.close()
    assert.equal(data.bedtime.done,false)
    assert.ok(begin())
    session=bed.open(ctx)
    const greeting=sample(350)
    assert.ok(greeting.instances[(greeting.scene[34]+leader*6+3)*16]<0)
    sample(1950)
    assert.equal(Number(ctx.root.children[1].style.opacity),0)
    const lift=sample(2800)
    const hug=sample(3350)
    assert.ok(hug.actors[12]<lift.actors[12])
    const sleep=sample(5500)
    assert.ok(sleep.actors[8]>hug.actors[8])
    assert.equal(sleep.parts.length,1)
    assert.ok(lift.parts[0].matrix[13]>sleep.parts[0].matrix[13])
    assert.ok(sleep.asleep)
    checkCover(sleep)
    const faded=visibility()({...sleep,activity:'bedtime',focusMask:15},5.5,true)
    assert.ok(faded.every(item=>!item.part && item.object!==1),'quilt and bed stay solid')
    const late=bed.open(ctx)
    const joined={...walking,camera:walking.camera.slice()}
    late.view(joined,1280,720)
    assert.deepEqual(joined.instances,sleep.instances)
    const faces=new Set()
    for(const [id,height] of [1.385,1.31,.538,.647].entries()){
      const m=sleep.instances,k=(sleep.scene[34]+id*6+1)*16
      const z=m[k+14]+height*m[k+6],q=sleep.parts[0].matrix
      assert.ok(m[k+9]>.99 && z<q[14]-.39*q[10],'face above quilt edge')
      assert.ok(Math.abs(m[k+12])<q[0]*.625)
      faces.add(m[k+12])
    }
    assert.equal(faces.size,4)
    sample(9999)
    assert.equal(requests,0)
    const awake=sample(10000)
    assert.equal(awake.asleep,false)
    assert.ok(awake.smiling)
    for(let id=0;id<4;id++){
      const head=(awake.scene[34]+id*6+1)*16
      const facing=-32*(awake.instances[head+9]*awake.camera[6]+awake.instances[head+10]*awake.camera[10])
      assert.ok(facing>.9,'Waking face looks towards the camera for actor '+id)
      assert.ok(awake.instances[head+16]>.9,'Left arm relaxes after stretching')
    }
    assert.equal(awake.instances[awake.scene[34]*16+5],1)
    assert.equal(requests,1)
    sample(11000)
    assert.equal(requests,1)
    assert.equal(controls.children[1].style.display,'grid')
    for(const code of ['KeyF','KeyR'])assert.equal(session.key({code,repeat:true}),false)
    assert.ok(channel.scene)
    assert.equal(replays,0)
    if(reducedMotion)assert.equal(session.key({code:'KeyR'}),true)
    else controls.children[1].onclick()
    assert.equal(replays,1)
    assert.equal(channel.elapsed(),0)
    session=bed.open(ctx)
    sample(10000)
    if(reducedMotion)assert.equal(session.key({code:'KeyF'}),true)
    else controls.children[2].onclick()
    assert.equal(channel.scene,null)
    assert.equal(saves,1)
    assert.deepEqual(load(data.bedtime).bedtime,{version:1,done:true,extra:7})
    assert.equal(data.daySeconds,123)
    assert.deepEqual(data.camping,{trip:{phase:'night'}})
    assert.deepEqual(walking.actors,actors)
    assert.deepEqual(walking.instances,instances)
  }

  const state={places:[game.position(),entry],save:{bedtime:bed.restore()}}
  const live=initAdventures(state)
  const send=(id,now,kind,payload={sceneId:live.scene.id})=>
    act(state,live,id,features,null,now,{kind,payload})
  assert.ok(send(0,0,'start',start))
  assert.ok(send(1,5500,'join'))
  assert.deepEqual(live.scene.participants,[0,1])
  assert.equal(live.scene.start,0)
  const controls={children:[{},{style:{}},{style:{}}]}
  let replayed=false
  const shared=bed.open({root:{children:[{},{},controls]},elapsed:()=>10000,
    participants:()=>live.scene.participants,replay:()=>{replayed=true},
    send:kind=>send(0,10000,kind)})
  assert.equal(send(1,9999,'finish'),false)
  assert.ok(send(1,10000,'finish'))
  assert.equal(send(0,10000,'finish'),false)
  shared.frame()
  assert.equal(controls.children[1].style.display,'none','Cannot restart a scene the peer still holds')
  assert.equal(shared.key({code:'KeyR'}),false)
  assert.equal(replayed,false)
  assert.ok(send(1,10100,'leave'))
  assert.deepEqual(live.scene.participants,[0])
  shared.frame()
  assert.equal(controls.children[1].style.display,'grid')
  controls.children[1].onclick()
  assert.ok(replayed)
  assert.ok(send(0,10150,'leave'))
  assert.ok(send(0,11000,'start',start))
  assert.equal(send(0,21000,'finish'),false)
  assert.equal(state.save.bedtime.done,true)
  game.arrange(12,[])
  assert.equal(route(12,game.position().x,game.position().z,0),null)
  game.arrange(2,[])
  game.arrange(0,[])
}
console.log('🛏️ Family bedtime passed for all four leaders in solo and shared scenes')
