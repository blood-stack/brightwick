import {owner,clock,qualityControl,stickVector,renderRatio,nearbySpeaker} from './runtime.js'
import {renderer} from './renderer.js'

const $ = selector => document.querySelector(selector)
const canvas = $('canvas'), message = $('output'), labels = $('#labels')
const gl = canvas.getContext('webgl2',{alpha:false,antialias:true})
const touch = matchMedia('(any-pointer: coarse)')
const keys = new Set()
const input = [0,0,0,0,1,1,0]
let game, gpu, step, adapt, previous, raf, generation=0, retries=0
let dx=0,dz=0,drag=0,zoom=1.27,stickId,orbitId,lastX
const params = new URLSearchParams(location.search)
const bench = params.has('bench')
const metrics = {frames:[],ready:false}
if (bench) window.brightwick=metrics

const talk = $('#talk'), greeting = $('#greeting')
const names = ['', 'Helen', 'Filippe', 'Harry']
let target = 0, greeted = 0, orbitTimer
function describeTalk() {
  const action = greeting.hidden ? 'Talk to ' + names[target] : 'Close greeting'
  talk.title = action + ' (E)'
  talk.setAttribute('aria-label',action)
  talk.setAttribute('aria-expanded',String(!greeting.hidden))
}
function dismiss() { greeting.hidden = true; describeTalk() }
function interact() {
  if (!target) return
  if (!greeting.hidden) {
    greeted |= 1 << target
    dismiss()
    return
  }
  greeting.querySelector('strong').textContent = names[target]
  greeting.querySelector('em').textContent = "Hi, I'm " + names[target] + "!"
  if (stickId !== undefined && stick.hasPointerCapture(stickId)) {
    stick.releasePointerCapture(stickId)
    dx=dz=0
  }
  greeting.hidden = false
  describeTalk()
}
talk.onclick = greeting.onclick = interact

function updateTalk({actors:a,camera:m}) {
  if (greeting.hidden) {
    let next = nearbySpeaker(a,greeted)
    if (!next && greeted) {
      greeted = 0
      next = nearbySpeaker(a,0)
    }
    if (next === target) return
    target = next
    talk.hidden = !target
    talk.querySelector('strong').textContent = names[target]
    describeTalk()
    return
  }
  const x = a[target*4], z = a[target*4+1]
  const w = m[3]*x+m[11]*z+m[15]
  const left = (1+(m[0]*x+m[8]*z+m[12])/w)*50
  const top = (1-(m[1]*x+m[9]*z+m[13])/w)*50
  const feet = (1-(m[1]*a[0]+m[9]*a[1]+m[13])/(m[3]*a[0]+m[11]*a[1]+m[15]))*50
  greeting.style.setProperty('--x', left+'%')
  // Lift the orthographic view just enough to clear the dialogue and controls.
  const reserve = touch.matches ? (innerWidth < innerHeight ? 332 : 118) : 228
  const bottom = Math.max(top,feet)
  const y = Math.min(bottom, Math.max(40, 100 - reserve*100/innerHeight))
  m[13] += (bottom-y)*.02
  greeting.style.setProperty('--y', y+'%')
}

