import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const cli = (...args) => spawnSync(process.execPath, ['scripts/brightwick-url.mjs', ...args], {encoding:'utf8'})
assert.match(cli('--help').stdout, /Usage: brightwick-url/)
assert.equal(cli('--bogus').status, 2)

const page=readFileSync('web/index.html','utf8')
const homepage='https://bloodstack.dev/brightwick/'
assert.ok(page.includes('<link rel="canonical" href="'+homepage+'">'),'the public game has a canonical route')
for(const tag of ['og:title','og:description','og:image','og:url','og:image:alt','twitter:card','twitter:image']) {
  assert.ok(page.includes('="'+tag+'" content="'),'missing '+tag)
}
assert.ok(page.includes('property="og:url" content="'+homepage+'"'))
const image=readFileSync('assets/social-preview.png')
const cardURL=bytes=>homepage+'social-preview.png?v='+createHash('sha256').update(bytes).digest('hex').slice(0,12)
for(const tag of ['property="og:image"','name="twitter:image"'])
  assert.ok(page.includes(tag+' content="'+cardURL(image)+'"'),tag+' must change with the PNG')
assert.match(page, /og:title.*Whisper My Name.*living room/)
assert.match(page, /og:image:alt.*Kevin.*Helen.*Harry Pawter.*Filippe/)
assert.match(page, /og:image:alt.*OVO/)
const title=page.match(/<title>([^<]+)<\/title>/)[1]
assert.ok(page.includes('property="og:title" content="'+title+'"'))
const alt=page.match(/property="og:image:alt" content="([^"]+)"/)[1]
assert.ok(page.includes('name="twitter:image:alt" content="'+alt+'"'),'both cards describe the same screenshot')
assert.equal(readFileSync('README.md','utf8').match(/What’s new in ([\d.]+)/)[1],title.split(' ')[1])
assert.ok(image.length<1_000_000)
assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],[1280,640])
for(const [,p] of readFileSync('README.md','utf8').matchAll(/!\[[^\]]*\]\((assets\/[^)]+)\)/g))
  assert.ok(readFileSync(p).length>1000,'missing screenshot '+p)

const root = mkdtempSync(join(tmpdir(), 'brightwick-'))
const cwd = process.cwd()
const moduleURL = pathToFileURL('scripts/prepare.mjs')
const syncCard=(...args)=>spawnSync(process.execPath,[join(cwd,'scripts/social-preview.cjs'),'--sync',...args],{encoding:'utf8'})
try {
  process.chdir(root)
  for (const dir of ['brightwicknative','brightwickcore','web','assets']) mkdirSync(dir)
  for (const path of ['workspace.blood','package.json','package.lock']) writeFileSync(path, '')
  // Refresh the same filename with different bytes in an isolated checkout.
  const changed=Buffer.concat([image,Buffer.from('new')])
  writeFileSync('assets/social-preview.png',changed)
  writeFileSync('web/index.html',page)
  assert.equal(syncCard('--dry-run').status,0)
  assert.equal(readFileSync('web/index.html','utf8'),page)
  for(let run=0;run<2;run++){
    const sync=syncCard()
    assert.equal(sync.status,0,sync.stderr)
    assert.equal(readFileSync('web/index.html','utf8'),page.replaceAll(cardURL(image),cardURL(changed)))
  }
  writeFileSync('assets/social-preview.png',image)
  writeFileSync('brightwickcore/model.blood', 'one')
  writeFileSync('blood', `#!/bin/sh
echo build >> builds
for output do :; done
cat brightwickcore/model.blood > "$output"
! grep -q broken "$output"
`, {mode:0o755})
  process.env.PATH = root + ':' + process.env.PATH
  const {prepare, prepareVercel} = await import(moduleURL)
  const output = () => readFileSync('web/brightwick.wasm','utf8')
  await Promise.all([prepare(),prepare(),prepare()])
  await prepare()
  assert.equal(output(), 'one')
  assert.equal(readFileSync('builds','utf8'), 'build\n')
  mkdirSync('deploy')
  writeFileSync('deploy/brightwick.wasm', output())
  writeFileSync('deploy/brightwick.inputs', readFileSync('.blood/brightwick.inputs'))
  rmSync('web/brightwick.wasm')
  prepareVercel()
  assert.deepEqual(readFileSync('web/social-preview.png'),image,'release includes the tracked card')
  assert.equal(output(), 'one')
  writeFileSync('deploy/brightwick.wasm', 'wrong')
  assert.throws(() => prepareVercel(), /refresh-wasm/)
  writeFileSync('deploy/brightwick.wasm', 'one')
  writeFileSync('brightwickcore/model.blood', 'broken')
  assert.throws(() => prepareVercel(), /refresh-wasm/)
  await assert.rejects(prepare())
  assert.equal(output(), 'one')
  writeFileSync('brightwickcore/model.blood', 'two')
  await prepare()
  assert.equal(output(), 'two')
  writeFileSync('web/brightwick.wasm', 'stale')
  await prepare()
  assert.equal(output(), 'two')
} finally {
  process.chdir(cwd)
  rmSync(root, {recursive:true,force:true})
}

const mock = `import {readFileSync} from 'node:fs'
globalThis.fetch = async url => new Response(readFileSync('web/' + new URL(url).pathname.slice(1)))`
for (const flag of ['--plain','--quiet','--json']) {
  const result = spawnSync(process.execPath, ['--import','data:text/javascript,'+encodeURIComponent(mock),'scripts/brightwick-url.mjs',flag], {encoding:'utf8'})
  assert.equal(result.status, 0, result.stderr)
  if (flag === '--plain') {
    assert.match(result.stdout, /Local +http:\/\/127.0.0.1:3002/)
    assert.doesNotMatch(result.stdout, /[^\x00-\x7f]/)
  }
  if (flag === '--quiet') assert.equal(result.stdout, '')
  if (flag === '--json') assert.equal(JSON.parse(result.stdout).Local, 'http://127.0.0.1:3002')
}

const invalid = spawnSync(process.execPath, ['--import','data:text/javascript,'+encodeURIComponent("globalThis.fetch = async () => new Response('stale')"),'scripts/brightwick-url.mjs','--json'], {encoding:'utf8'})
assert.equal(invalid.status, 3)
assert.deepEqual(JSON.parse(invalid.stdout), {})
for (const flag of ['--json','--quiet','--plain']) {
  const result = spawnSync(process.execPath, ['scripts/prepare.mjs','--force','--dry-run',flag], {encoding:'utf8'})
  assert.equal(result.status, 0, result.stderr)
  if (flag === '--json') assert.equal(JSON.parse(result.stdout).status, 'would build')
  if (flag === '--quiet') assert.equal(result.stdout, '')
  if (flag === '--plain') assert.equal(result.stdout, 'web/brightwick.wasm would build\n')
}

// A 200 or a matching title alone does not prove a proxy has the new assets.
const {verifyRelease}=await import('../scripts/verify-live.mjs')
const files=new Map([['index.html',Buffer.from('new')],['brightwick.wasm',Buffer.from('fresh')]])
const urls=[]
assert.equal(await verifyRelease(homepage,files,url=>{
  urls.push(String(url))
  return new Response(String(url)===homepage?'new':'fresh')
}),2)
assert.deepEqual(urls,[homepage,homepage+'brightwick.wasm'])
await assert.rejects(verifyRelease(homepage,files,()=>new Response('new')),/brightwick.wasm/)
await assert.rejects(verifyRelease(homepage,files,()=>new Response('new',{status:404})),/404/)
