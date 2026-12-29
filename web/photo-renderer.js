// Sample the final render, including snow and footprints. This pass is only
// allocated when a player actually chooses a different light or filter.
const vertex=`#version 300 es
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`
const fragment=`#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D scene;
uniform int light,filterMode;
uniform float exposure;
float luma(vec3 p) { return dot(p,vec3(.2126,.7152,.0722)); }
void main(){
  vec3 p=texture(scene,uv).rgb;
  float y=luma(p);
  if(light==1){
    // Late sun above the houses with plum shadows in the snow.
    float sun=max(0.,1.-length((uv-vec2(.76,1.1))*vec2(.79,1.)));
    p=p*vec3(1.06,.84,.69)+vec3(.058,.018,.052)*(1.-y);
    p+=vec3(.23,.12,.034)*sun*sun;
  } else if(light==2){
    // Retain the warm glow of the windows and lanterns at twilight.
    float amber=smoothstep(.06,.40,p.r-p.b)*smoothstep(.46,.95,p.r);
    vec3 night=p*vec3(.35,.52,.78)+vec3(.018,.032,.10)*y;
    p=mix(night,p*vec3(1.12,.99,.82),amber);
  }
  if(filterMode==1){
    p=mix(vec3(luma(p)),p,.83)*vec3(1.09,.95,.82)+vec3(.025,.004,.014);
  } else if(filterMode==2){
    p=vec3(smoothstep(-.08,1.04,luma(p)));
  } else if(filterMode==3){
    p=mix(vec3(luma(p)),p,.82)*vec3(.85,1.02,1.07)+vec3(.018,.043,.068);
  }
  color=vec4(p*exposure,1.);
}`

export function photoPass(gl,program){
  const shader=program(gl,vertex,fragment)
  const get=name=>gl.getUniformLocation(shader,name)
  const light=get('light'),filter=get('filterMode'),exposure=get('exposure')
  const source=gl.createTexture()
  gl.useProgram(shader)
  gl.uniform1i(get('scene'),4)
  gl.activeTexture(gl.TEXTURE4)
  gl.bindTexture(gl.TEXTURE_2D,source)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  let width,height
  return {
    draw(photo){
      gl.activeTexture(gl.TEXTURE4)
      if(width!==gl.drawingBufferWidth || height!==gl.drawingBufferHeight){
        width=gl.drawingBufferWidth
        height=gl.drawingBufferHeight
        // The WebGL drawing buffer was created with alpha disabled.
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB8,width,height,0,gl.RGB,gl.UNSIGNED_BYTE,null)
      }
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height)
      gl.activeTexture(gl.TEXTURE1)
      gl.useProgram(shader)
      gl.uniform1i(light,photo.light)
      gl.uniform1i(filter,photo.filter)
      gl.uniform1f(exposure,photo.exposure)
      gl.bindVertexArray(null)
      gl.disable(gl.DEPTH_TEST)
      gl.drawArrays(gl.TRIANGLES,0,3)
    },
    dispose(){
      gl.deleteProgram(shader)
      gl.deleteTexture(source)
    }
  }
}
