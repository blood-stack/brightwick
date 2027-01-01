// Keep the original Wasm quality IDs and benchmark overrides.
const presets = [
  {name:'Epic',   level:0, budget:8294400, scale:1,   shadow:2048, flakes:1250, smoke:18},
  {name:'High',   level:1, budget:4147200, scale:1,   shadow:2048, flakes:470,  smoke:9},
  {name:'Medium', level:3, budget:2350000, scale:.86, shadow:1024, flakes:470,  smoke:9},
  {name:'Low',    level:5, budget:1800000, scale:.62, shadow:1024, flakes:470,  smoke:9}
]

export function preset(level) {
  return presets.findLast(p=>p.level<=level)
}

export function renderRatio(width,height,dpr,touch,level,over=1) {
  const {budget,scale}=preset(level)
  const pixels=touch ? Math.min(budget,1400000) : budget
  const native=level===0 ? Math.max(dpr,1.25) : Math.min(dpr,1.75)
  return Math.min(native*over,2,Math.sqrt(pixels/(width*height)))*scale
}

// Judge delivered frames, independent of the fixed simulation clock.
export function qualityControl() {
  let index=1, wide=false, mode='auto', wait=1000, probing=false
  let warmup, elapsed, good, gpu
  const samples=[]
  function reset() {
    warmup=1000
    samples.length=elapsed=good=gpu=0
  }
  reset()
  return {
    reset,
    get wide() { return mode==='auto' && wide },
    get probeGPU() { return mode==='auto' && index===0 && warmup<=0 && !wide },
    step(ms,selected='auto',gpuMs=null,canScale=true) {
      if(selected!==mode) {
        mode=selected
        reset()
      }
      if(mode!=='auto') return presets.find(p=>p.name===mode).level
      const current=presets[index].level
      if(!(ms>0)) return current
      ms=Math.min(ms,100)
      if(warmup>0) { warmup-=ms; return current }
      samples.push(ms)
      elapsed+=ms
      gpu=Math.max(gpu,gpuMs ?? 0)
      if(elapsed<1000) return current

      // A low percentile ignores isolated short timestamps on fast displays.
      samples.sort((a,b)=>a-b)
      const refresh=Math.min(1000/60,samples[Math.floor(samples.length*.1)])
      let missed=0
      for(const dt of samples) if(dt>refresh*1.35) missed+=Math.max(1,Math.round(dt/refresh)-1)
      const fps=samples.length*1000/elapsed
      const loss=missed/(missed+samples.length)
      if(fps<55 || loss>.10) {
        if(probing) wait=Math.min(60000,wait*2)
        probing=false
        good=0
        if(index<presets.length-1) {
          const halfRate=fps<.55*(1000/refresh)
          if(wide) wide=false
          else index=Math.min(presets.length-1,index+(halfRate ? 2 : 1))
          reset()
        }
      } else if(fps>=58 && loss<=.06 && (index>0 || (canScale && !wide && gpu<14))) {
        good+=elapsed
        if(good>=(index<=1 ? Math.max(wait,5000) : wait)) {
          probing=true
          if(index>0) index--
          else wide=true
          reset()
        }
      } else good=0
      samples.length=elapsed=gpu=0
      return presets[index].level
    }
  }
}

export function viewSize(width,height,percent,square) {
  const w=Math.max(1,Math.round(width*percent/100))
  const side=Math.min(w,height)
  return square ? [side,side] : [w,height]
}

