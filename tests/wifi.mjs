import assert from 'node:assert/strict'
import {wifiUrl} from '../scripts/serve.mjs'

const interfaces = {
  enp1s0: [{family:'IPv4',address:'192.0.2.5'}],
  docker0: [{family:'IPv4',address:'198.51.100.1'}],
  wlp2s0: [{family:'IPv6',address:'::1'}, {family:'IPv4',address:'192.0.2.9'}]
}
assert.equal(wifiUrl('0.0.0.0',4317,interfaces),'http://192.0.2.9:4317')
assert.equal(wifiUrl('127.0.0.1',4317,interfaces),null)
assert.equal(wifiUrl('0.0.0.0',4317,{}),null)
