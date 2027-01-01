// The virtual 4096² cloth shares seven high-detail pages across all four walkers.
// Layer zero is a complete low-resolution fallback, including wrap gutters.
export const side=528, slots=8
const blocks=264*264, resolution=96

export function decode(table,indices){
  if(table.byteLength!==8192 || indices.byteLength!==blocks)throw Error('Invalid fleece block size')
  const words=new Uint32Array(table.buffer,table.byteOffset,2048)
  const a=new Uint32Array(side*side),b=new Uint32Array(side*side)
  for(let i=0;i<indices.length;i++){
    const p=2*(i%264)+2*side*Math.floor(i/264),k=indices[i]*8
    a[p]=words[k]; b[p]=words[k+1]
    a[p+1]=words[k+2]; b[p+1]=words[k+3]
    a[p+side]=words[k+4]; b[p+side]=words[k+5]
    a[p+side+1]=words[k+6]; b[p+side+1]=words[k+7]
  }
  return [new Uint8Array(a.buffer),new Uint8Array(b.buffer)]
}

export function priorities(pixels,resident=new Map()){
  const counts=new Uint16Array(64)
  for(const id of pixels)if(id>0 && id<=64)counts[id-1]++
  for(const id of resident.keys())if(counts[id])counts[id]+=10
  return Array.from(counts.keys()).filter(i=>counts[i]).sort((a,b)=>counts[b]-counts[a]).slice(0,slots-1)
}

// One projection for feedback and shading. A smooth, object-locked warp and
// a different phase per garment break up repeated stitches without UV drift.
export const projection=`
float yarnHash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 yarnUV(vec3 p,int style){
  vec2 st=vec2(p.x+.65*p.z,p.y-.24*p.z)*.72;
  vec2 cell=floor(st*4.),f=smoothstep(vec2(0.),vec2(1.),fract(st*4.));
  float drift=mix(mix(yarnHash(cell),yarnHash(cell+vec2(1,0)),f.x),
                  mix(yarnHash(cell+vec2(0,1)),yarnHash(cell+1.),f.x),f.y);
  st+=.024*vec2(drift,-drift);
  return st+.008*sin(st.yx*vec2(12.,17.)+float(style))+fract(float(style)*vec2(.61803,.41421));
}
`
const feedback=`#version 300 es
precision highp float;
flat in int textile;
in vec3 restPoint;
out vec4 pixel;
${projection}
void main(){
  vec2 uv=yarnUV(restPoint,textile);
  ivec2 p=ivec2(floor(fract(uv)*8.));
  pixel=vec4(textile<0 ? 0. : float(1+p.x+8*p.y)/255.,0.,0.,1.);
}`

