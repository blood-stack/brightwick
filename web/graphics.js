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
  let index=1, over=1, mode='auto', wait=1000, probing=false
  let warmup, elapsed, good, gpu
  const samples=[]
  function reset() {
    warmup=1000
    samples.length=elapsed=good=gpu=0
  }
  reset()
  return {
    reset,
    get overscale() { return mode==='auto' ? over : 1 },
    get probeGPU() { return mode==='auto' && index===0 && warmup<=0 && over<1.5 },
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
          if(over>1) over=Math.round(over*10-1)/10
          else index=Math.min(presets.length-1,index+(halfRate ? 2 : 1))
          reset()
        }
      } else if(loss<=.06 && (index>0 || (canScale && over<1.5 && gpu<14))) {
        good+=elapsed
        if(good>=wait) {
          probing=true
          if(index>0) index--
          else over=Math.round(over*10+1)/10
          reset()
        }
      } else good=0
      samples.length=elapsed=gpu=0
      return presets[index].level
    }
  }
}

export function graphicsSettings(canvas, panel, label) {
  const radios=panel.querySelectorAll('[name=quality]')
  const toggle=panel.querySelector('#show-fps')
  const active=panel.querySelector('#active')
  let mode='auto', elapsed=0, frames=0, lastLevel
  try {
    const saved=localStorage.getItem('brightwick.quality')
    for(const radio of radios) if(saved===radio.value) {
      radio.checked=true
      mode=saved
    }
    toggle.checked=localStorage.getItem('brightwick.fps')==='1'
  } catch {}
  label.hidden=!toggle.checked
  active.hidden=mode!=='auto'
  panel.onchange=event=>{
    if(event.target===toggle) {
      label.hidden=!toggle.checked
      elapsed=frames=0
      label.textContent=''
      try { localStorage.setItem('brightwick.fps',toggle.checked ? '1' : '0') } catch {}
    } else {
      mode=event.target.value
      active.hidden=mode!=='auto'
      try { localStorage.setItem('brightwick.quality',mode) } catch {}
    }
  }
  return {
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
