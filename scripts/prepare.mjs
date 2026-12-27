import {readdirSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'

const built=statSync('web/brightwick.wasm',{throwIfNoEntry:false})?.mtimeMs
const inputs=['workspace.blood','package.lock','package.json','brightwickcore','brightwicknative']
for(const dir of ['brightwickcore','brightwicknative']){
  for(const file of readdirSync(dir)) if(file.endsWith('.blood')) inputs.push(dir+'/'+file)
}
if(!built || inputs.some(path=>statSync(path).mtimeMs>built)){
  execFileSync('pnpm',['build'],{stdio:'inherit'})
}
