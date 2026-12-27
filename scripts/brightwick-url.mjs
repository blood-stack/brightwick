#!/usr/bin/env node
import {tailnetIPv4, wifiUrl} from './serve.mjs'

const port = 3002
const local = `http://127.0.0.1:${port}`
const plain = process.argv.includes('--plain')
try {
  const reply = await fetch(local, {signal: AbortSignal.timeout(3000)})
  if (!reply.ok || !(await reply.text()).includes('<title>Brightwick')) throw Error()
} catch {
  console.error(plain ? 'Brightwick unavailable' : '⚠️ Brightwick unavailable')
  console.error('systemctl --user status brightwick.service')
  process.exit(1)
}
const wifi = wifiUrl('0.0.0.0', port)
const tail = tailnetIPv4()
console.log(plain ? 'Local' : '🌐 Local', local)
if (wifi) console.log(plain ? 'Wi-Fi' : '📶 Wi-Fi', wifi)
if (tail) console.log(plain ? 'Tailscale' : '📱 Tailscale', `http://${tail}:${port}`)
