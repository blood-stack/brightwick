import {soundSettings} from './audio.js'
import {showNews} from './whats-new.js'
import {connect} from './multiplayer.js'
import {thoughtUI} from './thoughts.js'
import {greeting as familyGreeting} from './characters.js'
import {menuTime} from './daylight.js'
import {owner,clock,cameraZoom,stickVector,nearbySpeaker} from './runtime.js'
import {graphicsSettings,qualityControl,renderRatio} from './graphics.js'
import {configure as configureFeel,frame as shakeFrame,shiftCamera} from './feel.js'
import {renderer,wardrobeSheet} from './renderer.js'
import {shutter} from './shutter.js'
import {village} from './village.js'
import {orbitInput} from './orbit.js'

const $ = selector => document.querySelector(selector)
const canvas = $('canvas'), message = $('output'), labels = $('#labels')
const gl = canvas.getContext('webgl2',{alpha:false,antialias:true})
const touch = matchMedia('(any-pointer: coarse)')
const keys = new Set()
const input = [0,0,0,0,1,1,0]
const panel=$('#graphics'), gear=$('#settings'), controls=$('#controls')
const pack=$('#pack'), menu=$('#menu'), villageTime=$('#village-time')
const adapt=qualityControl()
let game, gpu, step, gpuMs, previous, raf, generation=0, retries=0
let canScale=true, lowPower=false
navigator.getBattery?.().then(battery=>{
  const update=()=>{ lowPower=!battery.charging && battery.level<.2 }
  battery.addEventListener('levelchange',update)
  battery.addEventListener('chargingchange',update)
  update()
}).catch(()=>{})
let dx=0,dz=0,camera=cameraZoom(),outsideCamera,stickId,tilt=0
const recenter=$('#recenter')
const params = new URLSearchParams(location.search)
const bench = params.has('bench')
const review=params.has('textures')
const metrics = {frames:[],ready:false}
if (bench) window.brightwick=metrics

const talk = $('#talk'), greeting = $('#greeting')
const names = ['Kevin', 'Helen', 'Filippe', 'Harry']
const shot=shutter(canvas)
const network=await connect()
const graphics=graphicsSettings(canvas,panel,$('#fps'),!network && params.has('dev'),bench)
const view=graphics.view
const news=$('#release-notes')
let newsReady=false
const audio=soundSettings(panel)
const world = village(names,clear,(id,target,angle)=>gpu.portrait(id,target,angle),shot,network,audio)
let sceneTime=0
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let chatStart, target = -1, greeted = 0, orbitTimer
const thoughts=thoughtUI(names,id=>{
  target=id
  talk.querySelector('strong').textContent=names[id]
  interact()
})
function describeTalk() {
  const thinking=Boolean(thoughts.topic(target))
  talk.classList.toggle('thinking',thinking)
  const action = greeting.hidden ? (thinking?'Ask ':'Talk to ') + names[target] : 'Close greeting'
  talk.title = action + ' (E)'
  talk.setAttribute('aria-label',action)
  talk.setAttribute('aria-expanded',String(!greeting.hidden))
}
function dismiss() { thoughts.reset(); greeting.hidden = true; describeTalk() }
function interact() {
  if (target<0) return
  if (!greeting.hidden) {
    greeted |= 1 << target
    dismiss()
    return
  }
  greeting.querySelector('strong').textContent = names[target]
  if(thoughts.topic(target)) thoughts.ask(target,world.actor)
  else greeting.querySelector('em').textContent = familyGreeting(target,world.actor,world.bag)
  if (stickId !== undefined && stick.hasPointerCapture(stickId)) {
    stick.releasePointerCapture(stickId)
    dx=dz=0
  }
  world.cancelView()
  world.interrupt()
  audio.greet(target)
  chatStart = performance.now()
  greeting.hidden = false
  describeTalk()
}
talk.onclick = greeting.onclick = interact

