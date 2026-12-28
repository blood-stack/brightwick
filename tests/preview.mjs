import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const cli = (...args) => spawnSync(process.execPath, ['scripts/brightwick-url.mjs', ...args], {encoding:'utf8'})
assert.match(cli('--help').stdout, /Usage: brightwick-url/)
assert.equal(cli('--bogus').status, 2)

const root = mkdtempSync(join(tmpdir(), 'brightwick-'))
const cwd = process.cwd()
const moduleURL = pathToFileURL('scripts/prepare.mjs')
try {
  process.chdir(root)
  for (const dir of ['brightwicknative','brightwickcore','web']) mkdirSync(dir)
  for (const path of ['workspace.blood','package.json','package.lock']) writeFileSync(path, '')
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
