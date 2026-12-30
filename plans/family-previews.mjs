// Run from the main checkout. Each worktree serves its own bundle and throwaway village.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {once} from 'node:events'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {parseArgs} from 'node:util'

const {values:{serve,plain}}=parseArgs({options:{serve:{type:'boolean'},plain:{type:'boolean'}}})
const ip=execFileSync('tailscale',['ip','-4'],{encoding:'utf8'}).trim().split('\n')[0]
assert.ok(ip,'Connect Tailscale before checking phone routes')
const cards=['swim-lesson','lantern-mine','daytime-play','star-lake','family-bedtime']
const jobs=[]
async function post(job,role,body,code=job.code,status=200){
  const response=await fetch(`http://${ip}:${job.port}/${role}`,{
    method:'POST',headers:{authorization:'Bearer '+code,'content-type':'application/json'},
    body:JSON.stringify(body),signal:AbortSignal.timeout(5000)
  })
  assert.equal(response.status,status)
  return response.json()
}
try {
  for(const [i,id] of cards.entries()){
    const root=new URL('../.worktrees/'+id+'/',import.meta.url)
    console.error((plain?'Checking ':'🔎 Checking ')+id)
    execFileSync(process.execPath,['scripts/prepare.mjs','--quiet'],{cwd:root})
    const {host}=await import(new URL('scripts/multiplayer.mjs',root))
    const dir=mkdtempSync(tmpdir()+'/brightwick-'+id+'-')
    const job={id,root,dir,port:4411+i,code:randomBytes(16).toString('base64url')}
    jobs.push(job)
    // Calling host directly avoids the production CLI's second listener on 4318.
    job.server=host(dir,job.code)
    job.server.listen(job.port,'0.0.0.0')
    await once(job.server,'listening')
  }
  for(const [i,job] of jobs.entries()){
    for(const addr of ['127.0.0.1',ip]) for(const route of ['','kevin','helen','brightwick.wasm']){
      const r=await fetch(`http://${addr}:${job.port}/${route}`,{signal:AbortSignal.timeout(5000)})
      assert.equal(r.status,200)
      const file=route.endsWith('.wasm')?route:'index.html'
      assert.ok(Buffer.from(await r.arrayBuffer()).equals(readFileSync(new URL('web/'+file,job.root))),job.id+' '+route)
    }
    await post(job,'kevin',{},jobs[(i+1)%jobs.length].code,401)
    if(!serve){
      const k=await post(job,'kevin',{})
      await post(job,'kevin',{token:k.token,changes:{bag:[k.save.bag,{...k.save.bag,flower:i+1}]}})
    }
  }
  for(const [i,job] of jobs.entries()){
    if(!serve) assert.equal((await post(job,'helen',{})).save.bag.flower,i+1)
    console.log((plain?'OK ':'✅ ')+job.id+'  Open http://127.0.0.1:'+job.port+'  Phone http://'+ip+':'+job.port)
    if(serve) console.log('  /kevin and /helen temporary code: '+job.code)
  }
  if(serve){
    console.error((plain?'':'🎮 ')+'Keep this terminal private. Ctrl+C stops all five and discards shared test saves.')
    await Promise.race([once(process,'SIGINT'),once(process,'SIGTERM')])
  } else console.log((plain?'':'✅ ')+'Five isolated villages passed. Closing test servers.')
} finally {
  for(const {dir,server} of jobs){
    if(server?.listening){
      server.closeAllConnections()
      await new Promise(resolve=>server.close(resolve))
    }
    rmSync(dir,{recursive:true,force:true})
  }
}