const rides=$('#rides')
let scoop, pickupSpots
rides.onclick=e=>{
  const child=Number(e.target.dataset.child)
  if(game.carry(child)){
    world.interrupt()
    if(!reducedMotion.matches) scoop={child,start:performance.now(),x:pickupSpots[child*4],z:pickupSpots[child*4+1]}
    clear()
  }
}
function updateRides({actors:a,riders,room,player}){
  pickupSpots=a
  for(const button of rides.children){
    const child=Number(button.dataset.child)
    const down=riders[player]===child
    button.hidden=room!==0 || player>=2 || (!down && (riders[player]!==0 || riders.includes(child) ||
      Math.hypot(a[child*4]-a[player*4],a[child*4+1]-a[player*4+1])>=2.5))
    const label=down?'Put '+names[child]+' down':'Pick up '+names[child]
    if(button.textContent!==label) button.textContent=label
  }
}
function updateTalk(a,riders) {
  const player=world.actor
  const current=input[0] || input[1] ? player : target
  const riding=(riders.includes(2)?4:0)|(riders.includes(3)?8:0)
  let ordinary=0
  for(let id=0;id<4;id++) if(!thoughts.topic(id)) ordinary|=1<<id
  let next=nearbySpeaker(a,riding|greeted|ordinary,current,player)
  if(next===player) next=nearbySpeaker(a,riding|greeted,current,player)
  if (next===player && greeted) {
    greeted = 0
    next = nearbySpeaker(a,riding,player,player)
  }
  if (next===player) next=-1
  if(next===target && talk.classList.contains('thinking')===Boolean(thoughts.topic(next))) return
  target = next
  talk.hidden = target<0
  talk.querySelector('strong').textContent = names[target]
  describeTalk()
}

