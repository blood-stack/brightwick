// Verify a branch preview against committed files. Public release checks stay byte-exact.
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {parseArgs} from 'node:util'

const toolbar=/^<script async data-explicit-opt-in="true" data-deployment-id="dpl_[a-zA-Z0-9_-]+" src="https:\/\/vercel\.live\/_next-live\/feedback\/feedback\.js"><\/script>$/

export function previewMatch(name,expected,actual) {
  if(actual.equals(expected)) return 'exact'
  if(name!=='index.html' || !actual.subarray(0,expected.length).equals(expected)) return false
  const extra=actual.subarray(expected.length).toString('latin1')
  return toolbar.test(extra)?'toolbar':false
}

function check(){
  const {positionals,values}=parseArgs({allowPositionals:true,options:{
    'dry-run':{type:'boolean'},plain:{type:'boolean'},details:{type:'boolean'}
  }})
  const log=(icon,text)=>console.log(values.plain?text:icon+' '+text)
  if(positionals.length!==1 || !/^https:\/\/brightwick-[a-z0-9-]+\.vercel\.app\/?$/.test(positionals[0]))
    throw Error('Use node scripts/check-pbr-preview.mjs https://<Brightwick-preview>.vercel.app [--dry-run] [--plain] [--details]')
  const root=new URL('../',import.meta.url)
  const run=(bin,...args)=>execFileSync(bin,args,{cwd:root,timeout:45000,maxBuffer:8<<20,
    stdio:['ignore','pipe',values.details?'inherit':'ignore']})
  const {hostname,origin}=new URL(positionals[0])
  const head=run('git','rev-parse','HEAD').toString().trim()
  const files=['index.html','renderer.js','brightwick.wasm','openvfx.bin','wardrobe.bin','wardrobe.webp','wardrobe-looks.webp']
  const web=run('git','ls-tree','--name-only','HEAD:web').toString().split('\n')
  files.push(...web.filter(name=>name==='materials.js'||name.startsWith('pbr-')))
  log('🔎',head.slice(0,7)+' · '+hostname)
  let deploymentId
  if(!values['dry-run']){
    const deployment=JSON.parse(run('vercel','api','/v13/deployments/'+hostname,'--no-color'))
    deploymentId=deployment.id
    if(deployment.name!=='brightwick-hp'||deployment.target==='production'||deployment.readyState!=='READY'||
       deployment.meta?.githubCommitSha!==head || deployment.url!==hostname)
      throw Error('Choose the Ready Brightwick preview URL for this checkout’s exact commit.')
  }
  for(const name of files){
    const expected=run('git','show',head+':'+(name==='brightwick.wasm'?'deploy/':'web/')+name)
    if(values['dry-run']) { log('📋','Would compare '+name); continue }
    log('📥','Checking '+name)
    const actual=run('vercel','curl',origin+'/'+name,'--','--silent','--fail','--max-time','30')
    // Accept only this deployment's own Vercel feedback tag.
    const result=previewMatch(name,expected,actual)
    if(!result || (result==='toolbar' && !actual.subarray(expected.length).includes('data-deployment-id="'+deploymentId+'"')))
      throw Error(name+' differs from the commit. Inspect the response, preview SHA and generated files.')
    log('✅',name+(result==='toolbar'?' matches with Vercel feedback':' matches exactly'))
  }
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  try { check() } catch(error) {
    const reason=error.status!=null?'Check Git, the Vercel login and preview URL. Retry with --details.':error.message
    console.error((process.argv.includes('--plain')?'':'❌ ')+reason)
    process.exitCode=1
  }
}
