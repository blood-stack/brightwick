import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {owner} from '../web/runtime.js'

const game=await owner(readFileSync(new URL('../web/brightwick.wasm',import.meta.url)))

function bounds({vertices,indices}){
  const data=new DataView(vertices.buffer,vertices.byteOffset,vertices.length)
  const box={x:[Infinity,-Infinity],y:[Infinity,-Infinity],z:[Infinity,-Infinity]}
  for(let i=0;i<vertices.length;i+=36){
    for(const [axis,at] of [['x',0],['y',4],['z',8]]){
      const value=data.getFloat32(i+at,true)
      if(value<box[axis][0])box[axis][0]=value
      if(value>box[axis][1])box[axis][1]=value
    }
  }
  assert.ok(indices.length%3===0,'Triangles come in threes')
  assert.ok(Array.from(indices).every(index=>index*36<vertices.length),'Indices stay inside the mesh')
  return box
}

const kinds=[0,1,2,3,4]
for(const kind of kinds)assert.ok(game.model('canoe',kind).indices.length,`Canoe kind ${kind} needs a mesh`)
assert.throws(()=>game.model('canoe',5),/Unknown model/,'Family 14 stops after kind 4')

const hull=bounds(game.model('canoe',0))
assert.ok(hull.x[0]>=-0.38&&hull.x[1]<=0.38,'Hull stays 0.75 wide')
assert.ok(hull.y[0]>=-0.17&&hull.y[1]<=0.5,'Hull stays 0.32 deep with its rim inside 0.5')
assert.ok(hull.z[0]>=-1.0&&hull.z[1]<=1.0,'Hull stays 2.0 long with the bow at +z')

const paddle=bounds(game.model('canoe',1))
assert.ok(paddle.z[0]>=-0.001&&paddle.z[1]<=0.96,'The paddle runs from the grip at the origin to its blade')

for(const kind of [2,3]){
  const jacket=bounds(game.model('canoe',kind))
  assert.ok(Math.max(Math.abs(jacket.x[0]),Math.abs(jacket.x[1]))<=0.26,'Jacket stays 0.26 across the torso')
  assert.ok(Math.max(Math.abs(jacket.z[0]),Math.abs(jacket.z[1]))<=0.26,'Jacket stays 0.26 along the torso')
  assert.ok(jacket.y[1]>jacket.y[0],'Jacket sits above the waist')
}

console.log('🛶 Canoe models passed')
