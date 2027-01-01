import {effects} from './audio/effects.js'
export {effects}

// Keep these in simulation room order. URLs must work under /brightwick/ too.
export const tracks=['outside','greenhouse','house','boutique','forest','tent','backyard',
  'bedroom','lake','mine','dining','drawing','landing','reading','observatory','town','beach','bathroom']
const surfaces=['snow','grass','wood_floor','wood_floor','grass','carpet','stone_tile',
  'carpet','gravel','stone_tile','wood_floor','carpet','wood_floor','carpet','wood_floor',
  'stone_tile','gravel','stone_tile']

async function decode(name,ctx,signal){
  const response=await fetch(new URL('./audio/'+name,import.meta.url),{signal})
  if(!response.ok)throw Error(name+' '+response.status)
  return ctx.decodeAudioData(await response.arrayBuffer())
}

export function mixer(create=()=>new AudioContext(),load=decode){
  let ctx,bank,loading,active,request,hidden=false,song,room
  let walker,px,pz,distance=0,alternate=false
  const levels={music:.5,effects:.65}, buses={}
  function gain(output,value){
    const node=ctx.createGain()
    node.gain.value=value
    node.connect(output)
    return node
  }
  function fade(node,value){
    const p=node.gain,t=ctx.currentTime
    p.cancelScheduledValues(t)
    p.setValueAtTime(p.value,t)
    p.linearRampToValueAtTime(value,t+.65)
  }
  function refresh(){
    if(!ctx||hidden)return
    if(levels.effects && !bank && !loading){
      loading=true
      load('effects.wav',ctx).then(buffer=>{bank=buffer})
        .catch(()=>{}).finally(()=>{loading=false})
    }
    if(!song||(levels.music && request?.song===song))return
    request?.controller.abort()
    request=null
    if(!levels.music||active?.song===song)return
    const ticket=request={song,controller:new AbortController()}
    load(song+'.mp3',ctx,ticket.controller.signal).then(buffer=>{
      if(ticket!==request)return
      const voice=ctx.createBufferSource()
      const node=gain(buses.music,0)
      voice.buffer=buffer
      voice.loop=true
      voice.connect(node)
      voice.start()
      fade(node,1)
      if(active){
        fade(active.node,0)
        active.voice.stop(ctx.currentTime+.7)
      }
      active={song,node,voice}
    }).catch(()=>{}).finally(()=>{if(request===ticket)request=null})
  }
  function unlock(){
    if(hidden)return
    try{
      if(!ctx){
        ctx=create()
        for(const key in levels)buses[key]=gain(ctx.destination,levels[key])
      }
      if(ctx.state!=='running')ctx.resume()?.catch(()=>{})
      refresh()
    }catch{ /* Audio is optional on devices without Web Audio. */ }
  }
  function cue(name,level=1,rate=1){
    if(!bank||hidden||!levels.effects||!effects[name]||ctx.state!=='running')return
    const voice=ctx.createBufferSource()
    voice.buffer=bank
    voice.playbackRate.value=rate
    voice.connect(gain(buses.effects,level))
    voice.start(0,...effects[name])
  }
  return {
    unlock,cue,
    greet(id){cue('pop_in',.7,[.9,1,1.12,1.25][id])},
    volume(key,value){
      levels[key]=value
      if(buses[key])buses[key].gain.value=value
      refresh()
    },
    hidden(value){
      hidden=value
      if(!ctx)return
      if(value)ctx.suspend()?.catch(()=>{})
      else unlock()
    },
    scene(next,dance=false){
      const track=dance?'dance':tracks[next]
      if(next!==room){
        if(room!=null)cue('lock_latch',.38)
        room=next
        walker=undefined
      }
      if(track===song)return
      song=track
      refresh()
    },
    walk(id,x,z){
      const delta=Math.hypot(x-px,z-pz)
      distance=id===walker && delta<1.5 ? distance+delta : 0
      walker=id
      px=x
      pz=z
      if(distance<.77)return
      distance%=.77
      alternate=!alternate
      cue(surfaces[room],.21,(id<2?1:1.17)*(alternate?.96:1.04))
    }
  }
}

export function soundSettings(panel){
  const audio=mixer()
  for(const key of ['music','effects']){
    const input=panel.querySelector('#'+key)
    const store='brightwick.audio.'+key
    try{
      const saved=localStorage.getItem(store)
      if(saved!==null && /^\d{1,3}$/.test(saved) && +saved<=100)input.value=saved
    }catch{}
    function update(){
      input.previousElementSibling.textContent=input.value+'%'
      audio.volume(key,Number(input.value)/100)
    }
    update()
    input.oninput=()=>{
      update()
      try{localStorage.setItem(store,input.value)}catch{}
    }
    if(key==='effects')input.onchange=()=>audio.cue('glass_tap',.6)
  }
  audio.hidden(document.hidden)
  for(const type of ['pointerdown','pointerup','keydown'])addEventListener(type,audio.unlock,true)
  document.addEventListener('visibilitychange',()=>audio.hidden(document.hidden))
  document.addEventListener('click',event=>{
    if(event.target.closest('button') && !event.target.closest('#activity'))audio.cue('ui_click',.34)
  },true)
  return audio
}
