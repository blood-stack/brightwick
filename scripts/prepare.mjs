// Shared by pnpm build, preview startup and the persistent Wasm endpoint.
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {parseArgs, promisify} from 'node:util'

const output = 'web/brightwick.wasm'
const stamp = '.blood/brightwick.inputs'
const publishCard = () => copyFileSync('assets/social-preview.png','web/social-preview.png')
const run = promisify(execFile)
let pending

function fingerprint() {
  const files = ['workspace.blood','package.lock','package.json']
  for (const dir of ['brightwickcore','brightwicknative']) {
    for (const name of readdirSync(dir).sort()) if (name.endsWith('.blood')) files.push(dir+'/'+name)
  }
  const hash = createHash('sha256')
  for (const file of files) hash.update(file).update('\0').update(readFileSync(file)).update('\0')
  return hash.digest('hex')
}

function signature(inputs, file = output) {
  return inputs + ':' + createHash('sha256').update(readFileSync(file)).digest('hex')
}

export function prepareVercel(dryRun = false) {
  const release = 'deploy/brightwick.wasm'
  if (readFileSync('deploy/brightwick.inputs','utf8') !== signature(fingerprint(), release))
    throw new Error('Stale Wasm release. Run pnpm refresh-wasm and commit deploy/.')
  if (dryRun) return 'verified'
  copyFileSync(release, output)
  publishCard()
  return 'installed'
}

async function build(force, dryRun) {
  let inputs = fingerprint()
  if (!force && existsSync(output) && existsSync(stamp) && readFileSync(stamp,'utf8') === signature(inputs)) return 'current'
  if (dryRun) return 'would build'
  mkdirSync('.blood', {recursive:true})
  const temp = '.blood/brightwick-' + process.pid + '.wasm'
  try {
    for (;;) {
      await run('blood', ['build','brightwicknative','--release','--target','wasm32-unknown-unknown','--emit','cdylib','-o',temp], {
        env: {...process.env, PATH: process.env.PATH + ':' + homedir() + '/.blood/bin',
          BLOOD_WASM_LD: process.env.BLOOD_WASM_LD || 'wasm-ld-19'}
      })
      // A save during compilation must not mark mixed inputs as current.
      const latest = fingerprint()
      if (latest === inputs) break
      inputs = latest
    }
    renameSync(temp, output)
    writeFileSync(stamp, signature(inputs))
    return 'built'
  } finally {
    rmSync(temp, {force:true})
  }
}

export function prepare(force = false, dryRun = false) {
  return pending ??= build(force, dryRun).finally(() => { pending = undefined })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let flags
  try {
    flags = parseArgs({options:{
      help:{type:'boolean',short:'h'}, force:{type:'boolean'}, vercel:{type:'boolean'}, 'dry-run':{type:'boolean'},
      quiet:{type:'boolean'}, plain:{type:'boolean'}, json:{type:'boolean'}
    }}).values
    if (flags.force && flags.vercel) throw new Error('Choose --force or --vercel')
  } catch (error) {
    console.error(error.message)
    process.exit(2)
  }
  if (flags.help) {
    console.log('Usage: node scripts/prepare.mjs [--force | --vercel] [--dry-run] [--plain | --json | --quiet]\nBuild changed Wasm inputs. Use --vercel to verify and install deploy/, --force to rebuild or --dry-run to preview.')
  } else {
    try {
      const status = flags.vercel ? prepareVercel(flags['dry-run']) : await prepare(flags.force, flags['dry-run'])
      if (!flags.vercel && !flags['dry-run']) publishCard()
      if (!flags.quiet) console.log(flags.json ? JSON.stringify({status,output}) : (flags.plain ? '' : '🧱 ') + output + ' ' + status)
    } catch (error) {
      console.error((flags.plain ? '' : '❌ ') + (flags.vercel ? 'Brightwick release verification failed.' : 'Brightwick build failed. Check blood and wasm-ld-19.'), error.stderr || error.message)
      process.exitCode = 3
    }
  }
}
