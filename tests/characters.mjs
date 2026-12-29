import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cast,restore,open,scenery,greeting} from '../web/characters.js'

// A small element stub keeps the module honest: it may only use plain DOM calls,
// never module-load DOM access, localStorage or its own animation frame loop.
class El {
  constructor(tag,doc){
    this.tagName=tag.toUpperCase()
    this.ownerDocument=doc
    this.children=[]
    this.attributes={}
    this.dataset={}
    this.listeners=new Map()
    this.className=''
    this.textContent=''
    this.innerHTML=''
    this.hidden=false
    this.disabled=false
    this.type=''
    this.style={props:{},setProperty:(name,value)=>{this.style.props[name]=String(value)},removeProperty:name=>{delete this.style.props[name]}}
  }
  append(...kids){
    for(const kid of kids){
      if(typeof kid==='string'){this.textContent+=kid;continue}
      kid.parentNode=this
      this.children.push(kid)
    }
  }
  replaceChildren(...kids){this.children=[];this.textContent='';this.innerHTML='';this.append(...kids)}
  setAttribute(name,value){this.attributes[name]=String(value)}
  getAttribute(name){return this.attributes[name]??null}
  removeAttribute(name){delete this.attributes[name]}
  addEventListener(type,fn){let set=this.listeners.get(type);if(!set)this.listeners.set(type,set=new Set);set.add(fn)}
  removeEventListener(type,fn){this.listeners.get(type)?.delete(fn)}
  dispatch(type,detail={}){
    const event={type,target:this,currentTarget:this,defaultPrevented:false,preventDefault(){this.defaultPrevented=true},...detail}
    for(const fn of this.listeners.get(type)??[]) fn.call(this,event)
    return event
  }
  click(){return this.dispatch('click')}
  focus(){this.ownerDocument.active=this}
}

function makeRoot(){
  const doc={active:null,createElement(tag){return new El(tag,doc)}}
  return {doc,root:new El('div',doc)}
}
function elements(node,out=[]){
  for(const child of node.children){out.push(child);elements(child,out)}
  return out
}
function byClass(root,name){
  return elements(root).filter(el=>el.className.split(/\s+/).includes(name))
}
function artOf(seat){
  const portrait=elements(seat).find(el=>el.className==='portrait')
  return portrait.children[0]?.dataset.actor
}
function mount({actor=0,state,bag}={}){
  const {root}=makeRoot()
  const calls={choose:[],save:0,close:0}
  const ctx={root,actor,state,bag,portrait(id,canvas){assert.equal(canvas.tagName,'CANVAS');canvas.dataset.actor=id},choose(id){calls.choose.push(id)},save(){calls.save++;return true},close(){calls.close++}}
  const activity=open(ctx)
  return {root,ctx,activity,calls}
}

// Stable cast IDs and slugs back the host's 0..3 actor order.
assert.deepEqual(cast.map(character=>character.id),[0,1,2,3])
assert.deepEqual(cast.map(character=>character.slug),['kevin','helen','filippe','harry'])
assert.deepEqual(cast.map(character=>character.name),['Kevin','Helen','Filippe','Harry'])
assert.ok(Object.isFrozen(cast),'cast is frozen')
for(const character of cast) assert.ok(Object.isFrozen(character),'each cast entry is frozen')
assert.ok(cast.every(character=>character.blurb.length>20),'each walker has a short original blurb')
assert.deepEqual(scenery(),[],'characters place no scenery')

// Restore is fresh, bounded and drops unknown or hostile fields.
assert.deepEqual(restore(undefined),{walks:[0,0,0,0]})
assert.deepEqual(restore(null),{walks:[0,0,0,0]})
assert.deepEqual(restore({walks:[1,2,3,4]}),{walks:[1,2,3,4]})
for(const bad of ['kevin',42,[],{walks:null},{walks:'1234'},{walks:{0:1}},{walks:[true,{},[],Infinity]}])
  assert.deepEqual(restore(bad),{walks:[0,0,0,0]},'invalid walks reset to defaults')
assert.deepEqual(restore({walks:[1,'2',-3,2.5]}),{walks:[1,0,0,0]},'each saved count is validated alone')
assert.deepEqual(restore({walks:[10000,1e12,250,7]}),{walks:[9999,9999,250,7]},'walks are bounded')
assert.deepEqual(restore({walks:[1,2],html:'<b>hi</b>',version:1}),{walks:[1,2,0,0]},'unknown saved fields are dropped')
const fresh=restore({walks:[1,2,3,4]})
fresh.walks[0]=99
assert.equal(restore({walks:[1,2,3,4]}).walks[0],1,'restore returns a fresh array')

