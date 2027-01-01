import {bulbs} from './daylight.js'

// The same lighting model serves the village, cutout firs and round snowball.
// Color the light that falls on snow and clothing, leaving bulbs self-lit.
export const winterLight=`
uniform vec2 daylight;
float pool(vec2 p) {
  float glow=1./(1.+dot(p,p));
  return glow*glow;
}
vec3 winter(vec3 rgb,vec3 p,float sun) {
  float gold=daylight.x, dusk=daylight.y;
  vec3 morning=rgb*vec3(1.015,1.01,1.)+sun*vec3(.024,.012,0.);
  vec3 afternoon=rgb*vec3(1.025,.795,.802)+sun*vec3(.20,.119,-.056);
  vec3 day=mix(morning,afternoon,gold);
  if(dusk<.001) return day;
  vec3 moon=rgb*vec3(.375,.51,.745)+vec3(.019,.02,.048);
  float amber=pool((p.xz-vec2(0.,-5.84))*vec2(.23,.38))
    +.62*pool((vec2(abs(p.x),p.z)-vec2(6.92,-5.9))*.46)
    +pool((p.xz-vec2(-13.7,8.46))*.42)+pool((p.xz-vec2(6.,24.37))*.42)
    +.48*pool((vec2(abs(p.x),p.z)-vec2(1.64,-2.78))*.62)+.9*pool((p.xz-vec2(0.,9.8))*.33)
    +.77*pool((p.xz-vec2(3.45,3.))*.54)+.32*pool((p.xz-vec2(0.,3.))*.42);
  vec3 candle=vec3(1.,.495,.135)*amber;
  moon+=candle*(.11+rgb*.82);
  return mix(day,moon,dusk);
}
`

