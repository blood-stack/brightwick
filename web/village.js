import {area,daytime,features,onTrail,parent,playtime,route} from './adventures.js'
import {activities} from './adventure-activities.js'
export {daytime} from './adventures.js'
import {nearestBag} from './camp-sleep.js'
import * as camping from './camping.js'
import * as campJournal from './camp-journal.js'
import {campX,expedition,nearbyCamp} from './camp-trail.js'
import {advanceDay} from './daylight.js'
import {placement,bindPlacement} from './placement.js'
import {progress,saveKey,activityAt} from './village-state.js'
import * as story from './snow-ball.js'
import * as party from './party.js'
import * as playground from './playground.js'
import {guide} from './guide.js'
import * as greenhouse from './greenhouse.js'
import {framing} from './framing.js'
import * as photo from './photo.js'
import * as emotes from './emotes.js'
import {respond} from './emote-friends.js'
import * as feast from './feast.js'
import * as library from './library.js'
import * as cooking from './cooking.js'
import * as fishing from './fishing.js'
import * as decorating from './decorating.js'
import * as debug from './debug.js'
import * as inventory from './inventory.js'
import * as market from './market.js'
import * as paving from './paving.js'
import * as achievements from './achievements.js'
import * as boutique from './boutique.js'
import * as characters from './characters.js'

export const modules = {...features,camping,campJournal,market,playground,story,greenhouse,cooking,fishing,decorating,paving,characters,boutique,achievements}
const activityPanels = {story:party,photo,emotes,library,feast,inventory}
const titles = {
  town:'Town',beach:'Beach',bath:'Family bath',debug:'Developer tools',feast:'Family feast',
  inventory:'Inventory',library:'Family library',swim:'Harry’s first swim',bedtime:'Family bedtime',lake:'Star Lake',mine:'Lantern Mine',
  camping:'Family campout',market:'Snow Market',playground:'Winter play',story:'The Snow Ball',photo:'Camera',emotes:'Dance',achievements:'Village stars',boutique:'Snowdrop Tailors',greenhouse:'Winter blooms',cooking:'Hearth kitchen',fishing:'Lily pond',
  decorating:'Furnish',paving:'Lay a path',characters:'Choose a family member'
}
const verbs = {
  party:'Start Snow Ball',boutique:'Try on outfits',
  'enter-greenhouse':'Enter greenhouse','enter-house':'Entrance hall',
  feast:'Share a feast',library:'Read together',greenhouse:'Tend flowers', cooking:'Cook a meal', fishing:'Go fishing',exit:'Go outside'
}