// The open panel fills the host body with a radial dial of four real buttons.
const first=mount({actor:0})
assert.equal(first.root.className,'characters')
const seats=byClass(first.root,'seat')
assert.equal(seats.length,4)
assert.equal(byClass(first.root,'walk').length,1)
assert.equal(byClass(first.root,'medallion').length,1)
assert.equal(byClass(first.root,'beacon').length,1)
assert.deepEqual(seats.map(seat=>seat.dataset.id),['0','1','2','3'])
assert.deepEqual(seats.map(artOf),[0,1,2,3],'all choices render their in-game actor')
assert.equal(byClass(first.root,'medallion')[0].children[0]?.dataset.actor,0)
for(const [id,seat] of seats.entries()){
  assert.equal(artOf(seat),id)
  assert.equal(seat.type,'button')
  assert.equal(seat.getAttribute('aria-label'),'Walk as '+cast[id].name)
  assert.equal(seat.getAttribute('aria-pressed'),String(id===0))
}
assert.equal(seats[0].getAttribute('aria-current'),'true')
assert.equal(byClass(first.root,'now')[0].hidden,false)
assert.equal(byClass(first.root,'now')[1].hidden,true)
assert.equal(byClass(first.root,'name')[0].textContent,'Kevin')
assert.equal(byClass(first.root,'walk')[0].textContent,'Walk as Kevin')
assert.ok(byClass(first.root,'status')[0].getAttribute('aria-live'),'selection status is announced')

// Arrow navigation moves the highlighted walker and wraps, without choosing.
const nav=mount({actor:0})
const navSeats=byClass(nav.root,'seat')
function highlighted(panel){
  const all=byClass(panel.root,'seat')
  const index=all.findIndex(seat=>seat.getAttribute('aria-pressed')==='true')
  assert.equal(all.filter(seat=>seat.getAttribute('aria-pressed')==='true').length,1,'exactly one highlight')
  return index
}
function label(panel){return byClass(panel.root,'name')[0].textContent}
assert.equal(nav.activity.key({code:'ArrowRight',key:'ArrowRight'}),true)
assert.equal(highlighted(nav),1)
assert.equal(label(nav),'Helen')
assert.equal(byClass(nav.root,'walk')[0].textContent,'Walk as Helen')
assert.ok(byClass(nav.root,'status')[0].textContent.includes('Helen'))
assert.equal(nav.calls.choose.length,0,'navigation alone never chooses')
nav.activity.key({code:'ArrowDown'})
assert.equal(highlighted(nav),2)
nav.activity.key({code:'ArrowLeft'})
assert.equal(highlighted(nav),1)
nav.activity.key({code:'ArrowUp'})
assert.equal(highlighted(nav),0)
nav.activity.key({code:'ArrowLeft'})
assert.equal(highlighted(nav),3,'navigation wraps backwards')
nav.activity.key({code:'ArrowRight'})
assert.equal(highlighted(nav),0,'navigation wraps forwards')
assert.equal(nav.activity.key({code:'KeyZ',key:'z'}),false,'unrelated keys are left to the host')
assert.equal(nav.activity.key({code:'Escape',key:'Escape'}),false,'the host owns cancel')
assert.equal(nav.activity.key({code:'Tab',key:'Tab'}),false,'the host owns focus routing')
assert.equal(nav.calls.choose.length,0)
assert.equal(nav.calls.save,0)

// Enter and Space commit the highlighted walker, once.
const enter=mount({actor:0})
enter.activity.key({code:'ArrowRight'})
assert.equal(enter.activity.key({code:'Enter',key:'Enter'}),true)
assert.deepEqual(enter.calls.choose,[1])
assert.equal(enter.calls.save,1)
assert.equal(enter.ctx.state.walks[1],1)
enter.activity.key({code:'Enter',key:'Enter'})
byClass(enter.root,'seat')[1].click()
byClass(enter.root,'walk')[0].click()
assert.deepEqual(enter.calls.choose,[1],'a committed choice is not repeated')
assert.equal(enter.ctx.state.walks[1],1,'walks are counted once')
assert.equal(enter.calls.save,1)

const space=mount({actor:2})
assert.equal(space.activity.key({code:'Space',key:' '}),true)
assert.deepEqual(space.calls.choose,[2])