export function clothStream(gl,main,program,vertex){
  const target=gl.TEXTURE_2D_ARRAY, maps=[null,null]
  const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic')
  const ready=gl.getUniformLocation(main,'yarnReady'),lookup=gl.getUniformLocation(main,'yarnPages[0]')
  const pages=new Float32Array(128),resident=new Map(),bundles=new Map()
  const abort=new AbortController()
  let table,loading,allocated=0,failed=false,requested=[],last=-Infinity,pass
  const stats={bytes:0,textureBytes:0,pages:0,feedback:0}
  function bind(i){
    gl.activeTexture(gl.TEXTURE7+i)
    gl.bindTexture(target,maps[i])
  }
  function allocate(n){
    const size=n===0?1:side
    maps.forEach((_,i)=>{
      if(maps[i])gl.deleteTexture(maps[i])
      maps[i]=gl.createTexture()
      bind(i)
      gl.texImage3D(target,0,gl.RGBA8,size,size,n||1,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,n?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
      gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      if(anisotropy)gl.texParameterf(target,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))
    })
    gl.activeTexture(gl.TEXTURE1)
    allocated=n
    resident.clear()
    pages.fill(0)
    stats.pages=0
    stats.textureBytes=n?Math.ceil(n*size*size*8*4/3):8
  }
  allocate(0)
  function install(layer,indices){
    decode(table,indices).forEach((data,i)=>{
      bind(i)
      gl.texSubImage3D(target,0,0,0,layer,side,side,1,gl.RGBA,gl.UNSIGNED_BYTE,data)
      gl.generateMipmap(target)
    })
    gl.activeTexture(gl.TEXTURE1)
  }
  async function load(name,size){
    const response=await fetch(new URL('./pbr-'+name+'.bin',import.meta.url),{signal:abort.signal})
    if(!response.ok)throw Error('Missing '+name)
    const bytes=new Uint8Array(await response.arrayBuffer())
    if(bytes.length!==size)throw Error('Invalid size for '+name)
    stats.bytes+=bytes.length
    return bytes
  }
  let tail
  function preload(){
    loading??=load('fleece',8192+blocks).then(bytes=>{
      table=bytes.subarray(0,8192)
      tail=bytes.subarray(8192)
    }).catch(error=>{
      failed=true
      if(!abort.signal.aborted)console.warn('Using procedural cloth',error)
    })
    return loading
  }
  function update(seconds){
    for(const [id,r] of resident){
      if(seconds<r.start)r.start=seconds
      pages[2*id+1]=Math.min(1,Math.max(0,(seconds-r.start)*4))
    }
    const next=requested.find(id=>!resident.has(id) && bundles.get(id>>2)!==false)
    if(next===undefined)return
    const index=next>>2
    if(!bundles.has(index)){
      bundles.set(index,null)
      load('yarn-'+index,4*blocks).then(bytes=>{
        if(!abort.signal.aborted)bundles.set(index,bytes)
      }).catch(error=>{
        bundles.set(index,false)
        if(!abort.signal.aborted)console.warn('Using coarse cloth page',error)
      })
      return
    }
    const bytes=bundles.get(index)
    if(!bytes)return
    let layer=resident.size+1
    if(layer===slots){
      const evicted=[...resident.keys()].find(id=>!requested.includes(id))
      layer=resident.get(evicted).layer
      resident.delete(evicted)
      pages[2*evicted]=pages[2*evicted+1]=0
    }
    const i=(next%4)*blocks
    install(layer,bytes.subarray(i,i+blocks))
    resident.set(next,{layer,start:seconds})
    pages[2*next]=layer
    stats.pages=resident.size
  }
  function begin(wardrobe,level,seconds,camera,portrait){
    const active=wardrobe!==0 && [0,1,2,3].some(id=>{
      const slot=(wardrobe>>(14+4*id))&15
      return slot>=1 && slot<=5 && (id<2 || !(wardrobe&12288))
    })
    // Skip scan traffic at walking distance. Use hysteresis near the zoom threshold.
    const pixels=Math.hypot(camera[0],camera[8])*gl.drawingBufferWidth*.5
    const close=portrait || pixels>(allocated?100:130)
    if(active && close && level<5 && !failed)preload()
    const n=active && close && tail && level<5 ? (level<3 && pixels>=125?slots:1) : 0
    const changed=n!==allocated
    if(changed){
      allocate(n)
      if(n)install(0,tail)
      requested=[]
      last=-Infinity
    }
    if(n>1)update(seconds)
    gl.uniform1i(ready,n>0?1:0)
    if(n>0)gl.uniform2fv(lookup,pages)
    return changed
  }
  // A small depth-tested ID buffer lets the GPU discard occluded and offscreen
  // fabric requests. Read it asynchronously and keep the coarse image until ready.
  function visibility(data,offset,first,count,seconds,indices){
    if(allocated<=1)return false
    if(!pass){
      const shader=program(gl,vertex,feedback),fb=gl.createFramebuffer()
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
      const buffers=[gl.createRenderbuffer(),gl.createRenderbuffer()]
      buffers.forEach((buffer,i)=>{
        gl.bindRenderbuffer(gl.RENDERBUFFER,buffer)
        gl.renderbufferStorage(gl.RENDERBUFFER,i?gl.DEPTH_COMPONENT16:gl.RGBA8,resolution,resolution)
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,i?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,buffer)
      })
      const pbo=gl.createBuffer(),pixels=new Uint8Array(resolution*resolution*4)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,pbo)
      gl.bufferData(gl.PIXEL_PACK_BUFFER,pixels.byteLength,gl.STREAM_COPY)
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
      gl.bindFramebuffer(gl.FRAMEBUFFER,null)
      const at=name=>gl.getUniformLocation(shader,name)
      pass={shader,fb,buffers,pbo,pixels,proxy:gl.createBuffer(),wear:at('fittedLooks'),joints:at('joints[0]'),camera:at('camera')}
    }
    const p=pass
    if(p.fence){
      const status=gl.clientWaitSync(p.fence,0,0)
      if(status===gl.TIMEOUT_EXPIRED)return false
      gl.deleteSync(p.fence)
      p.fence=null
      if(status!==gl.WAIT_FAILED){
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,p.pbo)
        gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,p.pixels)
        gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
        requested=priorities(p.pixels.filter((_,i)=>i%4===0),resident)
      }
    }
    if(seconds>=last && seconds-last<.8)return false
    // The dominant pages are stable during an orbit. Avoid replacing a visible
    // page just because one pixel at the edge crossed a tile boundary.
    if(p.worn===data.wardrobe && p.zoom===data.camera[0] && p.yaw===data.camera[8] &&
       p.x===data.camera[12] && p.y===data.camera[13] && seconds>=last && seconds-last<2)return false
    p.worn=data.wardrobe
    p.zoom=data.camera[0]
    p.yaw=data.camera[8]
    p.x=data.camera[12]
    p.y=data.camera[13]
    last=seconds
    gl.bindFramebuffer(gl.FRAMEBUFFER,p.fb)
    gl.viewport(0,0,resolution,resolution)
    gl.clearBufferfv(gl.COLOR,0,new Float32Array(4))
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(p.shader)
    gl.uniformMatrix4fv(p.camera,false,data.camera)
    gl.uniformMatrix4fv(p.joints,false,data.instances,offset,24*16)
    gl.uniform1i(p.wear,data.wardrobe)
    // A sparse copy of the actual garment triangles supplies visibility IDs.
    // Keep body, face and scenery out of the extra draw and its index buffer.
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,p.proxy)
    if(p.revision!==data.revision || p.first!==first || p.count!==count){
      const samples=[]
      for(let i=first;i<first+count;i+=18){
        const a=data.indices[i],tile=data.vertices[a*36+35]
        if(tile>=1 && tile<=4)samples.push(a,data.indices[i+1],data.indices[i+2])
      }
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(samples),gl.STATIC_DRAW)
      p.revision=data.revision
      p.first=first
      p.count=count
      p.length=samples.length
    }
    gl.drawElements(gl.TRIANGLES,p.length,gl.UNSIGNED_INT,0)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,p.pbo)
    gl.readPixels(0,0,resolution,resolution,gl.RGBA,gl.UNSIGNED_BYTE,0)
    p.fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight)
    gl.useProgram(main)
    stats.feedback++
    return p.length/3
  }
  function dispose(){
    abort.abort()
    bundles.clear()
    maps.forEach(t=>gl.deleteTexture(t))
    if(!pass)return
    if(pass.fence)gl.deleteSync(pass.fence)
    gl.deleteProgram(pass.shader)
    gl.deleteFramebuffer(pass.fb)
    gl.deleteBuffer(pass.pbo)
    gl.deleteBuffer(pass.proxy)
    pass.buffers.forEach(b=>gl.deleteRenderbuffer(b))
  }
  return {begin,visibility,dispose,stats,preload}
}
