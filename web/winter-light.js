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
  vec2 door=vec2(p.x-7.*clamp(round(p.x/7.),-1.,1.),p.z+5.+max(0.,1.-abs(p.x/3.)));
  float amber=pool(door*vec2(.32,.41))+.9*pool((p.xz-vec2(0.,9.8))*.33)
    +.77*pool((p.xz-vec2(3.45,3.))*.54)+.32*pool((p.xz-vec2(0.,3.))*.42);
  vec3 candle=vec3(1.,.495,.135)*amber;
  moon+=candle*(.11+rgb*.82);
  return mix(day,moon,dusk);
}
`

// One soft, depth-tested point per real light. A bulb hidden by a roof does
// not paint the roof or appear in front of a nearby walker.
export function glowPass(gl,program) {
  const shader=program(gl,`#version 300 es
layout(location=0) in vec3 place;
layout(location=1) in vec4 source;
uniform mat4 camera;
uniform float pixels,brightness;
out vec4 tint;
void main(){
  gl_Position=camera*vec4(place,1.);
  gl_Position.z-=.004*source.w;
  gl_PointSize=clamp(source.w*pixels,1.,260.);
  tint=vec4(mix(source.rgb,vec3(1.,.73,.27),.23),brightness*(source.w>2.?.28:.66));
}`,`#version 300 es
precision highp float;
in vec4 tint;
out vec4 color;
void main(){
  float d=length(gl_PointCoord*2.-1.);
  float a=1.-smoothstep(0.,1.,d);
  color=vec4(tint.rgb,tint.a*(a*a*.67+.33*max(0.,1.-d*4.)));
}`)
  const camera=gl.getUniformLocation(shader,'camera')
  const pixels=gl.getUniformLocation(shader,'pixels')
  const brightness=gl.getUniformLocation(shader,'brightness')
  const array=gl.createVertexArray(),buffer=gl.createBuffer()
  gl.bindVertexArray(array)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0)
  gl.enableVertexAttribArray(1)
  gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12)
  let revision,count
  return {
    draw(data,light,scale) {
      gl.bindVertexArray(array)
      if(revision!==data.revision || count===undefined) {
        const points=bulbs(data)
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
        gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
        count=points.length/7
        revision=data.revision
      }
      gl.useProgram(shader)
      gl.uniformMatrix4fv(camera,false,data.camera)
      gl.uniform1f(pixels,scale)
      gl.uniform1f(brightness,light)
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE)
      gl.drawArrays(gl.POINTS,0,count)
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    },
    dispose(){
      gl.deleteProgram(shader)
      gl.deleteBuffer(buffer)
      gl.deleteVertexArray(array)
    }
  }
}
