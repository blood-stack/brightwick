import {createServer} from 'node:http'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {createHash,createHmac,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto'
import {isDeepStrictEqual as same} from 'node:util'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
import * as village from '../web/village.js'
import {act,travel,validPlace,initAdventures} from './adventure-host.mjs'
import {actionOwned} from '../web/adventure-network.js'
import {withExtensions} from '../web/save-compat.js'
import {migratePlace} from '../web/estate.js'
import {migrateLayout,progress} from '../web/village-state.js'

const roles=['/kevin','/helen']
const types={mp3:'audio/mpeg',wav:'audio/wav',bin:'application/octet-stream',txt:'text/plain',html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',jpg:'image/jpeg',webp:'image/webp',png:'image/png',wasm:'application/wasm'}
function restore(raw,modules){
  const data=progress({getItem:()=>JSON.stringify(raw)},modules)
  if(data.newer()) throw Error('Unsupported village format')
  delete data.trail
  return JSON.parse(JSON.stringify(data))
}
export function host(dir,code,{features,daytime=village.daytime,now=Date.now}={}){
  const modules={...village.modules,...features}
  if(code!==undefined && !/^(?:[0-9]{4}|[a-zA-Z0-9_-]{22,64})$/.test(code)) throw Error('Invalid village access code')
  let failures=0,blockedUntil=0
  const expected=code && Buffer.from('Bearer '+code)
  mkdirSync(dir,{recursive:true,mode:0o700})
  const keyFile=dir+'/browser-key'
  if(code && !existsSync(keyFile)) writeFileSync(keyFile,randomBytes(32),{flag:'wx',mode:0o600})
  const key=code && readFileSync(keyFile)
  if(code && key.length!==32) throw Error('Invalid browser key')
  function ticket(id,expiry){
    const signature=createHmac('sha256',key).update(id+':'+code+':'+expiry).digest('base64url')
    return expiry+'.'+signature
  }
  const file=dir+'/village.json'
  let state=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{save:restore(null,modules),places:[null,null]}
  // Only records read from disk are eligible. Network updates below must pass
  // validPlace directly, including requests from clients with the old room.
  const oldLayout=(state.save?.layout??1)<5
  for(const key of ['places','homes'])if(Array.isArray(state[key]))
    state[key]=state[key].map(p=>(oldLayout || p?.room===11) ? migratePlace(p) : p)
  if(oldLayout){
    // Keep extension data indexed by the migrated cells on the first write.
    migrateLayout(state.save,modules)
  }
  if(state.save?.version!==1 || state.places?.length!==2 || !state.places.every(p=>p===null||validPlace(p))) throw Error('Invalid village file')
  let original=state.save
  state.save=restore(state.save,modules)
  let live=initAdventures(state)
  const unlocked=p=>p.room!==9 || p.variant===0 || modules.mine?.unlocked?.(state.save.mine,p.variant)
  for(const p of state.places) if(p && !unlocked(p)) p.variant=0
  const tokens=[],poses=[],legacy=[]
  return createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store')
    function send(code,value={}){
      res.writeHead(code,{'Content-Type':'application/json'})
      res.end(JSON.stringify(value))
    }
    try {
      const path=req.url.split('?')[0].toLowerCase()
      const id=roles.indexOf(path)
      if(req.method==='GET'){
        const name=id>=0 || path==='/'?'index.html':req.url.split('?')[0].slice(1)
        const type=types[name.split('.').at(-1)]
        if(!/^(?:audio\/)?[\w.-]+$/.test(name)||!type) return send(404)
        const url=new URL('../web/'+name,import.meta.url)
        if(!existsSync(url)) return send(404)
        res.setHeader('Content-Type',type)
        return res.end(readFileSync(url))
      }
      if(req.method!=='POST'||id<0||req.headers['content-type']!=='application/json'||
        (req.headers.origin && req.headers.origin!=='http://'+req.headers.host)) return send(403)
      let body=''
      req.setEncoding('utf8')
      for await(const chunk of req){
        body+=chunk
        if(body.length>262144) return send(413)
      }
      const msg=JSON.parse(body)
      if(!msg || typeof msg!=='object'||Array.isArray(msg)) return send(400)
      const {token,place,pose,changes={}}=msg
      if(!Object.keys(msg).length || (Object.keys(msg).length===1 && msg.adventures===1)){
        if(expected && !req.headers.authorization){
          const saved=req.headers['x-village-ticket'] || ''
          const expiry=Number(saved.split('.')[0])
          if(!Number.isSafeInteger(expiry) || expiry<=Date.now()) return send(401)
          const actual=Buffer.from(saved),validTicket=Buffer.from(ticket(id,expiry))
          if(actual.length!==validTicket.length || !timingSafeEqual(actual,validTicket)) return send(401)
        } else if(expected){
          if(Date.now()<blockedUntil) return send(429)
          const auth=Buffer.from(req.headers.authorization)
          if(auth.length!==expected.length || !timingSafeEqual(auth,expected)){
            if(++failures>=5){
              blockedUntil=Date.now()+300000
              failures=0
            }
            return send(401)
          }
          failures=0
        }
        if(expected) res.setHeader('x-village-ticket',ticket(id,Date.now()+180*86400000))
        tokens[id]=randomUUID()
        legacy[id]=msg.adventures!==1
      }
      else if(!token || token!==tokens[id]) return send(403)
      if(place!==undefined && (!validPlace(place)||!unlocked(place))) return send(400)
      if(pose && (!Array.isArray(pose)||pose.length!==116||!pose.every(n=>Number.isFinite(n)&&Math.abs(n)<1000))) return send(400)
      const {action}=msg
      const clock=now()
      function reply(){
        const peer={place:state.places[1-id],pose:poses[1-id]}
        const save={...state.save}
        let place=state.places[id]
        if(legacy[id]){
          for(const key of Object.keys(save)) if(actionOwned(key)) delete save[key]
          if([6,7].includes(place?.room)||place?.room>=10) place={room:2,x:0,z:2,yaw:0}
          if([8,9].includes(place?.room)) place={room:4,x:0,z:8,yaw:0}
        }
        send(200,{token:tokens[id],place,home:state.homes[id],save,peer,clock,
          ack:state.acks[id],castId:state.castIds[id],tripId:state.tripId,rewards:state.rewards,
          scene:live.scene,idle:live.idle,casts:live.casts.map(c=>c&&c.area===state.places[id]?.room?c:null)})
      }
      let digest
      if(action!==undefined){
        if(!action || typeof action.kind!=='string' || !action.payload || typeof action.payload!=='object'
          || Array.isArray(action.payload) || !Number.isSafeInteger(action.seq) || action.seq<1) return send(400)
        digest=createHash('sha256').update(JSON.stringify(action)).digest('hex')
        if(action.seq===state.acks[id].seq) return digest===state.acks[id].digest?reply():send(409)
        if(action.seq!==state.acks[id].seq+1) return send(409)
      }
      const next={...state,save:{...state.save},places:state.places.slice(),homes:state.homes.slice()}
      if(place) next.places[id]=place
      const current=structuredClone(live)
      for(const [key,pair] of Object.entries(changes)){
        if(key==='trail' && same(pair,[null,null])) continue
        if(!(Object.hasOwn(modules,key)||key==='bag')||!Array.isArray(pair)||pair.length!==2) return send(400)
        const [before,after]=pair
        if(actionOwned(key)){
          // A legacy checkpoint serializes unknown fields as null.
          if(after===null && legacy[id]) continue
          return send(400)
        }
        if(key==='camping' && state.tripId && (!before?.trip || !after?.trip)) continue
        if(key==='bag' && Number.isSafeInteger(msg.rewards) && msg.rewards>=0 && msg.rewards<state.rewards){
          // Only confirmed lake landings can be rebased over a pending bag edit.
          const extra=state.rewards-msg.rewards
          if(!Number.isSafeInteger(after?.fish) || after.fish<0) return send(400)
          before.fish+=extra
          after.fish=Math.min(Number.MAX_SAFE_INTEGER,after.fish+extra)
        }
        // Both players may claim the same furnished-house stars on first load.
        if(key==='achievements' && same(next.save[key],after)) continue
        if(!same(next.save[key],before)) return send(409)
        next.save[key]=after
      }
      const changed=Object.keys(changes).length>0
      if(changed && !same(restore(next.save,modules),next.save)) return send(400)
      travel(next,current,id,modules,clock,!token)
      if(action){
        next.acks=state.acks.slice()
        next.castIds=state.castIds.slice()
        const accepted=act(next,current,id,modules,daytime,clock,action)
        next.acks[id]={seq:action.seq,accepted,digest}
      }
      if(changed || action || next.tripId!==state.tripId || (place && !same(place,state.places[id]))){
        const save=withExtensions(next.save,original)
        writeFileSync(file+'.tmp',JSON.stringify({...next,save}),{mode:0o600})
        renameSync(file+'.tmp',file)
        state=next
        original=save
      }
      live=current
      if(pose) poses[id]=pose
      else if(!token) poses[id]=null
      reply()
    } catch(error){
      if(error instanceof SyntaxError || error instanceof TypeError) return send(400)
      console.error(error)
      send(500)
    }
  })
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const dir=process.env.VILLAGE_DIR || homedir()+'/.local/share/brightwick/multiplayer'
  const file=dir+'/access-code'
  const code=existsSync(file)?readFileSync(file,'utf8').trim():undefined
  const server=host(dir,code)
  server.listen(Number(process.env.PORT||4317),process.env.HOST||'127.0.0.1')
  if(code) createServer((req,res)=>{
    if(req.method!=='POST') return res.writeHead(404).end()
    server.emit('request',req,res)
  }).listen(4318,'127.0.0.1')
}
