// Exercise the exact release module from a fresh checkout or the current preview.
import {execFileSync} from 'node:child_process'
import {copyFileSync,existsSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {prepareVercel} from './prepare.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const {values:flags}=parseArgs({options:{'dry-run':{type:'boolean'},plain:{type:'boolean'},
  browser:{type:'string'},cdp:{type:'string',default:'http://127.0.0.1:9222'}}})
const say=(icon,line)=>console.log(flags.plain?line:icon+' '+line)
const checks=['fish-shapes','fish-portraits','fishing','star-lake','beach','village']
const local='web/brightwick.wasm',release='deploy/brightwick.wasm'
try{
  prepareVercel(true)
  say('🧱','Verified the release Wasm and source fingerprint')
  if(existsSync(local)){
    if(!readFileSync(local).equals(readFileSync(release)))
      throw Error('Local Wasm differs from the release. Check local Blood edits before rebuilding.')
  }else if(flags['dry-run'])say('🧱','Would install the verified release Wasm')
  else copyFileSync(release,local)
  for(const name of checks){
    say('🔎',(flags['dry-run']?'Would check ':'Checking ')+name)
    if(!flags['dry-run'])execFileSync(process.execPath,['tests/'+name+'.mjs'],{stdio:['ignore','ignore','inherit']})
  }
  if(flags.browser){
    say('📸',flags['dry-run']?'Would capture all three viewports':'Checking desktop and phone landings')
    if(!flags['dry-run'])execFileSync(process.execPath,['scripts/fish-browser.cjs',flags.browser,flags.cdp,
      ...(flags.plain?['--plain']:[])],{stdio:'inherit'})
  }
  if(!flags['dry-run'])say('✅','All 18 catches, portraits and fishing regressions passed')
}catch(error){
  console.error((flags.plain?'':'❌ ')+'Fish verification failed. '+error.message)
  process.exitCode=1
}