function releaseInput(keepDance=false) {
  world.cancelView(keepDance)
  clearTimeout(orbitTimer)
  orbitTimer = undefined
  keys.clear()
  dx=dz=0
  stickId=undefined
  clearPointers()
  $('#stick i').style.transform=''
}
function clear(keepDance=false) {
  releaseInput(keepDance)
  greeted = 0
  target = -1
  talk.hidden = true
  dismiss()
  adapt.reset()
  previous=undefined
  step=clock()
}
// Chrome can drop the synthesized click immediately after a two-finger turn.
// Handle an in-bounds finger release once. Leave keyboard and mouse activation native.
menu.addEventListener('touchend',e=>{
  if(!e.cancelable || e.touches.length || e.changedTouches.length!==1) return
  const {clientX,clientY}=e.changedTouches[0]
  e.preventDefault()
  if(menu.contains(document.elementFromPoint(clientX,clientY))) menu.click()
},{passive:false})
pack.addEventListener('beforetoggle',e=>{
  if(e.newState!=='open') return
  if(!panel.hidden) settings(false)
  if(!controls.hidden) $('#help').click()
  dismiss()
  releaseInput(true)
})
pack.addEventListener('click',e=>{
  const button=e.target.closest('button')
  if(!button) return
  if(['names','help'].includes(button.id)) world.cancelView()
  if(!['in','out','unpack'].includes(button.id)) pack.hidePopover()
},true)
function magnify(factor) {
  if(world.dance>=0) return world.zoomDance(1/factor)
  world.cancelView()
  camera.magnify(factor)
}
$('#in').onclick=()=>magnify(.8)
$('#out').onclick=()=>magnify(1.25)
$('#names').onclick=()=>$('#names').setAttribute('aria-pressed',String(!(labels.hidden=!labels.hidden)))
$('#help').onclick=()=>$('#help').setAttribute('aria-expanded',String(!(controls.hidden=!controls.hidden)))
function settings(open) {
  panel.hidden=!open
  gear.setAttribute('aria-expanded',String(open))
  if(open) {
    if(!controls.hidden) $('#help').click()
    dismiss()
    releaseInput()
    panel.querySelector(':checked').focus()
  } else menu.focus()
}
gear.onclick=()=>settings(panel.hidden)
const restart=$('#restart')
$('#start-over').onclick=()=>{
  $('#restart-error').hidden=true
  settings(false)
  restart.showModal()
}
$('#keep-village').onclick=()=>restart.close()
restart.onclick=e=>{
  if(e.target!==restart) return
  const b=restart.getBoundingClientRect()
  if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) restart.close()
}
$('#start-fresh').onclick=()=>{
  if(world.restart()) location.reload()
  else {
    $('#restart-error').hidden=false
    $('#keep-village').focus()
  }
}
addEventListener('pointerdown',e=>{
  if(restart.open) return
  if(!panel.hidden && !panel.contains(e.target) && !gear.contains(e.target)) settings(false)
  if(!controls.hidden && !controls.contains(e.target)) $('#help').click()
})
recenter.onclick=()=>{
  clear()
  camera=cameraZoom()
  game?.home()
}
$('#reset').onclick=()=>{ clear(); outsideCamera=undefined; camera=cameraZoom(); if(game) try {world.reset()} catch(error){recover(error)} }
addEventListener('keydown',e=>{
  if(restart.open || news.open) return
  if(world.photo && (e.ctrlKey || e.metaKey) && !e.altKey && ['KeyC','KeyS'].includes(e.code)) {
    world.key(e)
    return
  }
  if(e.ctrlKey||e.metaKey||e.altKey) return
  if(!greeting.hidden && /^Digit[123]$/.test(e.code) && thoughts.choose(Number(e.code.at(-1))-1)){e.preventDefault();return}
  if(pack.matches(':popover-open')){
    if(e.code==='Escape') return
    if(e.code==='KeyM'){if(!e.repeat) pack.hidePopover();return}
    if(e.code==='Tab' || e.code==='Enter' || e.code==='Space') return
    pack.hidePopover()
  }
  if(!controls.hidden && e.code==='Escape') { $('#help').click();return }
  if(panel.hidden && world.key(e)) return
  if(e.code==='KeyM' && !e.repeat){menu.click();return}
  if(panel.hidden && e.code==='Home'){e.preventDefault();recenter.click();return}
  if(panel.hidden && (e.code==='PageUp'||e.code==='PageDown')) {
    e.preventDefault()
    beginOrbit()
    turn(0,e.code==='PageUp'?.095:-.095,1)
    return
  }
  if(e.repeat) return
  if(e.code==='Escape') {
    if(!greeting.hidden) dismiss()
    else settings(panel.hidden)
    return
  }
  if(!panel.hidden) return
  if(e.code==='KeyE') {
    orbitTimer=setTimeout(()=>{ orbitTimer=undefined; keys.add('KeyE') },180)
    return
  }
  keys.add(e.code)
  if(e.code==='KeyL') $('#names').click()
  if(e.code==='KeyR') $('#reset').click()
  if(['Equal','Minus','KeyL'].includes(e.code)) world.cancelView()
  if(e.code==='Equal') camera.magnify(.9)
  if(e.code==='Minus') camera.magnify(1/.9)
})
addEventListener('keyup',e=>{
  world.release(e)
  if(e.code==='KeyE' && orbitTimer!==undefined) {
    clearTimeout(orbitTimer)
    orbitTimer=undefined
    interact()
  }
  keys.delete(e.code)
})
addEventListener('blur',()=>clear(true))
document.addEventListener('visibilitychange',()=>clear(true))
canvas.onwheel=e=>{world.cancelView();camera.wheel(e.deltaY)}
function beginOrbit() {
  world.cancelView()
  if(!greeting.hidden) dismiss()
}
function turn(yaw,pitch,scale) {
  if(!game) return
  if(scale!==1) camera.pinch(scale)
  if(!yaw && !pitch) return
  if(pitch) tilt=Math.max(.12,Math.min(1.42,tilt+pitch))
  game.turn(yaw,pitch?tilt:0)
  camera.turned=true
}
const clearPointers=orbitInput(canvas,beginOrbit,turn)
const stick=$('#stick')
stick.onpointerdown=e=>{
  if(stickId!==undefined) return
  stickId=e.pointerId
  stick.setPointerCapture(stickId)
  stick.onpointermove(e)
}
stick.onpointermove=e=>{
  if(stickId!==e.pointerId) return
  const rect=stick.getBoundingClientRect()
  const radius=rect.width*.29
  const vector=stickVector(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2,radius)
  dx=vector[0]
  dz=vector[1]
  $('#stick i').style.transform=`translate3d(${dx*radius}px,${dz*radius}px,0)`
}
stick.onlostpointercapture=e=>{
  if(e.pointerId!==stickId) return
  dx=dz=0
  stickId=undefined
  $('#stick i').style.transform=''
}
function place({camera:m,actors:a,riders,peer}) {
  for(let i=0;i<4;i++){
    const x=a[i*4],z=a[i*4+1],y=[1.86,1.76,.98,.98][i]
    const w=m[3]*x+m[7]*y+m[11]*z+m[15]
    labels.children[i].hidden=(x===10000 || [1,2,3].includes(world.room) && i!==world.actor && i!==peer) || (i>=2 && riders.includes(i))
    const style=labels.children[i].style
    style.left=(50+view.width/innerWidth*(m[0]*x+m[4]*y+m[8]*z+m[12])/w*50)+'%'
    style.top=(50-view.height/innerHeight*(m[1]*x+m[5]*y+m[9]*z+m[13])/w*50)+'%'
  }
}
const held=(a,b)=>Number(keys.has(a)||keys.has(b))
function loop(now) {
  if(network?.stopped) return
  if(document.hidden){raf=requestAnimationFrame(loop);return}
  try {
    const begin=performance.now()
    const {ticks,alpha}=step(now)
    const ms=now-(previous??now)
    previous=now
    const forced=bench && metrics.quality!=null
    const level=world.photo ? 0 : forced ? metrics.quality : adapt.step(ms,graphics.mode,gpuMs,canScale)
    graphics.setWide(adapt.wide)
    const over=world.photo ? 1.5 : 1
    // Matched benchmarks use native resolution at quality zero.
    const sceneRatio=forced && level===0 && !touch.matches ? Math.min(devicePixelRatio,2)
      : renderRatio(view.width,view.height,devicePixelRatio,touch.matches,level,over)*(forced || world.photo ? 1 : view.scale)
    // Portraits share a 384 px square of the framebuffer. Keep its dimensions
    // consistent while the wheel or mirror is open, even on Low.
    const ratio=world.portraits ? Math.max(sceneRatio,Math.min(2,384/Math.min(view.width,view.height))) : sceneRatio
    canScale=!lowPower && view.autoWidth
    const width=Math.max(1,Math.round(view.width*ratio)),height=Math.max(1,Math.round(view.height*ratio))
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    input[0]=dx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
    input[1]=dz+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
    input[2]=held('ShiftLeft','ShiftRight')||Number(Math.hypot(dx,dz)>.9)
    input[3]=held('KeyE')-held('KeyQ')
    if(input[3]) camera.turned=true
    // Each interior opens at overview scale, keeping the outdoor zoom for the return.
    if(world.room && !outsideCamera) { outsideCamera=camera; camera=cameraZoom() }
    if(!world.room && outsideCamera) { camera=outsideCamera; outsideCamera=undefined }
    input[4]=view.width/view.height
    // Keep the full drawing room in the walking overview. The default 120%
    // crop starts tracking the visitor at the door and cuts off the sofa.
    input[10]=world.room===11 && view.autoWidth ? input[4] : view.fit
    const zoomScale=world.room===11 && view.zoom===1.2 ? 1 : view.zoom
    const zoom=Math.max(.28,camera.frame(ms,reducedMotion.matches)/zoomScale)
    input[5]=touch.matches && world.room===4 ? Math.max(.42,zoom*(width < height ? .68 : .74)) : zoom
    input[8]=Number(world.room===4 && touch.matches && width > height)
    world.layout(input,touch.matches)
    input[6]=level
    input[7]=world.lineup?5:0
    if(bench && metrics.control) metrics.control(input,now)
    if(input[0] || input[1] || input[3]) {
      greeted=0
      if(!greeting.hidden) dismiss()
    }
    // A ripe crop may replace Wasm geometry. Finish edits before taking its views.
    world.tick(now,ms)
    let data
    if (!greeting.hidden) {
      const t = reducedMotion.matches ? 1 : Math.max(0,Math.min(1,(now-chatStart)/460))
      const wave = Math.max(0,Math.min(1,(now-chatStart-180)/980))
      input[2] = reducedMotion.matches || wave===1 ? 0 : Math.sin(wave*Math.PI)*(.7+.3*Math.sin(wave*Math.PI*5))
      input[7] = -target || -4
      // A paused conversation uses the interpolation slot for the camera ease.
      data = game.frame(input,0,t*t*(3-2*t))
    } else {
      world.stage(input)
      const paused=world.active || world.dance>=0
      data = game.frame(input,paused?0:ticks,paused?1:alpha)
      if(!world.active && world.dance<0) {
        const m=data.camera
        tilt=Math.atan2(Math.hypot(m[1],m[9]),m[5])
      }
      data.viewport=view
      world.update(data,now)
    }
    const hidden=!(camera.turned || camera.changed) || world.active || !greeting.hidden || world.dance>=0
    if(recenter.hidden!==hidden) recenter.hidden=hidden
    const simulated=performance.now()
    if(!data.photo)sceneTime=now*.001
    data.lightSeconds=world.light
    data.daySeconds=bench && Number.isFinite(metrics.sampleDay)?metrics.sampleDay:world.daySeconds
    if(pack.matches(':popover-open')) {
      updateRides(data)
      const shown=menuTime(data.daySeconds)
      if(villageTime.textContent!==shown) {
        villageTime.textContent=shown
        villageTime.setAttribute('aria-label','Village time, '+shown)
        const hour=(9+data.daySeconds*.08)%24
        villageTime.classList.toggle('night',hour>=18 || hour<6)
      }
    }
    if(scoop){
      const t=Math.min(1,(now-scoop.start)/460)
      const bag=data.parts?.find(part=>part.child===scoop.child)
      if(t>=1 || data.riders[world.actor]!==scoop.child) scoop=undefined
      else if(bag){
        const m=bag.matrix, remaining=(1-t)**2*(1+2*t)
        m[12]+=(scoop.x-m[12]+.35*m[8])*remaining
        m[14]+=(scoop.z-m[14]+.35*m[10])*remaining
        m[13]+=-.42*remaining+.18*Math.sin(t*Math.PI)
      }
    }
    network?.draw(data)
    data.reducedMotion=reducedMotion.matches
    configureFeel({off:!graphics.view.shake,reduced:data.reducedMotion})
    // Impact shake moves only the camera the renderer sees this frame. Labels
    // and picking keep the steady matrix.
    const steadyCamera=data.camera
    const shake=world.photo ? undefined : shakeFrame(ms)
    if(shake && (shake[0] || shake[1]))
      data.camera=shiftCamera(new Float32Array(steadyCamera),shake,view.width,view.height)
    const stats=gpu.draw(data,sceneTime,level,canScale && adapt.probeGPU,forced || world.photo ? undefined : view)
    if(data.camera!==steadyCamera) data.camera=steadyCamera
    if(!newsReady){
      showNews(network?.actor,review)
      newsReady=true
    }
    shot.finish(data.photo)
    gpuMs=stats.gpuMs
    graphics.sample(ms,level)
    const outside=!world.active && !world.room && world.dance<0 && greeting.hidden
    const thinking=outside && data.thoughts.some(Boolean)
    if(!labels.hidden || thinking) place(data)
    thoughts.update(data,thinking,labels)
    if(outside) updateTalk(data.actors,data.riders)
    if(bench){
      metrics.daySeconds=data.daySeconds
      metrics.actors=data.actors
      metrics.camera=data.camera
      metrics.room=world.room
      metrics.player=world.actor
      metrics.dance=world.dance
      metrics.texturedProps=data.parts?.filter(part=>part.mesh.image).length??0
      metrics.props=data.parts?.length??0
      metrics.fences=data.scene[11]
      metrics.ready=true
      if(metrics.record) metrics.frames.push([ms,simulated-begin,performance.now()-simulated,stats.gpuMs,stats.calls,stats.triangles,width,height,level])
    }
    raf=requestAnimationFrame(loop)
  } catch(error){recover(error)}
}
function stop() {
  generation++
  cancelAnimationFrame(raf)
  world.close()
  game=undefined
  if(!gl?.isContextLost()) gpu?.dispose()
  gpu=undefined
  metrics.ready=false
  clear()
}
function recover(error){
  console.error(error)
  stop()
  message.hidden=false
  message.textContent=error.message
  if(gl && !gl.isContextLost() && retries++<2) boot()
}
async function boot(){
  const id=++generation
  try{
    if(!gl) throw Error('Brightwick needs WebGL2. Enable graphics acceleration and reload.')
    const [response,pack,garments,sheet]=await Promise.all([
      fetch('brightwick.wasm'),
      fetch('openvfx.bin',{signal:AbortSignal.timeout?.(5000)})
        .then(async r=>r.ok?new Uint8Array(await r.arrayBuffer()):null)
        .catch(()=>null),
      fetch('wardrobe.bin').then(async r=>{
        if(!r.ok) throw Error('Wardrobe download failed. Reload Brightwick.')
        return new Uint8Array(await r.arrayBuffer())
      }),
      wardrobeSheet()
    ])
    if(!response.ok) throw Error(response.status===503 ? 'Build failed. Check the Brightwick service log and reload.' : 'Build brightwick.wasm and reload.')
    const next=await owner(await response.arrayBuffer(),pack,garments)
    if(id!==generation)return
    game=next
    world.attach(game)
    input[6]=0
    clear()
    gpu=renderer(gl,game.frame(input,0,1),bench,sheet)
    world.resume()
    message.hidden=true
    const ready=performance.now()
    raf=requestAnimationFrame(now=>loop(Math.max(now,ready)))
  }catch(error){if(id===generation)recover(error)}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()})
canvas.addEventListener('webglcontextrestored',boot)
boot()
