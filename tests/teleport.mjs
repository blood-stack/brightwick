import assert from 'node:assert/strict'
import {passage} from '../web/estate.js'
import {destinations,search} from '../web/teleport.js'
assert.deepEqual([...new Set(destinations.map(d=>d.room))].sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i))
assert.deepEqual(search('mine').map(d=>d.floor),[0,1,2])
for(const [text,room] of [['tlrs',3],['taylors',3],['STAr Lke',8],['kitchen',2],['bath',17],['obsrv',14],['beech',16],['pool',6],['Green House',1]]){
  assert.equal(search(text)[0]?.room,room,text)
}
assert.equal(search('   ').length,20)
assert.deepEqual(search('xyzzy'),[])
console.log('All 18 areas, mine levels and fuzzy search')
assert.deepEqual(passage(2,4.4,2.8),{room:11,verb:'Living room'})
for(const term of ['living room','drawing room']){
  assert.equal(search(term)[0].room,11)
  assert.equal(search(term)[0].name,'Living room')
}
