import {owner,clock,qualityControl} from './runtime.js'
import {renderer} from './renderer.js'

const $ = selector => document.querySelector(selector)
const canvas = $('canvas'), message = $('output'), labels = $('#labels')
const gl = canvas.getContext('webgl2',{alpha:false,antialias:true})
const keys = new Set()
const input = [0,0,0,0,1,1,0]
let game, gpu, step, adapt, previous, raf, generation=0, retries=0
let dx=0,dz=0,drag=0,zoom=1.27,stickId,orbitId,lastX
const params = new URLSearchParams(location.search)
const bench = params.has('bench')
const metrics = {frames:[],ready:false}
if (bench) window.brightwick=metrics

function clear() {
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
  keys.add(e.code)
  if(e.repeat) return
  if(e.code==='KeyL') $('#names').click()
  if(e.code==='KeyR') $('#reset').click()
  if(e.code==='Equal') magnify(.9)
  if(e.code==='Minus') magnify(1/.9)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',clear)
document.addEventListener('visibilitychange',clear)
canvas.onwheel=e=>magnify(Math.exp(e.deltaY*.001))
canvas.onpointerdown=e=>{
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
  stickId=e.pointerId
  stick.setPointerCapture(stickId)
  stick.onpointermove(e)
}
stick.onpointermove=e=>{
  if(stickId!==e.pointerId) return
  const rect=stick.getBoundingClientRect()
  dx=(e.clientX-rect.left-rect.width/2)/38
  dz=(e.clientY-rect.top-rect.height/2)/38
  const d=Math.max(1,Math.hypot(dx,dz))
  dx/=d; dz/=d
  $('#stick i').style.transform=`translate(${dx*38}px,${dz*38}px)`
}
stick.onlostpointercapture=()=>{ dx=dz=0; stickId=undefined; $('#stick i').style.transform='' }
canvas.onlostpointercapture=()=>{ orbitId=undefined }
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
    const ratio=devicePixelRatio*(level>=5?.8:1)
    const width=Math.round(innerWidth*ratio),height=Math.round(innerHeight*ratio)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    input[0]=dx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
    input[1]=dz+held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
    input[2]=held('ShiftLeft','ShiftRight')||Number(Math.hypot(dx,dz)>.9)
    const turn=Math.max(-1,Math.min(1,drag))
    input[3]=held('KeyE')-held('KeyQ')+turn
    if(ticks) drag-=turn
    input[4]=width/height
    input[5]=zoom
    input[6]=level
    if(bench && metrics.control) metrics.control(input,now)
    const data=game.frame(input,ticks,alpha)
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
    if(!response.ok) throw Error('Build brightwick.wasm and reload.')
    const next=await owner(await response.arrayBuffer())
    if(id!==generation)return
    game=next
    clear()
    adapt=qualityControl()
    gpu=renderer(gl,game.frame(input,0,1))
    message.hidden=true
    raf=requestAnimationFrame(loop)
  }catch(error){if(id===generation)recover(error)}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stop()})
canvas.addEventListener('webglcontextrestored',boot)
boot()