// Digits 1-4 choose directly, including the numpad.
for(let id=0;id<4;id++){
  const direct=mount({actor:0})
  const key={code:'Digit'+(id+1),key:String(id+1)}
  assert.equal(direct.activity.key(key),true,'digit '+(id+1)+' is handled')
  assert.deepEqual(direct.calls.choose,[id],'digit '+(id+1)+' chooses '+cast[id].name)
  assert.equal(direct.ctx.state.walks[id],1)
  assert.equal(direct.calls.save,1)
  assert.equal(byClass(direct.root,'seat')[id].getAttribute('aria-pressed'),'true','the chosen walker is highlighted')
}
const numpad=mount({actor:0})
assert.equal(numpad.activity.key({code:'Numpad3',key:'3'}),true)
assert.deepEqual(numpad.calls.choose,[2])
const outOfRange=mount({actor:0})
assert.equal(outOfRange.activity.key({code:'Digit5',key:'5'}),false)
assert.equal(outOfRange.activity.key({code:'Digit0',key:'0'}),false)
assert.deepEqual(outOfRange.calls.choose,[])

// Mouse and touch taps hit the same buttons, including the confirm button.
for(let id=0;id<4;id++){
  const tap=mount({actor:0})
  byClass(tap.root,'seat')[id].click()
  assert.deepEqual(tap.calls.choose,[id],'tap chooses '+cast[id].name)
  assert.equal(tap.ctx.state.walks[id],1)
}
const confirm=mount({actor:1})
assert.equal(byClass(confirm.root,'walk')[0].type,'button')
byClass(confirm.root,'walk')[0].click()
assert.deepEqual(confirm.calls.choose,[1])

// Opening on a different actor shows them as current, highlighted and named.
const helen=mount({actor:1})
assert.equal(label(helen),'Helen')
assert.equal(highlighted(helen),1)
assert.equal(byClass(helen.root,'seat')[1].getAttribute('aria-current'),'true')
assert.equal(byClass(helen.root,'now')[1].hidden,false)
assert.equal(byClass(helen.root,'now')[0].hidden,true)
const fallback=mount({actor:9})
assert.equal(label(fallback),'Kevin','an invalid actor falls back to Kevin')

// Cancelling keeps the host's selection and drops pending work.
const cancelled=mount({actor:0})
cancelled.activity.key({code:'ArrowRight'})
cancelled.activity.dispose()
assert.equal(cancelled.activity.key({code:'Enter',key:'Enter'}),false,'keys stop after dispose')
byClass(cancelled.root,'seat')[2].click()
byClass(cancelled.root,'walk')[0].click()
assert.deepEqual(cancelled.calls.choose,[],'cancel never chooses')
assert.equal(cancelled.calls.save,0)
cancelled.activity.dispose()

// Storage refusal and corrupt in-memory state still keep the game playable.
const denied=mount({actor:0})
denied.ctx.save=()=>{throw Error('denied')}
assert.equal(denied.activity.key({code:'Digit2',key:'2'}),true)
assert.deepEqual(denied.calls.choose,[1],'a failed save cannot block play')
assert.equal(denied.ctx.state.walks[1],1)
const readOnly=mount({actor:0})
readOnly.ctx.save=()=>false
readOnly.activity.key({code:'Digit4',key:'4'})
assert.deepEqual(readOnly.calls.choose,[3])
assert.equal(readOnly.ctx.state.walks[3],1)
const junk=mount({actor:0,state:{walks:{a:1}}})
assert.deepEqual(junk.ctx.state.walks,[0,0,0,0],'malformed state is repaired on open')
junk.activity.key({code:'Digit2',key:'2'})
assert.deepEqual(junk.ctx.state.walks,[0,1,0,0])
const absent=mount({actor:0,state:null})
assert.deepEqual(absent.ctx.state.walks,[0,0,0,0],'missing state is created on open')
absent.activity.key({code:'Digit3',key:'3'})
assert.deepEqual(absent.ctx.state.walks,[0,0,1,0])
const capped=mount({actor:0,state:{walks:[9999,0,0,0]}})
capped.activity.key({code:'Digit1',key:'1'})
assert.deepEqual(capped.calls.choose,[0])
assert.equal(capped.ctx.state.walks[0],9999,'walk counts stay bounded')

// Reopening restores the counts and the host selection.
const shared=restore()
const before=mount({actor:0,state:shared})
before.activity.key({code:'Digit3',key:'3'})
assert.deepEqual(shared.walks,[0,0,1,0])
const after=mount({actor:2,state:shared})
assert.equal(label(after),'Filippe')
assert.equal(highlighted(after),2)
assert.equal(byClass(after.root,'stamp')[2].textContent,'1')
assert.ok(byClass(after.root,'stamp')[2].hidden===false)
assert.equal(byClass(after.root,'stamp')[0].hidden,true)
after.activity.key({code:'Digit3',key:'3'})
assert.deepEqual(after.calls.choose,[2])
assert.deepEqual(shared.walks,[0,0,2,0],'replay adds another walk')