function clear() {
  clearTimeout(orbitTimer)
  orbitTimer = undefined
  greeted = target = 0
  talk.hidden = true
  dismiss()
  keys.clear()
  dx=dz=drag=0
  stickId=orbitId=undefined
  $('#stick i').style.transform=''
  previous=undefined
  step=clock()
}
function magnify(f) { zoom=Math.max(.28,Math.min(2.6,zoom*f)) }
$('#in').onclick=()=>magnify(.8)
$('#out').onclick=()=>magnify(1.25)
$('#names').onclick=()=>$('#names').setAttribute('aria-pressed',String(!(labels.hidden=!labels.hidden)))
$('#help').onclick=()=>$('#help').setAttribute('aria-expanded',String(!($('section').hidden=!$('section').hidden)))
$('#reset').onclick=()=>{ clear(); zoom=1.27; if(game) try {game.reset()} catch(error){recover(error)} }
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey) return
  if(e.repeat) return
  if(e.code==='KeyE') {
    orbitTimer=setTimeout(()=>{ orbitTimer=undefined; keys.add('KeyE') },180)
    return
  }
  if(e.code==='Escape') dismiss()
  keys.add(e.code)
  if(e.code==='KeyL') $('#names').click()
  if(e.code==='KeyR') $('#reset').click()
  if(e.code==='Equal') magnify(.9)
  if(e.code==='Minus') magnify(1/.9)
})
addEventListener('keyup',e=>{
  if(e.code==='KeyE' && orbitTimer!==undefined) {
    clearTimeout(orbitTimer)
    orbitTimer=undefined
    interact()
  }
  keys.delete(e.code)
})
addEventListener('blur',clear)
document.addEventListener('visibilitychange',clear)
canvas.onwheel=e=>magnify(Math.exp(e.deltaY*.001))
canvas.onpointerdown=e=>{
  if(orbitId!==undefined) return
  orbitId=e.pointerId
  canvas.setPointerCapture(orbitId)
  lastX=e.clientX
}
canvas.onpointermove=e=>{
  if(orbitId!==e.pointerId) return
  drag+=(lastX-e.clientX)*.04
  lastX=e.clientX
}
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
canvas.onlostpointercapture=e=>{ if(e.pointerId===orbitId) orbitId=undefined }
function place({camera:m,actors:a}) {
  for(let i=0;i<4;i++){
    const x=a[i*4],z=a[i*4+1],y=[1.86,1.76,.98,.98][i]
    const w=m[3]*x+m[7]*y+m[11]*z+m[15]
    const style=labels.children[i].style
    style.left=(1+(m[0]*x+m[4]*y+m[8]*z+m[12])/w)*50+'%'
    style.top=(1-(m[1]*x+m[5]*y+m[9]*z+m[13])/w)*50+'%'
  }
}
const held=(a,b)=>Number(keys.has(a)||keys.has(b))
function loop(now) {
  if(document.hidden){raf=requestAnimationFrame(loop);return}
  try {
    const begin=performance.now()
    const {ticks,alpha}=step(now)
    const ms=now-(previous??now)
    previous=now
    const level=bench && metrics.quality!=null ? metrics.quality : adapt(ms)
    const ratio=renderRatio(innerWidth,innerHeight,devicePixelRatio,touch.matches,level)
    const width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    input[0]=dx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
    input[1]=dz+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
    input[2]=held('ShiftLeft','ShiftRight')||Number(Math.hypot(dx,dz)>.9)
    const turn=Math.max(-1,Math.min(1,drag))
    input[3]=held('KeyE')-held('KeyQ')+turn
    if(ticks) drag-=turn
    input[4]=width/height
    input[5]=touch.matches ? Math.max(.42,zoom*(width < height ? .68 : .74)) : zoom
    input[8]=Number(touch.matches && width > height)
    input[6]=level
    input[7]=0
    if(bench && metrics.control) metrics.control(input,now)
    if(input[0] || input[1] || input[3]) {
      greeted=0
      if(!greeting.hidden) dismiss()
    }
    const data=greeting.hidden ? game.frame(input,ticks,alpha) : game.frame(input,0,1)
    updateTalk(data)
    const simulated=performance.now()
    const stats=gpu.draw(data,now*.001,level)
    if(!labels.hidden) place(data)
    if(bench){
      metrics.actors=data.actors
      metrics.ready=true
      if(metrics.record) metrics.frames.push([ms,simulated-begin,performance.now()-simulated,stats.gpuMs,stats.calls,stats.triangles,width,height,level])
    }
    raf=requestAnimationFrame(loop)
  } catch(error){recover(error)}
}
function stop() {
  generation++
  cancelAnimationFrame(raf)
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
    const response=await fetch('brightwick.wasm')
    if(!response.ok) throw Error(response.status===503 ? 'Build failed. Check the Brightwick service log and reload.' : 'Build brightwick.wasm and reload.')
    const next=await owner(await response.arrayBuffer())
    if(id!==generation)return
    game=next
    clear()
    adapt=qualityControl()
    gpu=renderer(gl,game.frame(input,0,1),bench)
    message.hidden=true
    raf=requestAnimationFrame(loop)
  }catch(error){if(id===generation)recover(error)}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()})
canvas.addEventListener('webglcontextrestored',boot)
boot()
