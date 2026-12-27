import assert from 'node:assert/strict'
import {stickVector,renderRatio} from '../web/runtime.js'
assert.deepEqual(stickVector(2,-2,40),[0,0])
assert.deepEqual(stickVector(0,-100,40),[0,-1])
assert.ok(Math.abs(Math.hypot(...stickVector(100,100,40))-1)<1e-7)
assert.ok(stickVector(22,0,40)[0]>.4 && stickVector(22,0,40)[0]<.6)
for(const [w,h] of [[390,844],[844,390],[430,932],[1024,1366]]){
  const scale=renderRatio(w,h,3,true,0)
  assert.ok(scale>=1 && scale<=2 && w*h*scale**2<=1400001)
  assert.ok(renderRatio(w,h,3,true,5)<scale)
}
assert.equal(renderRatio(1920,1080,2,false,0),2)