// A hidden or reduced-motion tab never animates.
const reducedSnapshot=globalThis.matchMedia
globalThis.matchMedia=()=>({matches:true})
const calm=mount({actor:0})
let calmWrites=0
const calmSet=calm.root.style.setProperty
calm.root.style.setProperty=(name,value)=>{calmWrites++;calmSet.call(calm.root.style,name,value)}
calm.activity.frame(0)
calm.activity.frame(250)
assert.equal(calmWrites,0,'reduced motion skips the dial shimmer')
globalThis.matchMedia=reducedSnapshot
const animated=mount({actor:0})
let writes=0
const set=animated.root.style.setProperty
animated.root.style.setProperty=(name,value)=>{writes++;set.call(animated.root.style,name,value)}
animated.activity.frame(0)
assert.equal(animated.root.style.props['--spin'],'0.00deg')
animated.activity.frame(40)
assert.equal(writes,1,'frames are throttled')
animated.activity.frame(120)
assert.equal(writes,2)
assert.notEqual(animated.root.style.props['--spin'],'0.00deg')
animated.activity.dispose()
animated.activity.frame(400)
assert.equal(writes,2,'dispose stops the shimmer')

// The stylesheet stays inside the host's activity scope and honours motion.
const css=readFileSync(new URL('../web/characters.css',import.meta.url),'utf8')
assert.ok(css.length>600,'the card stylesheet is present')
assert.ok(css.includes('prefers-reduced-motion'),'reduced motion is styled')
assert.ok(!css.includes('@keyframes'),'animation is host-clock driven, not keyframe driven')
const scope='#activity[data-feature="characters"]'
const stripped=css.replace(/\/\*[\s\S]*?\*\//g,'')
for(const rule of stripped.matchAll(/([^{}]+)\{([^{}]*)\}/g)){
  const selector=rule[1].trim().replace(/^@(?:media|supports)[^{]*\{\s*/,'')
  if(!selector) continue
  for(const part of selector.split(','))
    assert.ok(part.trim().startsWith(scope),'selector is scoped: '+part.trim())
}
const source=readFileSync(new URL('../web/characters.js',import.meta.url),'utf8')
assert.ok(!/localStorage/.test(source),'no direct storage writes')
assert.ok(!/requestAnimationFrame/.test(source),'the host clock drives frames')
assert.ok(/export function restore/.test(source) && /export function open/.test(source))

for(const [id,item] of ['vegetable','flower','fish','meal'].entries()){
  const listener=(id+1)%4
  const bag={[item]:1}
  const line=greeting(id,listener,bag)
  assert.ok(line.startsWith((id===3?'Dad':cast[listener].name)+','))
  assert.notEqual(line,greeting(id,listener,{}))
  assert.ok(line.length<=70)
  const wheel=mount({actor:listener,bag})
  wheel.activity.key({code:'ArrowLeft'})
  assert.equal(byClass(wheel.root,'blurb')[0].textContent,line)
  assert.equal(byClass(wheel.root,'art').length,5)
  wheel.activity.dispose()
}

console.log('Character selection and greetings passed for Kevin, Helen, Filippe and Harry')
assert.deepEqual(cast.map(c=>c.role),['Dad','Mom','Big brother · 4','Little brother · 3'])
for(const boy of [2,3]){
  assert.match(greeting(boy,0,{}),/^Dad,/)
  assert.match(greeting(boy,1,{}),/^Mom,/)
}

const {owner}=await import('../web/runtime.js')
const sim=await owner(readFileSync('web/brightwick.wasm'))
for(const player of [0,1]){
  sim.select(player)
  sim.reset()
  const seen=new Set()
  for(let i=0;i<180;i++){
    const input=[0,0,0,0,1.6,1.27,0]
    const f=sim.frame(input,6,1)
    assert.ok(f.thoughts,'outdoor thoughts available')
    assert.equal(f.thoughts[player],0)
    for(const [id,topic] of f.thoughts.entries()) if(topic) seen.add(id)
  }
  assert.equal(seen.size,3)
}
const {conversation}=await import('../web/thoughts.js')
for(let id=0;id<4;id++) for(let topic=1;topic<=7;topic++){
  const {question,choices}=conversation(id,topic)
  assert.match(question,/\?$/)
  assert.equal(choices.length,3)
  for(const index of [0,1]) assert.equal(new Set(choices.map(pair=>pair[index])).size,3)
}
assert.match(greeting(2,0,{}),/Harry/)
assert.match(greeting(3,1,{}),/Filippe/)
assert.match(greeting(3,2,{}),/hug/)
assert.match(conversation(2,4,3).question,/seat for you/)
assert.match(conversation(3,1,2).choices[1][1],/Can you hum/)
assert.match(conversation(2,7,3).choices[1][1],/I love you/)
