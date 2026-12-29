import assert from 'node:assert/strict'
import {atlas} from '../web/atlas.js'

// Trace pattern coverage without a browser or a native Canvas dependency.
function paint(){
  const cells=[], eyes=[], labels=[], stack=[]
  let x=0,y=0,curves=0
  globalThis.Path2D=class {}
  globalThis.document={createElement(){
    const ctx=new Proxy({
      ellipse(cx,cy,rx,ry){
        if(x===1792 && y===768) eyes.push([rx,ry,this.fillStyle])
      },
      save(){stack.push([x,y])},
      restore(){[x,y]=stack.pop()},
      translate(dx,dy){x+=dx;y+=dy},
      createPattern(tile,repeat){
        assert.equal(repeat,'repeat')
        assert.equal(tile.width,8)
        return {pitch:tile.height}
      },
      quadraticCurveTo(){curves++},
      fillRect(left,top,w,h){
        if(this.fillStyle.pitch) cells.push([x+left,y+top,w,h,this.fillStyle.pitch,curves])
      },
      fillText(text){labels.push(text)},
      createLinearGradient(){return {addColorStop(){}}},
      createRadialGradient(){return {addColorStop(){}}}
    },{get:(obj,key)=>obj[key]??(()=>{})})
    return {getContext:()=>ctx}
  }}
  const canvas=atlas()
  assert.deepEqual([canvas.width,canvas.height],[2048,1024])
  assert.deepEqual(labels,['THE','POETS','BUILD-A-BEAR','EST. 1997'])
  assert.deepEqual(eyes,[],'Filippe’s modeled eyes have no painted duplicates')
  assert.equal(stack.length,0)
  return cells
}
const cells=paint()
assert.deepEqual(cells,[
  [512,0,512,512,20,2], [1024,0,512,512,20,4],
  [1536,0,512,512,80,6], [0,512,512,512,40,8]
])
assert.deepEqual(paint(),cells)
console.log('Four repeating knits cover only garment cells, with pitch matched to the mesh')
