import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {owner} from '../web/runtime.js'
import {open} from '../web/bath-time.js'

const wasm=readFileSync(new URL('../web/brightwick.wasm',import.meta.url))
const game=await owner(wasm)
const town=await owner(wasm)
town.arrange(15,[])
town.select(2)
const reference=town.frame([0,0,0,0,1.6,1.27,0,6],0,1)
for(const room of [2,12,7])game.arrange(room,[])
game.arrange(17,[],[0,0,0,0],0,1)
const base=game.frame([0,0,0,0,1.6,1.27,0,8],0,1)

function vertices(f,id,j){
  const row=32+id*24+j*4
  const indices=f.indices.subarray(f.scene[row],f.scene[row]+f.scene[row+1])
  const bytes=f.vertices.slice(Math.min(...indices)*36,(Math.max(...indices)+1)*36)
  return new Float32Array(bytes.buffer)
}
function joint(f,id,j){
  const k=(f.scene[34]+id*6+j)*16
  return f.instances.subarray(k,k+16)
}
function transform(m,x,y,z){
  return [0,1,2].map(i=>m[i]*x+m[i+4]*y+m[i+8]*z+m[i+12])
}

// Compare the bare crown to the height of the town hat, keeping cheeks and eyes intact.
const face=vertices(base,2,1),dressed=vertices(reference,2,1)
assert.ok(dressed.length>face.length)
const top=mesh=>Math.max(...mesh.filter((_,i)=>i%9===1))
assert.ok(top(face)>top(dressed)-.055 && top(face)<top(dressed),'Round crown fills the space under the hat')
function profileMesh(f){return f===reference?dressed.subarray(0,face.length):face}
function profile(f,aspect){
  const m=joint(f,2,1),mesh=profileMesh(f)
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
  for(let i=0;i<face.length;i+=9){
    const world=transform(m,mesh[i],mesh[i+1],mesh[i+2])
    const [x,y]=transform(f.camera,...world)
    x0=Math.min(x0,x); x1=Math.max(x1,x)
    y0=Math.min(y0,y); y1=Math.max(y1,y)
  }
  if(f!==reference){
    const eye=transform(f.camera,...transform(m,.101,.564,.270))[1]
    const height=(eye-y0)/(y1-y0)
    assert.ok(height>.25 && height<.55,'Eyes clear the chin: '+height)
  }
  return (y1-y0)/((x1-x0)*aspect)
}
const target=profile(reference,1.6)
let ms=0
const root={children:[{style:{}},{style:{}},{style:{}}]}
const bath=open({root,leader:2,elapsed:()=>ms,model:game.model})
function sample(t,w=390,h=844){
  ms=t
  const f={...base,camera:base.camera.slice()}
  bath.view(f,w,h)
  return f
}
for(const [w,h] of [[1280,720],[390,844],[568,320]]){
  for(const t of [5000,11000,17500,21000,22000]){
    const ratio=profile(sample(t,w,h),w/h)
    assert.ok(Math.abs(ratio/target-1)<.05,`Filippe at ${t} ms: ${ratio.toFixed(3)} vs town ${target.toFixed(3)}`)
  }
}

// The rolled lip and water in bathroom.blood form two concentric ellipses.
const feet=[2,3].flatMap(id=>[4,5].map(j=>({id,j,mesh:vertices(base,id,j)})))
for(let t=0;t<=22000;t+=10){
  const f=sample(t)
  for(const id of [2,3]){
    const m=joint(f,id,1)
    for(const a of [0,4,8])assert.ok(Math.abs(Math.hypot(m[a],m[a+1],m[a+2])-1)<1e-5,'Rigid head at '+t)
  }
  if((t>3000 && t<13000) || t>15000)continue
  for(const {id,j,mesh} of feet){
    const m=joint(f,id,j)
    for(let i=0;i<mesh.length;i+=9){
      const [x,y,z]=transform(m,mesh[i],mesh[i+1],mesh[i+2])
      assert.ok(y>=0,'Foot above floor at '+t)
      if((x/1.725)**2+((z+.65)/.89)**2<=1 && (x/1.575)**2+((z+.65)/.745)**2>=1)
        assert.ok(y>.745,`Walker ${id} clips rim at ${t} ms`)
    }
  }
}
console.log('Filippe matches town proportions and both plush walkers clear the rim')
