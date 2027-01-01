// Reproduce the bath checks in a fresh checkout using its matching release Wasm.
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'
import {existsSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {prepareVercel} from './prepare.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const {values:flags}=parseArgs({options:{'dry-run':{type:'boolean'},plain:{type:'boolean'}}})
const checks=['bath-time','bath-profile','swim-wardrobe','swim-motion','bench','town']
const log=(icon,message)=>console.log(flags.plain?message:icon+' '+message)
try{
  prepareVercel(true)
  log('🧱','Verified release Wasm and source fingerprint')
  const installed=existsSync('web/brightwick.wasm')
  if(installed && !readFileSync('web/brightwick.wasm').equals(readFileSync('deploy/brightwick.wasm')))
    throw Error('Local Wasm differs from the release. Check local Blood changes before rebuilding.')
  if(flags['dry-run']){
    if(!installed)log('🧱','Would install the verified release Wasm')
    log('🔎','Would check '+checks.join(', '))
  }else{
    if(!installed)prepareVercel()
    for(const test of checks){
      log('🔎','Checking '+test)
      execFileSync(process.execPath,['tests/'+test+'.mjs'],{stdio:['ignore','ignore','inherit']})
    }
    log('✅','Bath and town checks passed')
  }
}catch(error){
  console.error((flags.plain?'':'❌ ')+'Bath verification failed. '+error.message)
  process.exitCode=1
}