export function graphicsSettings(canvas, panel, label, dev=false, bench=false) {
  const find=id=>panel.querySelector('#'+id)
  const width=find('view-width'), square=find('square')
  const scale=find('render-scale'), zoom=find('view-zoom')
  const shadow=find('shadow-size'), particles=find('particles')
  find('dev-graphics').hidden=!dev
  const view={scale:1,zoom:1,shadow:0,particles:1,autoWidth:!bench,shake:true}
  if(bench){
    width.value=100
    square.checked=false
  } else try {
    const saved=Number(localStorage.getItem('brightwick.width'))
    const shape=localStorage.getItem('brightwick.square')
    if(saved>=40 && saved<=100 && saved%5===0 && (saved!==75 || shape!==null)){
      width.value=saved
      square.checked=shape==='1'
      view.autoWidth=false
    }
  } catch {}
  const ranges=panel.querySelectorAll('.tuning:not(#sound) input[type=range]')
  function resize(){
    const [w,h]=viewSize(innerWidth,innerHeight,+width.value,square.checked)
    view.width=w
    view.height=h
    // Keep the scene at the untrimmed viewport's scale so narrowing the width
    // crops what is visible instead of squeezing the room.
    view.fit=square.checked ? w/h : innerWidth/innerHeight
    canvas.style.width=w+'px'
    canvas.style.height=h+'px'
  }
  function tune(){
    for(const slider of ranges) slider.previousElementSibling.textContent=slider.value+'%'
    if(!bench){
      view.scale=scale.value/100
      view.zoom=zoom.value/100
      view.shadow=+shadow.value
      view.particles=particles.value/100
    }
    resize()
  }
  window.addEventListener('resize',resize)
  panel.querySelector('.tuning').oninput=event=>{
    if(event.target===width || event.target===square){
      view.autoWidth=false
      if(event.target===width) square.checked=false
    }
    tune()
  }
  find('reset-view').onclick=()=>{
    for(const slider of ranges) slider.value=slider.defaultValue
    view.autoWidth=true
    square.checked=true
    shadow.value='0'
    tune()
    try {
      localStorage.removeItem('brightwick.width')
      localStorage.removeItem('brightwick.square')
    } catch {}
  }
  tune()
  const radios=panel.querySelectorAll('[name=quality]')
  const toggle=panel.querySelector('#show-fps')
  const shake=panel.querySelector('#shake')
  const active=panel.querySelector('#active')
  let mode='auto', elapsed=0, frames=0, lastLevel
  try {
    const saved=localStorage.getItem('brightwick.quality')
    for(const radio of radios) if(saved===radio.value) {
      radio.checked=true
      mode=saved
    }
    toggle.checked=localStorage.getItem('brightwick.fps')==='1'
    shake.checked=localStorage.getItem('brightwick.shake')!=='0'
  } catch {}
  if(bench) shake.checked=false
  view.shake=shake.checked && !bench
  if(dev) toggle.checked=true
  label.hidden=!toggle.checked
  active.hidden=mode!=='auto'
  panel.onchange=event=>{
    if(event.target===toggle) {
      label.hidden=!toggle.checked
      elapsed=frames=0
      label.textContent=''
      if(!dev) try { localStorage.setItem('brightwick.fps',toggle.checked ? '1' : '0') } catch {}
    } else if(event.target===shake) {
      view.shake=shake.checked
      try { localStorage.setItem('brightwick.shake',shake.checked ? '1' : '0') } catch {}
    } else if(event.target===width || event.target===square) {
      try {
        localStorage.setItem('brightwick.width',width.value)
        localStorage.setItem('brightwick.square',square.checked ? '1' : '0')
      } catch {}
    } else if(event.target.name==='quality') {
      mode=event.target.value
      active.hidden=mode!=='auto'
      try { localStorage.setItem('brightwick.quality',mode) } catch {}
    }
  }
  return {
    view,
    setWide(wide){
      if(view.autoWidth && square.checked===wide){
        square.checked=!wide
        resize()
      }
    },
    get mode() { return mode },
    sample(ms,level) {
      if(level!==lastLevel) {
        lastLevel=level
        active.textContent=preset(level).name+' · 60 FPS target'
      }
      if(!ms) elapsed=frames=0
      if(label.hidden || ms<=0) return
      elapsed+=ms
      frames++
      if(elapsed<250) return
      label.textContent=Math.round(frames*1000/elapsed)+' FPS  '+canvas.width+' × '+canvas.height
      elapsed=frames=0
    }
  }
}
