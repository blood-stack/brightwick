import {createServer} from 'node:http'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'
import {createHmac,randomBytes,randomUUID,timingSafeEqual} from 'node:crypto'
import {isDeepStrictEqual as same} from 'node:util'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {modules} from '../web/village.js'
import {progress} from '../web/village-state.js'

const roles=['/kevin','/helen']
const types={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',jpg:'image/jpeg',png:'image/png',wasm:'application/wasm'}
function restore(raw){
  const data=progress({getItem:()=>JSON.stringify(raw)},modules)
  if(data.newer()) throw Error('Unsupported village format')
  return JSON.parse(JSON.stringify(data))
}
function valid(p){
  return p && [0,1,2,3,4,5].includes(p.room) && [p.x,p.z,p.yaw].every(Number.isFinite)
    && Math.max(Math.abs(p.x),Math.abs(p.z))<=32 && Math.abs(p.yaw)<=3.142
}
export function host(dir,code){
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
  let state=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{save:restore(null),places:[null,null]}
  if(state.save?.version!==1 || state.places?.length!==2 || !state.places.every(p=>p===null||valid(p))) throw Error('Invalid village file')
  state.save=restore(state.save)
  const tokens=[],poses=[]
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
        if(!/^[\w.-]+$/.test(name)||!type) return send(404)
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
      if(!Object.keys(msg).length){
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
      }
      else if(!token || token!==tokens[id]) return send(403)
      if(place!==undefined && !valid(place)) return send(400)
      if(pose && (!Array.isArray(pose)||pose.length!==116||!pose.every(n=>Number.isFinite(n)&&Math.abs(n)<1000))) return send(400)
      const next={...state.save}
      for(const [key,pair] of Object.entries(changes)){
        if(!(Object.hasOwn(modules,key)||key==='bag')||!Array.isArray(pair)||pair.length!==2) return send(400)
        if(!same(next[key],pair[0])) return send(409)
        next[key]=pair[1]
      }
      const changed=Object.keys(changes).length>0
      if(changed && !same(restore(next),next)) return send(400)
      if(changed || (place && !same(place,state.places[id]))){
        const places=state.places.slice()
        if(place) places[id]=place
        writeFileSync(file+'.tmp',JSON.stringify({save:next,places}),{mode:0o600})
        renameSync(file+'.tmp',file)
        state={save:next,places}
      }
      if(pose) poses[id]=pose
      const peer={place:state.places[1-id],pose:poses[1-id]}
      send(200,{token:tokens[id],place:state.places[id],save:state.save,peer})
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
