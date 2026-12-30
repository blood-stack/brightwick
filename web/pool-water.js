// Bloodstack's Airlock simulation by Anomaly (MIT, see LICENSE-blood.txt).
// The same plate coordinates drive particle impulses and the world-space normal map.
const width=224,height=104,cells=width*height,scale=84,maxSplashes=10

export function airlock(sim){
  const count=512
  const drops=sim.blood_alloc(sim.airlock_particle_size()*count,16)
  const field=sim.blood_alloc(cells*12,16)
  const pixels=sim.blood_alloc(cells*4,16)
  const image=new Uint8Array(sim.memory.buffer,pixels,cells*4)
  let tick=-1
  return (time,swimmers,impacts)=>{
    const target=Math.floor(time*30)
    if(target===tick)return null
    if(tick<0||target<tick){
      sim.airlock_pour(drops,count)
      tick=target-1
    }
    // A late join or hidden tab must never replay an entire lesson on one frame.
    tick=Math.max(tick,target-3)
    while(tick<target){
      tick++
      for(const hit of impacts){
        if(Math.ceil((time-hit.age)*30-.00001)!==tick)continue
        sim.airlock_splash(drops,count,448+scale*hit.x,208+scale*(hit.z+3.5),18*hit.power)
      }
      const s=swimmers[tick%2]
      sim.airlock_flow(drops,count,448+scale*(s?.x??0),208+scale*((s?.z??-3.5)+3.5),
        (s?.vx??0)*scale/30,(s?.vz??0)*scale/30,0,tick/30,.65)
    }
    sim.airlock_surface(drops,count,field,cells*3,pixels,cells*4)
    return image
  }
}

async function load(){
  const response=await fetch(new URL('./fluid.wasm',import.meta.url))
  if(!response.ok)throw Error('Pool simulation unavailable')
  const {instance}=await WebAssembly.instantiate(await response.arrayBuffer())
  return airlock(instance.exports)
}

export function poolWater(gl,program){
  const location=name=>gl.getUniformLocation(program,name)
  const clock=location('poolTime'),wet=location('poolWet'),map=location('poolMap')
  const count=location('splashCount'),points=location('splashes[0]')
  const hits=new Float32Array(maxSplashes*4)
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let started=false,simulate,texture
  return {
    draw(frame,seconds){
      const scene=frame.swimWater
      const still=frame.photo || reduced?.matches || scene?.reduced || scene?.time>=15
      const time=still?15:scene?.time??seconds*.45
      gl.uniform1f(clock,time)
      const contacts=still?[]:scene?.impacts??[]
      const n=Math.min(maxSplashes,contacts.length)
      for(let i=0;i<n;i++){
        const {x,z,age,power}=contacts[i]
        hits.set([x,z,age,power],i*4)
      }
      gl.uniform1i(count,n)
      if(n)gl.uniform4fv(points,hits)
      if(!scene || still){
        gl.uniform1f(wet,0)
        return
      }
      if(!started){
        started=true
        load().then(step=>simulate=step).catch(error=>console.warn('Using pool ripples only',error))
      }
      const image=simulate?.(time,scene.swimmers,contacts)
      if(image){
        const target=gl.TEXTURE_2D
        gl.activeTexture(gl.TEXTURE5)
        if(!texture){
          texture=gl.createTexture()
          gl.bindTexture(target,texture)
          gl.texStorage2D(target,1,gl.RGBA8,width,height)
          gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
          gl.uniform1i(map,5)
        }
        gl.texSubImage2D(target,0,0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,image)
        gl.activeTexture(gl.TEXTURE1)
      }
      gl.uniform1f(wet,texture?1:0)
    },
    dispose(){if(texture)gl.deleteTexture(texture)}
  }
}

export const poolShader=`
uniform sampler2D poolMap;
uniform float poolTime, poolWet;
uniform int splashCount;
uniform vec4 splashes[${maxSplashes}];

vec3 poolNormal(vec2 p, inout vec3 water) {
  vec2 q = p + vec2(0.,3.5);
  vec2 wave = sin(q*vec2(4.,7.)+q.yx*2.+vec2(.87,-1.21)*poolTime);
  vec2 drift = cos(q.yx*vec2(9.,12.)-q*3.+wave+poolTime*.73);
  vec2 slope = .067*wave+.046*drift;
  if(poolWet>0.) {
    vec4 field = textureLod(poolMap,.5+q*vec2(${scale}./896.,${scale}./416.),0.);
    slope += (field.rg*255.-128.)/127.*field.a*.39;
  }
  // Overlapping refracted bands on the floor of the shallow end.
  vec2 caustic = sin(8.*q + 2.*drift + 3.*wave + slope*6.);
  float light = 1.-smoothstep(.0,.28,abs(caustic.x+caustic.y));
  water += vec3(.045,.103,.092)*light + vec3(.018,.036,.04)*(wave.x+drift.y);
  float crest=0.;
  for(int i=0;i<splashCount;i++){
    vec4 hit=splashes[i];
    vec2 d=p-hit.xy;
    float r=length(d), age=hit.z;
    float front=r-(.08+1.16*age)+.028*age*(drift.x+drift.y);
    float strength=hit.w*(1.-smoothstep(.04,1.2,age));
    float ring=1.-smoothstep(.01,.075+.035*age,abs(front));
    float train=cos(32.*front)*(1.-smoothstep(.0,.38,abs(front+.12)));
    slope+=d/max(.03,r)*strength*(.18*ring+.16*train);
    crest+=strength*(ring+.38*max(0.,train))*(.63+.23*drift.x+.14*wave.y);
  }
  water=mix(water,vec3(.94,1.,1.),min(1.,crest));
  return vec3(slope.x,1.,slope.y);
}
`
