import {modelAt} from './scene.js'

export function unpack(bytes,image){
  let offset=0
  const meshes=[]
  for(let i=0;i<2;i++){
    const [nv,ni]=new Uint32Array(bytes,offset,2)
    offset+=8
    const vertices=new Uint8Array(bytes,offset,nv*36)
    offset+=vertices.length
    const indices=new Uint32Array(bytes,offset,ni)
    offset+=indices.byteLength
    if(!nv || !ni || ni%3 || indices.some(n=>n>=nv)) throw Error('Invalid camp model')
    meshes.push({vertices,indices,image})
  }
  if(offset!==bytes.byteLength) throw Error('Unexpected camp model size')
  return meshes
}

export async function campDetail(){
  const image=new Image()
  image.src=new URL('./camp-detail.jpg',import.meta.url)
  const [response]=await Promise.all([fetch(new URL('./camp-detail.bin',import.meta.url)),image.decode()])
  if(!response.ok) throw Error('Camp models unavailable ('+response.status+')')
  return unpack(await response.arrayBuffer(),image)
}

export function hearth(original,logs,models,x){
  if(!models) return [modelAt(original,x,.025,-6)]
  return [modelAt(models[0],x,.204,-6,.96),modelAt(logs,x,.08,-6,.89,-.34),modelAt(models[1],x+.89,.025,-5.78,1.18,-.45)]
}
