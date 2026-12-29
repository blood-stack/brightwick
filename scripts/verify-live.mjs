// Check the exact tag against both public routes, including proxied assets.
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'

export async function verifyRelease(base, files, get=fetch) {
  const entries=[...files]
  for(let i=0;i<entries.length;i+=6) {
    await Promise.all(entries.slice(i,i+6).map(async ([file,expected])=>{
      const url=new URL(file==='index.html'?'':file,base)
      const response=await get(url,{signal:AbortSignal.timeout(15000)})
      if(response.status!==200) throw Error(url+' returned '+response.status)
      if(!Buffer.from(await response.arrayBuffer()).equals(expected)) throw Error(url+' differs from the release')
    }))
  }
  return entries.length
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const tag=process.argv[2]
  if(!/^v\d+\.\d+\.\d+$/.test(tag)) {
    console.error('Usage: node scripts/verify-live.mjs vX.Y.Z')
    process.exit(2)
  }
  const git=(...args)=>execFileSync('git',args,{maxBuffer:4<<20})
  const sha=git('rev-parse','--verify','refs/tags/'+tag+'^{commit}').toString().trim()
  const files=new Map()
  for(const path of git('ls-tree','--name-only','-r',sha+':web').toString().trim().split('\n'))
    files.set(path,git('show',sha+':web/'+path))
  files.set('brightwick.wasm',git('show',sha+':deploy/brightwick.wasm'))
  if(files.get('index.html').includes('property="og:image"'))
    files.set('social-preview.png',git('show',sha+':assets/social-preview.png'))
  for(const base of ['https://brightwick-hp.vercel.app/','https://bloodstack.dev/brightwick/']) {
    try {
      const count=await verifyRelease(base,files)
      console.log(tag,sha.slice(0,7),base,count,'matching files')
    } catch(error) {
      console.error(tag,error.message,error.cause?.message??'')
      process.exitCode=1
    }
  }
}
