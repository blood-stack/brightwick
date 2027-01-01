// A sight line belongs to the current rendered pose. Use the same orthographic
// transform as the vertex shader, including the near plane of a close-up.
function project(out,camera,model,k){
  for(let d=0;d<3;d++){
    for(let j=0;j<16;j+=4){
      out[j+d]=camera[d]*model[k+j]+camera[d+4]*model[k+j+1]+camera[d+8]*model[k+j+2]
    }
    out[12+d]+=camera[12+d]
  }
}
const axis=(m,d,x,y,z)=>m[d]*x+m[4+d]*y+m[8+d]*z+m[12+d]
const extent=(m,d,b)=>Math.abs(m[d])*b.w+Math.abs(m[d+4])*b.h+Math.abs(m[d+8])*b.d

function bounds(xyz,indices,start,count){
  let x=Infinity,y=Infinity,z=Infinity,X=-Infinity,Y=-Infinity,Z=-Infinity
  for(let i=start;i<start+count;i++){
    const j=indices[i]*9
    x=Math.min(x,xyz[j]);X=Math.max(X,xyz[j])
    y=Math.min(y,xyz[j+1]);Y=Math.max(Y,xyz[j+1])
    z=Math.min(z,xyz[j+2]);Z=Math.max(Z,xyz[j+2])
  }
  return {x:(x+X)/2,y:(y+Y)/2,z:(z+Z)/2,w:(X-x)/2,h:(Y-y)/2,d:(Z-z)/2}
}
const positions=v=>new Float32Array(v.buffer,v.byteOffset,v.byteLength/4)

function geometry({vertices,indices,scene,visibilityEnds,objects}){
  const xyz=positions(vertices),items=[],batches=[],actors=[]
  let start=scene[0],object=0
  for(const end of visibilityEnds??objects){
    if(!end)break
    while(objects[object] && end>objects[object])object++
    const count=scene[0]+end-start
    const box=bounds(xyz,indices,start,count)
    // Floors, paths and ground-level decals never cut away.
    if(box.y+box.h>.12)items.push({start,count,box,group:0,instance:scene[2],object})
    start+=count
  }
  for(let group=1;group<=5;group++){
    const row=group*4,start=scene[row],count=scene[row+1]
    const box=bounds(xyz,indices,start,count)
    batches.push({group,start,count,box})
  }
  for(let id=0;id<4;id++)for(let j=0;j<2;j++){
    const row=32+id*24+j*4
    actors.push({id,row,box:bounds(xyz,indices,scene[row],scene[row+1])})
  }
  return {actors,items,batches}
}

// Sample the head and torso separately. Using the actual joints handles
// reclining, seated and swimming poses as well as short plush characters.
function targets(frame,actors,m,propBounds){
  const {camera,instances,player,peer}=frame
  const mask=(frame.focusMask??(1<<player))|(peer==null?0:1<<peer)
  const points=[]
  function sample(b){
    const x=axis(m,0,b.x,b.y,b.z),y=axis(m,1,b.x,b.y,b.z)
    const z=axis(m,2,b.x,b.y,b.z)-extent(m,2,b)*.45
    if(z< -1 || z>1)return
    const w=.42*extent(m,0,b),h=.48*extent(m,1,b)
    for(const u of [x,x-w,x+w])for(const v of [y,y-h,y+h]){
      if(Math.abs(u)<=1 && Math.abs(v)<=1)points.push({x:u,y:v,z})
    }
  }
  for(const {id,row,box} of actors){
    const k=frame.scene[row+2]*16
    if(!(mask & (1<<id)) || !instances[k+15])continue
    project(m,camera,instances,k)
    sample(box)
  }
  // A carried plush has no visible walking joints. Follow the actual bag
  // transform through the scoop animation, including a co-op parent's bag.
  for(const part of frame.parts??[]){
    if(!part.child)continue
    const parent=frame.riders.indexOf(part.child)
    if(parent<0 || !(mask & (1<<parent)))continue
    project(m,camera,part.matrix,0)
    sample(propBounds(part.mesh))
  }
  return points
}

