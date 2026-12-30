import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {releases,visit,notes} from '../web/whats-new.js'

const versions=releases.map(([version])=>version)
const [latest,previous,older]=versions
const values=new Map()
const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)}
const key='brightwick:last-opened:solo'
assert.deepEqual(visit(undefined,storage),{recent:true,count:3})
assert.equal(values.get(key),latest)
assert.deepEqual(visit(undefined,storage),{recent:false,count:0})
for(const [index,version] of versions.entries()){
  values.set(key,version)
  assert.deepEqual(visit(undefined,storage),{recent:false,count:index})
  assert.equal(values.get(key),latest)
}
values.set(key,older)
assert.equal(visit(0,storage).recent,true)
assert.equal(visit(1,storage).recent,true)
assert.equal(visit(undefined,storage).count,2)
assert.equal(visit(0,storage).count,0)
for(const marker of ['bad','',previous+'oops','999.0.0']){
  values.set(key,marker)
  assert.deepEqual(visit(undefined,storage),{recent:true,count:3})
  assert.equal(values.get(key),marker==='999.0.0'?marker:latest)
}
assert.equal(visit(undefined,{getItem(){throw Error('denied')}}).recent,true)
assert.equal(visit(undefined,{getItem:()=>previous,setItem(){throw Error('quota')}}).count,1)
for(const [recent,count,label,shown] of [
  [true,3,'Recent highlights',3],[false,0,'Latest release',1],
  [false,2,'Since your last visit',2],[false,versions.length-1,'Since your last visit',versions.length-1]
]){
  const html=notes(recent,count)
  assert.ok(html.includes(label))
  const displayed=html.split('<details>')[0]
  const listed=text=>[...text.matchAll(/<small>v([\d.]+)<\/small>/g)].map(m=>m[1])
  assert.deepEqual(listed(displayed),versions.slice(0,shown))
  assert.deepEqual(listed(html),versions)
}
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
assert.equal(read('../web/index.html').match(/<title>Brightwick ([\d.]+)/)[1],latest)
assert.deepEqual(versions,[...read('../CHANGELOG.md').matchAll(/^## v([\d.]+)$/gm)].map(m=>m[1]))
assert.equal(new Set(versions).size,versions.length)
assert.deepEqual([...versions].sort((a,b)=>b.localeCompare(a,'en',{numeric:true})),versions)
for(const [,title,tip] of releases) assert.ok(title && tip)