export function village(names, pause, portrait, shutter, network) {
  const $ = selector=>document.querySelector(selector)
  const dialog=$('#activity'), root=$('#activity-body'), act=$('#action'), edit=$('#edit')
  const switcher=$('#switch'), leave=$('#leave'), preview=$('#preview')
  const stars=$('#stars'), toast=$('#star-toast')
  let networkStarted=false,variant=0,idle,destination
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let storage=network
  if(!network) try { storage=window.localStorage } catch { /* Play in memory. */ }
  const dev=!network && new URLSearchParams(window.location?.search).has('dev')
  const tools={paused:false}
  const data=progress(storage,network?modules:{...modules,debug})
  const directions=guide(data,pause)
  let game, session, room=0, action, scene, camera, prop, x=0, z=3, lastGrowthSave=0
  let swimming=false, fitting, dock, sx=1, sy=1, portraits=false
  let landmark, rewardTimer, dancing, heldDance, heldScene, ready=false, moving=false, lastWalkSave=0
  const cancel=$('#cancel'), heading=$('#activity-title')
  const status=$('#save-status'), unsaved=$('#unsaved')
  if(network){
    // Local stale-tab detection cannot arbitrate edits from other devices.
    data.save=()=>network.checkpoint(data,modules)
    data.restart=()=>false
    switcher.disabled=true
    $('#start-over').disabled=true
    status.textContent='Shared village'
  }
  if(data.newer()) {
    $('#start-over').disabled=true
    status.textContent='Newer save protected'
    unsaved.textContent='A newer version saved this village. Playing without saving.'
    unsaved.hidden=false
  }
  const adventures=activities({network,data,names,save,moveTo,open,close,position:()=>game.position()})
  const trip=expedition({data,save,moveTo,open,close,root,photo(view,stage){
    close()
    open('photo')
    heldScene={view,stage}
  }})
  const bags=$('#sleeping-bags')
  for(const name of names){
    const button=document.createElement('button')
    button.title='Sleep together in '+name+'’s sleeping bag'
    button.setAttribute('aria-label',name+'’s sleeping bag · Sleep together')
    button.textContent='☾'
    button.onclick=()=>{if(room===5) open('camping','sleep')}
    bags.append(button)
  }
  function persist() {
    if(!ready || data.newer()) return
    if(onTrail(room)){
      if(!network)data.trail=game.position()
    }else{
      data.place=game.position()
      data.trail=null
    }
    const saved=data.save()
    if(unsaved.hidden!==saved || !status.textContent || !saved) {
      unsaved.hidden=saved
      status.textContent=saved?(network?'Shared village':'Saved locally'):data.stale()?'Reload to save':'Not saved'
      if(!saved) unsaved.textContent=data.stale()?'Save changed in another tab. Reload to continue.':'Playing without saving'
    }
  }
  addEventListener('pagehide',persist)
  addEventListener('storage',e=>{if(e.key===saveKey || e.key===null) persist()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden) persist()})
  const floor=$('#dance-view')
  const danceCamera=framing({root:floor,scene:floor,limit:.55})
  $('#stop-dance').onclick=stopDance
  function stopDance() {
    if(!dancing) return
    danceCamera.clear()
    dancing=undefined
    document.body.removeAttribute('data-dancing')
  }
  const pending=[]
  function countStars() {
    const total=story.update(data).done.length
    const invitation=$('#story')
    invitation.querySelector('strong').textContent=total+'/4'
    invitation.setAttribute('aria-label','The Snow Ball story, '+total+' of 4 favors')
    const count=data.achievements.earned.length
    stars.querySelector('strong').textContent=count+' / '+achievements.total
    stars.setAttribute('aria-label','Achievements, '+count+' of '+achievements.total+' stars')
  }
  function announce() {
    if(dialog.open || !pending.length) return
    toast.textContent='★ '+pending[0].name+(pending.length>1?'  +'+(pending.length-1):'')
    pending.length=0
    toast.hidden=false
    clearTimeout(rewardTimer)
    rewardTimer=setTimeout(()=>{toast.hidden=true},2600)
  }
  // Older saves receive credit silently. Awards are permanent, even if a
  // player later picks the flowers or changes the layout.
  achievements.update(data)
  countStars()
  function measure() {
    dock=dialog.open && dialog.classList.contains('editor') ? dialog.getBoundingClientRect() : null
  }
  new ResizeObserver(measure).observe(dialog)
  addEventListener('resize',measure)

  function identify() {
    switcher.querySelector('strong').textContent=names[data.actor]
    switcher.setAttribute('aria-label','Choose a family member, currently '+names[data.actor])
    $('#stick').setAttribute('aria-label','Move '+names[data.actor]+'. Push to the rim to jog.')
  }

  function arrange() {
    const id=['paving','greenhouse','decorating'][room]
    const reading=(room===2||room===13) && dialog.open && dialog.dataset.feature==='library'
    const next=id && !reading ? modules[id].scenery(data[id],dialog.open && dialog.dataset.feature==='greenhouse') : []
    if(!room)next.unshift(...market.scenery(data.market,prop?.replace))
    const wear=fitting??data.boutique.wear
    const awards=room?0:achievements.mask(data)
    const style=room===6 ? Number(swimming) : room===9 ? variant :
      room===4 ? (data.camping.trip.site?campX(data.camping.trip)/7:0) :
      reading ? 3 : room===2 ? decorating.finish(data.decorating) : Number(!room && dialog.open && dialog.dataset.feature==='fishing')
    const signature=room+JSON.stringify([next,wear,awards,style])
    if (scene===signature) return
    game.arrange(room,next,wear,awards,style)
    scene=signature
  }

  function finishCue(done) {
    cancel.classList.toggle('done',done)
    cancel.textContent=done?'Done':'×'
    cancel.setAttribute('aria-label',done?'Done, return to the village':'Close activity')
    cancel.title=done?'Done (Esc)':'Close (Esc)'
  }

  function save() {
    const before=data.story.done.length
    const gained=achievements.update(data)
    countStars()
    if(dialog.open && data.story.done.length>before) {
      finishCue(true)
      heading.textContent=titles[dialog.dataset.feature]
    }
    if(gained.length) {
      pending.push(...gained)
      announce()
    }
    persist()
    directions.refresh(room)
    arrange()
  }

  let previewOf, ghost, unbind
  function showCursor(next) {
    if(prop!==next) ghost=previewOf?.(next)
    const changed=prop?.replace!==next?.replace
    prop=next
    if(changed) arrange()
    preview.toggleAttribute('hidden',!next)
    preview.classList.toggle('ghost',Boolean(ghost))
    if (!prop || !camera) return
    const m=camera
    const points=[]
    for(const [dx,dz] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      const [w,d]=prop.footprint??[.48,.48]
      const px=prop.x+w*dx, pz=prop.z+d*dz
      points.push((1+m[0]*px+m[8]*pz+m[12])*50+','+(1-m[1]*px-m[5]*.06-m[9]*pz-m[13])*50)
    }
    const shape=preview.querySelector('polygon')
    shape.setAttribute('points',points.join(' '))
    shape.style.fill=prop.invalid?'#ce413d':'#'+(prop.color??0xffc352).toString(16).padStart(6,'0')
    preview.classList.toggle('invalid',Boolean(prop.invalid))
  }

  function close() {
    adventures.dispose()
    unbind?.()
    unbind=previewOf=ghost=undefined
    const prior=session
    session=undefined
    prior?.dispose?.()
    heldScene=heldDance=undefined
    shutter.finish(false)
    if (fitting) {
      fitting=undefined
      arrange()
    }
    showCursor(null)
    dock=null
    if (dialog.open) {
      if(action==='party') action=null
      document.body.append(unsaved)
      dialog.close()
      if(['fishing','library','greenhouse'].includes(dialog.dataset.feature)) arrange()
    }
    portraits=false
    announce()
    root.replaceChildren()
    root.className=''
    root.removeAttribute('style')
    for (const key of Object.keys(root.dataset)) delete root.dataset[key]
    pause()
  }

  function moveTo(place,floor=0) {
    close()
    const returning=room===4 && place===0 && ready
    if(returning){
      trip.leave(!!network)
      if(data.place?.room===2){
        game.arrange(0,[])
        place=2
      }
    }
    if(place===5) trip.tent(game.model)
    if(place===4 && !onTrail(room)){
      if(ready) data.place=game.position()
      // The native forest parks the entire outdoor cast, including the walker in the doorway.
      if(room===2) game.arrange(0,[])
      if(!network && !data.camping.trip.id && features.mine.enabled){
        const tripId=data.camping.trip.id=Date.now()
        features.mine.apply(data.mine,{kind:'trip',tripId})
      }
      debug.supplyCamp(data)
      trip.enter(game.model)
    }
    room=place
    variant=room===9?floor:0
    destination=null
    bags.hidden=room!==5
    $('#camp').hidden=room!==0 && room!==2
    $('#emote').hidden=onTrail(room)||!!area(room)
    $('#stars').hidden=onTrail(room)||!!area(room)
    leave.querySelector('strong').textContent=room===4?'Home':room===5?'Camp':parent(room)===15?'Town':parent(room)===7?'Bedroom':parent(room)===4?'Forest':parent(room)===2?'Hall':parent(room)===12?'Landing':'Exit'
    leave.title=room===4?'Return home (G)':room===5?'Return to camp (G)':parent(room)?'Go back (G)':'Go outside (G)'
    directions.refresh(room,true)
    action=null
    act.hidden=true
    leave.hidden=room===0
    $('#market').hidden=room!==0
    edit.hidden=room!==0&&room!==2
    edit.querySelector('strong').textContent=room===2?'Decorate':'Paths'
    edit.title=room===2?'Decorate (P)':'Lay paths (P)'
    document.body.dataset.room=['outside','greenhouse','house','boutique','forest','tent','backyard','bedroom','lake','mine','dining','drawing','landing','reading','observatory','town','beach','bathroom'][room]
    arrange()
    if(returning && place===2) game.resume(data.place)
    persist()
  }

  function trailCheckpoint(){
    const t=data.camping.trip
    game.home()
    game.resume({room:4,x:t.site?campX(t):0,z:t.site?-4.8:8,yaw:Math.PI})
  }

  function open(id,finale=false) {
    if(network && id==='characters') return
    if((onTrail(room)||area(room)) && !['characters','photo','inventory','debug',area(room)].includes(id)
      && !(id==='camping' && [4,5].includes(room)))return
    if(room===5 && id==='photo') return
    const feature=id==='debug' && dev?debug:id==='camping'?{open:()=>trip.panel(finale)}:activityPanels[id]??modules[id]
    if (!game || session || adventures.waiting || !feature?.open) return
    if(id==='photo') heldDance=dancing
    pause()
    toast.hidden=true
    const adventure=features[id]?finale:null
    dialog.dataset.feature=adventure?.action==='fish'?'fishing':id
    dialog.classList.toggle('in-world',!!adventure||['greenhouse','boutique','cooking','library','feast','emotes','fishing','photo','story','playground','camping'].includes(id))
    dialog.classList.toggle('editor',id==='paving'||id==='decorating'||id==='market')
    finishCue(false)
    heading.textContent=id==='paving' && !data.story.done.includes('kevin')?'Tap the snow':titles[id]
    if(dialog.classList.contains('editor')) previewOf=placement(game.model)
    if(id!=='photo') dialog.append(unsaved)
    dialog.showModal()
    if(['fishing','library','greenhouse'].includes(id)) arrange()
    const actor=data.actor
    function groupPhoto(view,stage=adventure?8:10,finalePhoto=false){
      close()
      open('photo')
      heldScene={view,stage,finalePhoto,swim:id==='swim'}
    }
    session=feature.open({
      ...adventure,tools,travel,root,state:data[id],bag:data.bag,actor,position:game.position(),save,close,
      async capture(action){
        const first=heldScene?.finalePhoto && !session?.grouping && !data.story.photo && action==='save'
        const photo=await shutter.capture(action,first)
        if(photo && !data.story.photo){
          data.story.photo=photo
          if(!data.save()) delete data.story.photo
        }
      },
      canCopy:shutter.canCopy,
      village:data,finale,landmark,dock:()=>dock,
      occupants:id==='market'?game.occupants():undefined,
      moveDecoration(){close();open('market')},
      follow(target) {
        close()
        if(target===action || (target==='paving' && !room) || (target==='decorating' && room===2)) open(target)
        else directions.follow(target,room)
      },
      photo:groupPhoto,groupPhoto,
      portrait(...args) { portraits=true; portrait(...args) },
      model:game.model, reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches,
      perform(index) {
        close()
        danceCamera.reset()
        dancing={index,elapsed:0,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
        document.body.setAttribute('data-dancing','')
      },
      journal:()=>achievements.book(data),
      tryOn(look) {
        fitting=data.boutique.wear.slice()
        fitting[actor]=look
        arrange()
      },
      choose(next) {
        game.select(next)
        data.actor=next
        identify()
        save()
        close()
      },
      preview:showCursor,
      allowed(px,pz) {
        return game.allowed(room,px,pz) && (!room || Math.abs(px-x)>.8 || Math.abs(pz-z)>.8)
      }
    })
    if(session?.point) unbind=bindPlacement(dialog,session,()=>camera)
    root.focus({preventScroll:true})
    measure()
  }

  function interact() {
    if (!action || !game) return
    if(destination){
      if(adventures.waiting)return
      if(destination.room!=null)return moveTo(destination.room)
      if(destination.action==='camp')return $('#camp').click()
      if(destination.action==='pass')return idle.pass(data.actor,performance.now())
      return adventures.begin(destination.action)
    }
    if(room===5) return open('camping','sleep')
    if(room===4){
      const target=nearbyCamp(data.camping.trip,x,z)
      if(target && target.id===action) trip.use(target)
      return
    }
    if (action==='party') open('story',true)
    else if (action==='market') open('market')
    else if (landmark) open('playground')
    else if (action==='exit') moveTo(parent(room))
    else if (action==='enter-greenhouse') moveTo(1)
    else if (action==='enter-house') moveTo(2)
    else open(action)
  }

  $('#camp').onclick=async function(){
    if(!data.camping.trip)return open('camping','pack')
    if(!network)return moveTo(4)
    const from=room
    this.disabled=true
    const joined=await network.send('joinTrip',{tripId:network.tripId})
    this.disabled=false
    if(session||room!==from||network.stopped)return
    if(joined&&data.camping.trip)moveTo(4)
    else if(!data.camping.trip)open('camping','pack')
  }
  $('#camp-book').onclick=()=>open('camping','journal')
  $('#story').onclick=()=>open('story')
  $('#camera').onclick=()=>open('photo')
  $('#emote').onclick=()=>open('emotes')
  // Enter each ancestor in order so native positions and return doors agree on reload.
  function enterParents(target){
    const from=parent(target)
    if(!from || room===from)return
    enterParents(from)
    moveTo(from)
    if(from===2)game.resume({room:2,x:0,z:2.85,yaw:Math.PI})
  }
  function travel(target){
    if(onTrail(room) && !onTrail(target) && !window.confirm('End this camping trip and return home?')){
      $('#dev-area').value=room
      return
    }
    close()
    while(room && room!==parent(target) && room!==target) moveTo(parent(room))
    if(onTrail(target) && !onTrail(room)){
      camping.start(data.camping,'tofu')
      moveTo(4)
    }
    if(target===5 && !data.camping.trip.site) camping.act(data.camping,'pitch','hollow')
    if(room!==target){
      enterParents(target)
      moveTo(target)
    }
  }
  if(dev){
    $('#debug').hidden=false
    $('#debug').onclick=()=>open('debug')
  }
  $('#inventory').onclick=()=>open('inventory')
  stars.onclick=()=>open('achievements')
  switcher.onclick=()=>open('characters')
  $('#market').onclick=()=>open('market')
  edit.onclick=()=>open(room===2?'decorating':'paving')
  leave.onclick=()=>moveTo(parent(room))
  act.onclick=interact
  cancel.onclick=close
  dialog.oncancel=e=>{e.preventDefault();close()}
  identify()
  return {
    get lineup(){return !room && session?.lineup},
    get actor(){return data.actor},
    get bag(){return data.bag},
    zoomDance(factor){danceCamera.scale(factor)},
    get dance(){return dancing?.index??-1},
    cancelView(keepDance=false){
      if(!keepDance) stopDance()
      directions.stop()
    },
    get room(){return room},
    get light(){return tools.light},
    get daySeconds(){
      if(tools.clock)return data.daySeconds
      const t=data.camping.trip
      return !onTrail(room)?data.daySeconds:camping.night(t)?151:t.phase==='day'?290:t.site?90:47
    },
    get active(){return Boolean(session) || directions.active || adventures.waiting},
    interrupt(){idle?.stop()},
    get portraits(){return portraits},
    get photo(){return session && dialog.dataset.feature==='photo'},
    attach(next) {
      ready=false
      game=next
      idle=playtime(game,network)
      game.select(data.actor)
      if(data.actor) game.reset()
      scene=undefined
      moveTo(0)
    },
    resume() {
      const home=data.place
      if(home) {
        const id=area(home.room)
        enterParents(home.room)
        if(!id||features[id].enabled){
          if(home.room)moveTo(home.room)
          if(!game.resume(home)&&id)moveTo(parent(home.room))
        }
      }
      const trail=network?network.place:data.trail
      if(data.camping.trip && (!network || onTrail(trail?.room))){
        moveTo(4)
        trailCheckpoint()
        if(trail?.room===5&&data.camping.trip.site)moveTo(5)
        else if(features[area(trail?.room)]?.enabled &&
          (trail.room!==9||features.mine.unlocked(data.mine,trail.variant))){
          moveTo(trail.room,trail.variant)
          if(!game.resume(trail))moveTo(4)
        }else if(trail?.room===4)game.resume(trail)
        else if(trail?.room===9)game.resume({room:4,x:2,z:-9,yaw:0})
      }
      const initial=!ready && !networkStarted
      ready=true
      persist()
      if(network && initial){
        networkStarted=true
        network.start(data,()=>game.position(),()=>!!session,()=>{
          countStars()
          arrange()
          directions.refresh(room)
        })
      }
    },
    restart() {
      if(!ready || !data.restart()) return false
      ready=false
      return true
    },
    reset(){if(area(room))moveTo(parent(room)); else if(room===5) moveTo(4); else if(room===4) trailCheckpoint(); else {game.reset();moveTo(0)}},
    close,
    release(e) {
      if(dialog.dataset.feature==='fishing') session?.key?.(e)
    },
    key(e) {
      if(adventures.waiting)return true
      if (session) {
        if (e.code==='Escape') { e.preventDefault();close() }
        else if (e.code==='Enter' && e.target.closest('button')) return true
        else if (session.key?.(e)) e.preventDefault()
        return true
      }
      if(dancing && danceCamera.key(e)){
        e.preventDefault()
        return true
      }
      if (e.repeat) return false
      if (e.code==='Escape' && directions.active) directions.stop()
      else if (e.code==='KeyN'&&!$('#guide').hidden) $('#quest').click()
      else if (e.code==='Escape' && dancing) stopDance()
      else if (e.code==='KeyY') $('#story').click()
      else if (e.code==='KeyV') $('#camera').click()
      else if (e.code==='KeyB') $('#emote').click()
      else if (e.code==='KeyI') open('inventory')
      else if (e.code==='KeyJ') stars.click()
      else if (e.code==='KeyC') switcher.click()
      else if (e.code==='KeyO' && !room) open('market')
      else if (e.code==='KeyP' && !edit.hidden) edit.click()
      else if (e.code==='KeyF') interact()
      else if (e.code==='KeyG' && room) leave.click()
      else return false
      return true
    },
    tick(now,ms) {
      data.daySeconds=advanceDay(data.daySeconds,ms,tools.paused||this.photo||adventures.holdsClock)
      if(dancing) dancing.elapsed+=Math.min(ms,100)
      if(network)adventures.update(!!session||directions.active||!!dancing)
      session?.frame?.(now)
      const inPool=room===6 && !session?.grouping && Boolean(heldScene?.swim || (session && dialog.dataset.feature==='swim'))
      if(swimming!==inPool){
        swimming=inPool
        arrange()
      }
      if (session && dialog.dataset.feature==='greenhouse') return
      if (!data.greenhouse.pots.some(pot=>pot?.stage==='grow')) return
      if (greenhouse.advance(data.greenhouse,Math.min(ms,250)) || now-lastGrowthSave>=1000) {
        save()
        lastGrowthSave=now
      }
    },
    stage(input) {
      if(room===5) input[3]=0
      if(input[0] || input[1] || input[3]) {
        stopDance()
        if(directions.active) directions.stop()
      }
      if(!session && !dancing) directions.stage(input,game)
      input[9]=Boolean(session?.grouping)
      if(session?.grouping) input[7]=8
      else if(session?.tableau || heldScene) input[7]=session?.tableau??heldScene.stage
      // Both cameras can look far beyond the native walking frustum.
      else if(this.photo || (session && dialog.dataset.feature==='market')) input[7]=heldDance?9:8
      else if(dancing || (session && dialog.dataset.feature==='emotes')) input[7]=7
      if(!session?.pose) return
      const [px,pz,yaw,swing=0]=session.pose()
      input[0]=px
      input[1]=pz
      input[2]=swing
      input[3]=yaw
      input[7]=6
    },
    layout(input,touch) {
      sx=sy=1
      if(!room || room===4) return
      if(dock) {
        if(dock.left>innerWidth*.35) sx=(dock.left-8)/innerWidth
        else sy=(dock.top-8)/innerHeight
        input[5]=1.27
      } else if(!touch) sy=Math.max(.8,1-76/innerHeight)
      // Apply the same dock correction to the canvas and its framing aspect.
      input[4]*=sx/sy
      input[10]*=sx/sy
    },
    update(frame,now) {
      camera=frame.camera
      // Activity close-ups and the dance camera must frame the canvas that
      // actually renders them. The window may be wider (View width) or taller
      // (Square), so using innerWidth/innerHeight squeezes the scene.
      const viewWidth=frame.viewport?.width ?? innerWidth
      const viewHeight=frame.viewport?.height ?? innerHeight
      if (room && room!==4) {
        // Draw into the unobstructed rectangle. Picking uses this same projection.
        for(let i=0;i<16;i+=4) { camera[i]*=sx; camera[i+1]*=sy }
        camera[12]+=sx-1
        camera[13]+=1-sy
      } else if (dock) {
        if (innerWidth<=720 && innerHeight>=innerWidth) camera[13]+=.76
        else { camera[12]-=.22; camera[13]+=.15 }
      }
      if(dancing || (heldDance && !session?.grouping)) {
        const {index,elapsed,reduced}=dancing??heldDance
        emotes.dance(frame,index,elapsed,reduced)
        if(!respond(frame,index,elapsed,reduced,viewWidth,viewHeight)){
          emotes.focus(frame,viewWidth,viewHeight,elapsed,reduced)
        }
        danceCamera.view(frame,viewWidth,viewHeight)
      }
      if(!room&&!session&&!dancing&&!directions.active)idle.update(frame,now,data.daySeconds,reduced.matches)
      else idle.stop()
      const card=features[area(room)]
      if(card){
        // Staged family poses must never write back into the simulation.
        frame.actors=frame.actors.slice()
        frame.instances=frame.instances.slice()
        if((session&&dialog.dataset.feature!=='photo')||heldScene)frame.staged=true
        card.draw?.(frame,{state:data[area(room)],model:game.model,casts:network?.casts??[],
          actor:data.actor,now,reducedMotion:reduced.matches,variant,tripId:network?.tripId??data.camping.trip?.id})
      }
      if(!session?.grouping) heldScene?.view(frame,viewWidth,viewHeight)
      session?.view?.(frame,viewWidth,viewHeight)
      if(room===5){
        if(!session?.view) trip.inside(frame,bags.children)
        const id=nearestBag(frame.actors[data.actor*4])
        if(action!==names[id]){
          action=names[id]
          act.hidden=false
          act.querySelector('strong').textContent='Sleep · '+names[id]
        }
        return
      }
      if(room===4){
        if(!session && !directions.active){
          x=frame.actors[data.actor*4]
          z=frame.actors[data.actor*4+1]
          destination=route(room,x,z,variant)
          const near=destination??nearbyCamp(data.camping.trip,x,z)
          action=destination?area(destination.room)??'travel':near?.id
          act.hidden=!near
          if(near && act.querySelector('strong').textContent!==near.verb) act.querySelector('strong').textContent=near.verb
        }
        if(!session) directions.view(frame,action,x,z)
        trip.draw(frame,now)
        return
      }
      if(session?.pose || session?.tableau || heldScene || (card&&session)) return
      const px=x,pz=z
      x=frame.actors[data.actor*4]
      z=frame.actors[data.actor*4+1]
      const walking=!frame.staged && !session && (x!==px || z!==pz)
      if((moving && !walking) || (walking && now-lastWalkSave>=1500)) {
        persist()
        lastWalkSave=now
      }
      moving=walking
      const partyHere=!room && story.ready(data) && Math.hypot(x,z-7.4)<1.2
      const prior=landmark
      landmark=room || partyHere ? null : playground.nearby(x,z)??market.visit(data.market.pieces,x,z)
      destination=route(room,x,z,variant)
      if(!room&&!destination&&idle.event&&daytime.canPass?.(frame,idle.event,data.actor))destination={action:'pass',verb:'Pass back'}
      const next=destination?destination.action??'travel':card?null:partyHere?'party':activityAt(room,x,z,landmark??null)
      if (action!==next || prior?.verb!==landmark?.verb || destination&&act.querySelector('strong').textContent!==destination.verb) {
        action=next
        act.hidden=!next
        leave.hidden=!room || next==='exit' || (room===8 && destination?.room===4)
        act.querySelector('strong').textContent=next==='party' && data.story.seen.includes('party')?'Dance again':destination?.verb??landmark?.verb??verbs[next]??''
      }
      if(!session && !dancing) directions.view(frame,action,x,z)
      if (prop) showCursor(prop)
      if(ghost) (frame.parts??=[]).push(ghost)
    }
  }
}