// Cull by projected bounds before testing triangles. A box alone also
// catches open gates, gaps between branches and objects behind the lens.
function blocks(item,m,points,xyz,indices){
  const {box:b,start,count}=item
  const x=axis(m,0,b.x,b.y,b.z),y=axis(m,1,b.x,b.y,b.z),z=axis(m,2,b.x,b.y,b.z)
  const w=extent(m,0,b),h=extent(m,1,b),d=extent(m,2,b)
  if(z+d< -1 || z-d>1)return false
  let candidates
  for(const p of points){
    if(Math.abs(x-p.x)<=w && Math.abs(y-p.y)<=h && z-d<p.z)(candidates??=[]).push(p)
  }
  if(!candidates)return false
  for(let i=start;i<start+count;i+=3){
    const a=9*indices[i],b=9*indices[i+1],c=9*indices[i+2]
    const ax=axis(m,0,xyz[a],xyz[a+1],xyz[a+2]),ay=axis(m,1,xyz[a],xyz[a+1],xyz[a+2])
    const bx=axis(m,0,xyz[b],xyz[b+1],xyz[b+2])-ax,by=axis(m,1,xyz[b],xyz[b+1],xyz[b+2])-ay
    const cx=axis(m,0,xyz[c],xyz[c+1],xyz[c+2])-ax,cy=axis(m,1,xyz[c],xyz[c+1],xyz[c+2])-ay
    const area=bx*cy-cx*by
    if(area<=0)continue
    for(const p of candidates){
      const u=(p.x-ax)*cy-(p.y-ay)*cx,v=bx*(p.y-ay)-by*(p.x-ax)
      if(u<0 || v<0 || u+v>area)continue
      const depth=((area-u-v)*axis(m,2,xyz[a],xyz[a+1],xyz[a+2])+
        u*axis(m,2,xyz[b],xyz[b+1],xyz[b+2])+v*axis(m,2,xyz[c],xyz[c+1],xyz[c+2]))/area
      if(depth>=-1 && depth<p.z)return true
    }
  }
  return false
}

// Story cover is attached to an activity, never a global material. The same
// chair or bed may still be a foreground obstruction during a walk.
function cover(frame,item){
  const {room,activity}=frame
  if(item.group)return item.group===5 && activity==='story'
  const id=item.object
  if(room===5)return id===2
  if(room===6)return id===1
  if(room===7)return id===1 && activity==='bedtime'
  if(room===17)return id===4 && activity==='bath'
  if(room===10)return id===1 && activity==='feast'
  if(room===8)return id>=5 && id<=8 && activity==='lake'
  return room===0 && id===7 && activity==='playground'
}

export function visibility(){
  let cache,revision,last,photo=false
  const matrix=new Float64Array(16)
  const props=new WeakMap()
  function propBounds(mesh){
    if(!props.has(mesh))props.set(mesh,bounds(positions(mesh.vertices),mesh.indices,0,mesh.indices.length))
    return props.get(mesh)
  }
  let amounts=new Map()
  return (frame,seconds,immediate=frame.reducedMotion)=>{
    const {camera,scene,instances,vertices,indices}=frame
    const dt=last==null?0:Math.max(0,seconds-last)
    last=seconds
    if(frame.photo){
      amounts.clear()
      photo=true
      return []
    }
    if(!cache || revision!==frame.revision){
      revision=frame.revision
      cache=geometry(frame)
      amounts.clear()
    }
    const step=immediate||photo?1:dt/.15
    photo=false
    const points=targets(frame,cache.actors,matrix,propBounds)
    const xyz=positions(vertices),faded=[]
    const remaining=new Map()
    function fade(key,blocked){
      const value=amounts.get(key)??0
      const next=blocked?Math.min(1,value+step):Math.max(0,value-step)
      if(!next)return
      remaining.set(key,next)
      return next===1 ? .2 : 1-.8*next
    }
    for(const item of cache.items){
      if(item.start+item.count>scene[0]+scene[1] || cover(frame,item))continue
      project(matrix,camera,instances,item.instance*16)
      const opacity=fade(item,blocks(item,matrix,points,xyz,indices))
      if(opacity)faded.push({...item,opacity})
    }
    // Culling compacts instance and joint slots on every camera move.
    // Anchor transitions to the static placement, never the compacted slot.
    for(const batch of cache.batches){
      if(cover(frame,batch))continue
      const row=batch.group*4
      for(let i=0;i<scene[row+3];i++){
        const instance=scene[row+2]+i,k=instance*16
        project(matrix,camera,instances,k)
        const hit=blocks(batch,matrix,points,xyz,indices)
        if(!hit && !amounts.size)continue
        const key=batch.group===5?'ball':batch.group+':'+instances[k+12]+':'+instances[k+14]
        const opacity=fade(key,hit)
        if(opacity)faded.push({...batch,instance,opacity})
      }
    }
    // Only free-standing, explicitly identified props participate. Carried
    // tools, quilts, the canoe and other story pieces keep their own depth.
    if(frame.parts?.length){
      const groups=new Map()
      for(const part of frame.parts){
        const key=part.obstacle
        if(!key || (frame.miningSeam!=null && key==='rock'+frame.miningSeam))continue
        if(!groups.has(key))groups.set(key,[])
        groups.get(key).push(part)
      }
      for(const [key,parts] of groups){
        const hit=parts.some(({mesh,matrix:model})=>{
          const xyz=positions(mesh.vertices)
          const item={box:propBounds(mesh),start:0,count:mesh.indices.length}
          project(matrix,camera,model,0)
          return blocks(item,matrix,points,xyz,mesh.indices)
        })
        const opacity=fade(key,hit)
        if(opacity)for(const part of parts)faded.push({part,opacity})
      }
    }
    amounts=remaining
    return faded
  }
}