// One depth-tested point batch for the village. The first instance carries
// the bulbs. Each chimney supplies its own smoke and a share of the snow.
export function winterParticles(gl,program,instances,maximum) {
  const shader=program(gl,`#version 300 es
layout(location=0) in vec3 place;
layout(location=1) in vec4 source;
layout(location=2) in vec3 chimney;
uniform mat4 camera;
uniform float time, pixels, brightness;
uniform int lights, flakes;
uniform bool library, petals;
out vec2 tilt;
out vec4 fog;
float hash(float n) { return fract(sin(n*73.69+4.8)*4123.57); }
void main(){
  tilt=vec2(0.);
  int index=gl_VertexID-lights;
  if(index<0){
    gl_Position=gl_InstanceID==0?camera*vec4(place,1.):vec4(0.,0.,2.,1.);
    gl_Position.z-=.004*source.w;
    gl_PointSize=clamp(source.w*pixels,1.,260.);
    fog=vec4(mix(source.rgb,vec3(1.,.73,.27),.23),-brightness*(source.w>2.?.28:.66));
    return;
  }
  float id=float(index);
  float size;
  vec3 p;
  if(index >= flakes){
    id -= float(flakes);
    float age = fract(hash(id+42.) + time*.24 + float(gl_InstanceID)*.35);
    p = chimney + vec3(age*.95+.13*sin(age*8.),age*2.4,.09*cos(id));
    size = .25+age*.95;
    fog = vec4(.99,.96,.94,.21*(1.-age));
  } else if(petals && index+gl_InstanceID*flakes<24){
    // Trade a few flakes for petals. Anchor both falls to the wisteria, not the camera.
    id += float(gl_InstanceID*flakes);
    float age=fract(hash(id+20.)+time*(.16+.07*hash(id+86.)));
    float x=(mod(id,2.)*2.-1.)*(1.6+3.2*hash(id));
    float curl=time*1.9+id;
    p=vec3(x,2.46-age*2.4,-5.46+age*(.55+1.3*hash(id+37.)));
    p.xz+=age*(vec2(.68,.17)+.34*vec2(sin(curl),cos(curl)));
    size=.086+.06*hash(id+71.);
    tilt=vec2(cos(curl),sin(curl));
    fog=vec4(mix(vec3(.78,.47,1.),vec3(1.,.69,.86),hash(id+12.)),
      .94*smoothstep(0.,.12,age)*(1.-smoothstep(.76,1.,age)));
  } else {
    id += float(gl_InstanceID*flakes);
    p = vec3(hash(id),fract(hash(id+117.)-time*(.085+.05*hash(id+82.))),hash(id+61.));
    if(library) p = p*vec3(26.,9.,26.)-vec3(13.,0.,13.);
    else p = p*vec3(38.,11.,49.)-vec3(19.,0.,19.);
    p.xz += .48*sin(time*.7+id+p.y*.62);
    // Keep falling snow beyond the cutaway walls.
    if(library && abs(p.x)<4.8 && abs(p.z)<4.3) p.z-=9.;
    size = .018+.046*hash(id+95.);
    fog = vec4(1.,1.,1.,.48+.4*hash(id+12.));
  }
  gl_Position = camera*vec4(p,1.);
  if(tilt!=vec2(0.)) fog.a*=smoothstep(.4,1.5,gl_Position.w);
  gl_PointSize = clamp(pixels*size/max(.1,gl_Position.w),1.3,180.);
}`,`#version 300 es
precision highp float;
in vec4 fog;
in vec2 tilt;
out vec4 color;
void main(){
  vec2 p=gl_PointCoord*2.-1.;
  if(fog.a<0.){
    // Zero coverage adds radiance without dimming the surface behind it.
    float d=length(p);
    float a=1.-smoothstep(0.,1.,d);
    color=vec4(fog.rgb*(-fog.a)*(a*a*.67+.33*max(0.,1.-d*4.)),0.);
  } else {
    if(tilt!=vec2(0.)){
      p=mat2(tilt,-tilt.y,tilt.x)*p;
      p.y*=1.75+.52*p.x;
    }
    float a=fog.a*(1.-smoothstep(.04,1.,dot(p,p)));
    color=vec4(fog.rgb*a,a);
  }
}`)
  const uniform=name=>gl.getUniformLocation(shader,name)
  const camera=uniform('camera'),pixels=uniform('pixels'),time=uniform('time')
  const brightness=uniform('brightness'),flakes=uniform('flakes'),lights=uniform('lights')
  const library=uniform('library'),petals=uniform('petals')
  const array=gl.createVertexArray(),buffer=gl.createBuffer()
  gl.bindVertexArray(array)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  // WebGL checks attribute bounds even for procedurally generated points.
  const padding=28*(maximum.flakes+maximum.smoke)
  gl.bufferData(gl.ARRAY_BUFFER,padding,gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12)
  gl.enableVertexAttribArray(2)
  gl.vertexAttribDivisor(2,1)
  let revision,count
  return {
    draw(data,seconds,settings,light) {
      gl.bindVertexArray(array)
      if(light && (revision!==data.revision || count===undefined)) {
        const points=bulbs(data)
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
        gl.bufferData(gl.ARRAY_BUFFER,points.byteLength+padding,gl.STATIC_DRAW)
        gl.bufferSubData(gl.ARRAY_BUFFER,0,points)
        count=points.length/7
        revision=data.revision
      }
      const {scene,camera:m}=data
      const n=light?count:0, chimneys=Math.max(1,scene[31])
      const snow=Math.ceil(settings.flakes/chimneys), puffs=scene[31]?settings.smoke:0
      gl.bindBuffer(gl.ARRAY_BUFFER,instances)
      gl.vertexAttribPointer(2,3,gl.FLOAT,false,64,scene[30]*64+48)
      gl.useProgram(shader)
      gl.uniformMatrix4fv(camera,false,m)
      gl.uniform1f(pixels,gl.drawingBufferHeight*.5*Math.hypot(m[1],m[5],m[9]))
      gl.uniform1f(time,seconds)
      gl.uniform1f(brightness,light)
      gl.uniform1i(lights,n)
      gl.uniform1i(flakes,snow)
      gl.uniform1i(library,Number(!!data.library))
      gl.uniform1i(petals,Number(data.room===0 && !data.library && !data.reducedMotion))
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
      gl.drawArraysInstanced(gl.POINTS,0,n+snow+puffs,chimneys)
    },
    dispose(){
      gl.deleteProgram(shader)
      gl.deleteBuffer(buffer)
      gl.deleteVertexArray(array)
    }
  }
}
