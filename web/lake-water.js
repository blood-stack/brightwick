// Bloodstack's Airlock simulation by Anomaly (MIT, see LICENSE-blood.txt).
const width=320,height=136,cells=width*height,maxSplashes=10
// Airlock simulates 896 × 416 units and writes one RGBA texel per 4 × 4 units.
const nativeWidth=224,nativeHeight=104,nativeCells=nativeWidth*nativeHeight
const su=896/21,sv=416/9

export function airlock(sim){
  const count=512
  const drops=sim.blood_alloc(sim.airlock_particle_size()*count,16)
  const field=sim.blood_alloc(nativeCells*12,16)
  const pixels=sim.blood_alloc(nativeCells*4,16)
  const surface=new Uint32Array(sim.memory.buffer,pixels,nativeCells)
  const image=new Uint8Array(cells*4),rgba=new Uint32Array(image.buffer)
  const source=new Uint16Array(cells)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    source[y*width+x]=Math.floor((y+.5)*nativeHeight/height)*nativeWidth+Math.floor((x+.5)*nativeWidth/width)
  }
  let tick=-1
  return (time,impacts)=>{
    const target=Math.floor(time*30)
    if(target===tick)return null
    if(tick<0||target<tick){
      sim.airlock_pour(drops,count)
      tick=target-1
    }
    tick=Math.max(tick,target-3)
    while(tick<target){
      tick++
      const t=tick/30,lane=tick%2
      const x=-10.5+((t*.21+lane*.5)%1)*21
      const z=-9.2+lane*3.4+.4*Math.sin(t*.71+lane*1.9)
      for(const hit of impacts){
        if(Math.ceil(hit.at*30-.00001)===tick)
          sim.airlock_splash(drops,count,(hit.x+10.5)*su,(hit.z+10.5)*sv,14*hit.power)
      }
      if(tick%9===0)sim.airlock_splash(drops,count,(.9+tick*7%17*.71)*su,(.8+tick*13%15*.11)*sv,5)
      // Splash changes velocity. Advance particles before sampling this tick.
      sim.airlock_flow(drops,count,(x+10.5)*su,(z+10.5)*sv,3*su/30,0,0,t,.65)
    }
    sim.airlock_surface(drops,count,field,nativeCells*3,pixels,nativeCells*4)
    for(let i=0;i<cells;i++)rgba[i]=surface[source[i]]
    return image
  }
}

async function load(){
  const response=await fetch(new URL('./fluid.wasm',import.meta.url))
  if(!response.ok)throw Error('Lake simulation unavailable')
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer())
  return airlock(instance.exports)
}

export function lakeWater(gl,program){
  const location=name=>gl.getUniformLocation(program,name)
  const clock=location('lakeTime'),wet=location('lakeWet'),map=location('lakeMap')
  const count=location('lakeSplashCount'),points=location('lakeSplashes[0]')
  const hits=new Float32Array(maxSplashes*4)
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let started=false,simulate,texture
  return {
    draw(frame,seconds,level){
      const scene=frame.lakeWater
      const still=frame.photo || reduced?.matches || scene?.reduced
      const time=still?15:scene?.time??seconds
      gl.uniform1f(clock,time)
      const contacts=still?[]:scene?.impacts??[]
      const n=Math.min(maxSplashes,contacts.length)
      for(let i=0;i<n;i++){
        const {x,z,at,power}=contacts[contacts.length-n+i]
        hits.set([x,z,time-at,power],i*4)
      }
      gl.uniform1i(count,n)
      if(n)gl.uniform4fv(points,hits)
      if(!scene || still || level>=5){
        gl.uniform1f(wet,0)
        return
      }
      if(!started){
        started=true
        load().then(step=>simulate=step).catch(error=>console.warn('Using lake ripples only',error))
      }
      const image=simulate?.(time,contacts)
      if(image){
        const target=gl.TEXTURE_2D
        gl.activeTexture(gl.TEXTURE4)
        if(!texture){
          texture=gl.createTexture()
          gl.bindTexture(target,texture)
          gl.texStorage2D(target,1,gl.RGBA8,width,height)
          gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
          gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
          gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
          gl.uniform1i(map,4)
        }
        gl.texSubImage2D(target,0,0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,image)
        gl.activeTexture(gl.TEXTURE1)
      }
      gl.uniform1f(wet,texture?1:0)
    },
    dispose(){if(texture)gl.deleteTexture(texture);texture=null}
  }
}

export const lakeShader=`

uniform sampler2D lakeMap;
uniform float lakeTime, lakeWet;
uniform int lakeSplashCount;
uniform vec4 lakeSplashes[${maxSplashes}];

vec3 lakeNormal(vec2 p, inout vec3 water) {
  vec2 q = p + vec2(10.5, 10.5);
  vec2 wave = sin(q*vec2(2.4,5.5) + vec2(1.7,.3)*lakeTime);
  vec2 chop = cos(q.yx*vec2(6.8,9.4) + q*1.3 + lakeTime*.83 + wave.yx);
  vec2 slope = .052*wave + .028*chop;
  if(lakeWet > 0.) {
    vec4 field = textureLod(lakeMap, q/vec2(21.,9.), 0.);
    slope += (field.rg*255. - 128.)/127.*field.a*.5;
    water = mix(water, vec3(.79,.92,1.), field.a*.18);
  }
  float crest = 0.;
  for(int i=0; i<lakeSplashCount; i++) {
    vec4 hit = lakeSplashes[i];
    vec2 d = p - hit.xy;
    float r = length(d), age = hit.z;
    float front = r - (.1 + 2.2*age) + .03*age*(chop.x + chop.y);
    float strength = hit.w*(1. - smoothstep(.05, 1.4, age));
    float ring = 1. - smoothstep(.015, .09+.05*age, abs(front));
    float train = cos(20.*front)*(1. - smoothstep(.0, .5, abs(front+.14)));
    slope += d/max(.03,r)*strength*(.22*ring + .12*train);
    crest += strength*(ring + .32*max(0., train))*(.6+.25*chop.x);
  }
  water = mix(water, vec3(.9,.97,1.), min(.7, crest));
  return vec3(slope.x, 1., slope.y);
}
`
