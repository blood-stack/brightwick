#!/usr/bin/env node
// Probe the persistent game on each available network. Try brightwick-url --json.
import {readFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
import {tailnetIPv4, wifiUrl} from './serve.mjs'

let flags
try {
  flags = parseArgs({options:{
    help:{type:'boolean',short:'h'}, plain:{type:'boolean'}, json:{type:'boolean'}, quiet:{type:'boolean'}
  }}).values
} catch (error) {
  console.error(error.message)
  process.exit(2)
}
if (flags.help) {
  console.log(`Usage: brightwick-url [--plain | --json | --quiet]
Check Brightwick on port 3002. Show working local, Wi-Fi and Tailscale URLs.
--plain  ASCII labels    --json  URL map    --quiet  Check only
Example: brightwick-url --json`)
  process.exit(0)
}

const port = 3002
const tail = tailnetIPv4()
const links = [
  ['Local','🌐','http://127.0.0.1:' + port],
  ['Wi-Fi','📶',wifiUrl('0.0.0.0', port)],
  ['Tailscale','📱',tail && 'http://' + tail + ':' + port]
].filter(([, ,url]) => url)
const urls = {}
const checks = await Promise.all(links.map(async ([,,url]) => {
  try {
    const signal = AbortSignal.timeout(30000)
    for (const file of ['index.html','brightwick.wasm']) {
      const reply = await fetch(url+'/'+file, {signal, redirect:'error'})
      if (!reply.ok || !Buffer.from(await reply.arrayBuffer()).equals(readFileSync(new URL('../web/'+file,import.meta.url)))) return false
    }
    return true
  } catch {
    return false
  }
}))
for (const [i,[label,icon,url]] of links.entries()) {
  if (!checks[i]) {
    process.exitCode = 3
    if (!flags.quiet) console.error((flags.plain ? '' : '⚠️ ') + label + ' unavailable or stale. Check brightwick.service and network access.')
    continue
  }
  urls[label] = url
  if (!flags.quiet && !flags.json) console.log((flags.plain ? '' : icon+' ') + label.padEnd(9),url)
}
if (flags.json && !flags.quiet) console.log(JSON.stringify(urls))
