import {winterLight,glowPass} from './winter-light.js'
import {daylight} from './daylight.js'
import {sightlines} from './sightlines.js'
import {photoPass} from './photo-renderer.js'
import {preset} from './graphics.js'
import {printVertex, printFragment} from './footprints.js'
import { atlas } from './atlas.js'

const attributes = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 tint;
layout(location=4) in mat4 model;
uniform mat4 camera;
vec3 lightSpace(vec3 p) {
  return vec3((p.xz + vec2(.56,-.38)*p.y)/21., .8-.18*p.y);
}
`

const layer = `
uniform int pass;
void hideOtherLayer(float fade) {
  if(pass!=0 && (pass==2)!=(fade>0.)) gl_Position=vec4(0.,0.,-2.,1.);
}
`

const vertex = attributes + layer + `
layout(location=8) in uint joint;
uniform mat4 joints[24];
uniform float fades[40];
uniform vec2 snowBounce;
flat out float fade;
out vec3 world, shade, lightUV;
out vec3 fill, lighting;
uniform vec3 eyeDir;
out vec2 cloth, localXZ;
flat out int tile;

void main() {
  mat4 transform = model;
  fade=0.;
  if(joint==0u) fade=model[0].w;
  else if(joint<=24u) transform=joints[joint-1u];
  else fade=fades[joint-25u];
  world = (transform*vec4(position,1.)).xyz;
  if(snowBounce.y>0. && float(joint)==snowBounce.x)
    world.y+=snowBounce.y*(.16-world.y*.065);
  vec3 surface = normalize(mat3(transform)*normal);
  tile = int(tint.a * 255. + .5);
  shade = tint.rgb;
  localXZ = position.xz;
  bool face = tile>=8 && tile<=10;
  int cell = face ? tile-3 : tile;
  // Kevin’s scalp wraps all the way around the head.
  vec2 st = face && tile!=8 ? vec2(clamp(uv.x*2.-.5,0.,1.),uv.y) : uv;
  cloth = (vec2(cell%4,cell/4) + mix(vec2(.008),vec2(.992),st)) * vec2(.25,.5);
  if(tile==16 || tile==18) cloth = vec2(abs(surface.x) > .5 ? world.z : world.x, world.y);
  else if(tile>=16) cloth = uv;
  else if(tile>=11) {
    int i = tile-11;
    vec2 origin = vec2(i%2,i/2)*256.;
    vec2 size = vec2(256.);
    if(tile>=14) {
      origin = vec2(tile==14 ? 256. : 384.,256.);
      size.x = 128.;
    }
    cloth = (origin + 3. + uv*(size-6.))/vec2(2048.,1024.);
  }
  lightUV = lightSpace(world + surface*.014)*.5+.5;
  float ao = mix(.76,1.,smoothstep(-.9,.48,surface.y)) *
       mix(.84,1.,smoothstep(.0,.38,world.y)+max(0.,surface.y)*(1.-smoothstep(.0,.38,world.y)));
  vec3 sun = normalize(vec3(-.56,1.,.38));
  fill = mix(vec3(.68,.52,.49),vec3(.69,.76,.87),surface.y*.5+.5)*ao;
  float rim = 1.-max(dot(surface,eyeDir),0.);
  float spec = max(0.,dot(surface,normalize(eyeDir+sun)));
  lighting = vec3(max(0.,dot(surface,sun)*.75+.25),rim*rim*max(0.,surface.y+.28),.045*pow(spec,24.));
  // Interpolate matte lighting, but keep the normal for sharp bauble reflections.
  if(tile>=11 && tile<=14) lighting = surface;
  gl_Position = camera * vec4(world,1.);
  hideOtherLayer(fade);
}
`

// Only the two woodland groups need cutouts. Keep early depth testing available elsewhere.
const fragment = cutout => `#version 300 es
precision highp float;
precision highp sampler2DShadow;
${winterLight}
in vec3 world, shade, lightUV, fill, lighting;
in vec2 cloth, localXZ;
flat in int tile;
flat in float fade;

uniform sampler2D fabric, grainMap, woodMap;
uniform sampler2DShadow depthMap;
uniform float time;
uniform int quality;
uniform int room;
uniform vec3 eyeDir;
out vec4 color;

float noiseAt(vec2 p) {
  return textureLod(grainMap,(p+.5)/256.,0.).r;
}

vec3 paving() {
  vec2 p = world.xz;
  float fleck = noiseAt(p*64.);
  float grain = noiseAt(p*vec2(22.,34.));
  float mineral = noiseAt(p*vec2(6.,10.) + .38*grain);
  float pixel = length(fwidth(p));
  float fine = 1.-smoothstep(.008,.022,pixel);
  float detail = 1.-smoothstep(.018,.045,pixel);
  float pits = 1.-smoothstep(.10,.25,fleck);
  float radius = length(cloth-.5) + .05*(grain-.5);
  float rim = smoothstep(.39,.50,radius);
  return shade*(1. + .24*(mineral-.5) + .18*detail*(grain-.5) - .24*rim
                + fine*(.18*(fleck-.5) - .22*pits));
}

vec3 cottage() {
  vec2 wall = cloth;
  if(tile==16) {
    // Wrap clapboards continuously across the stepped gable.
    float row = wall.y*4.;
    float y = fract(row);
    float seam = 1.-smoothstep(0.,.09, min(y,1.-y));
    float fade = 1.-smoothstep(.1,.5,fwidth(row));
    float grain = noiseAt(wall*vec2(3.,55.));
    return shade*(.99 + fade*(.09*(.5-y) - .24*seam + .06*(grain-.5)
                  + .055*(noiseAt(vec2(floor(row),0))-.5)));
  }
  if(tile==18) {
    vec2 p = wall/vec2(.32,.21);
    p.x += .5*mod(floor(p.y),2.);
    vec2 edge = abs(fract(p)-.5);
    float brick = 1.-smoothstep(.43,.5,max(edge.x,edge.y));
    vec3 clay = shade*vec3(1.16,.89,.82)*(.84+.32*noiseAt(floor(p)));
    return mix(vec3(.85,.71,.58),clay,brick);
  }
  if(tile==19) {
    vec2 p = world.xz;
    float powder = .66*noiseAt(p*3.) + .34*noiseAt(p*22.);
    return shade - vec3(.14,.095,.045)*(1.-powder);
  }
  if(room>=2 && tile==17) {
    // Cut adjacent floorboards from different parts of the same grain.
    vec2 st = cloth.yx*vec2(.38,1.);
    float bevel = 0.;
    if(world.y < 0. && world.y > -.012) {
      float board = floor(world.x*2.);
      float cut = noiseAt(vec2(34.+board,17.));
      st = world.xz*vec2(.45,.25)+vec2(.21,.75)*cut;
      float join = abs(fract(st.y)-.5);
      bevel = .19*(1.-smoothstep(.0005,max(.003,fwidth(st.y)),join));
    }
    return shade*(.79 + .77*texture(woodMap,st).r - bevel);
  }
  // Follow each timber's long axis, including the sloping rafters.
  vec2 p = (tile==21 ? cloth.yx : cloth)*vec2(6.,13.);
  p.y += .65*noiseAt(p*.42);
  float grain = noiseAt(p) + .45*noiseAt(p*vec2(2.,3.));
  return shade*(.84+.29*grain);
}
void paint() {
  if(tile==7) {
    color = vec4(.055,.09,.21,.52*(1.-smoothstep(.025,.25,dot(localXZ,localXZ))));
    return;
  }
  float mist = smoothstep(18.,30.,max(abs(world.x),abs(world.z)))*.8;
  vec3 haze = mix(vec3(.79,.875,.95),vec3(1.,.716,.59),daylight.x);
  haze=mix(haze,vec3(.145,.209,.396),daylight.y);
  if(tile==23) {
    vec2 pane = world.xy + vec2(.48,.26)*world.z;
    float stripe = abs(fract(dot(pane,vec2(.56,-.42)))-.5);
    float frost = noiseAt(pane*65.);
    float glint = smoothstep(.32,.48,stripe) + .45*(1.-smoothstep(.008,.023,abs(stripe-.29)));
    vec3 sky = mix(shade*.69,shade*1.08,smoothstep(.2,3.4,world.y));
    sky=mix(sky,sky*vec3(.57,.63,.85)+vec3(.65,.303,.052)*(1.-smoothstep(.5,3.6,world.y)),daylight.y);
    color = vec4(mix(sky+vec3(.2,.16,.15)*glint+.05*frost,haze,mist),1.);
    return;
  }
  if(tile==20) {
    vec2 d = cloth-.5;
    float glow = 1.-smoothstep(.12,.7,length(d));
    color = vec4(mix(shade*vec3(1.,.76,.55)+glow*vec3(.12,.25,.22)+daylight.y*vec3(.2,.164,.041),haze,mist),1.);
    return;
  }
  if(tile==6) {
    color = vec4(mix(shade*(1.08+daylight.y*.25) + vec3(.14,.065,.025)+vec3(.17,.13,.055)*daylight.y,haze,mist),1.);
    return;
  }
  vec3 albedo = tile==22 ? paving() : tile>=16 ? cottage() : shade;
  if((tile>=1 && tile<=4) || (tile>=8 && tile<=15)) {
    vec4 sampleColor = texture(fabric,cloth,-.45);
    ${cutout ? 'if(tile==15 && sampleColor.a < .5) discard;' : ''}
    albedo *= sampleColor.rgb;
  }
  float lit = 1.;
  if(room>=0 && max(abs(lightUV.x-.5),abs(lightUV.y-.5)) < .499) {
    lit = texture(depthMap,lightUV - vec3(0.,0.,.0018));
  }
  vec3 rgb;
  if(tile==5 || (tile>=11 && tile<=14)) {
    vec3 n = lighting;
    if(tile==5) {
      vec2 ripple = sin(world.xz*vec2(5.,9.) + world.zx*3. + time*vec2(.85,1.2));
      if(quality<4) ripple += .48*cos(world.zx*vec2(14.,21.)-world.xz*5.-time*1.6);
      n = vec3(.11*ripple.x,1.,.11*ripple.y);
      albedo += vec3(.055,.09,.12)*smoothstep(-1.2,1.5,ripple.x+ripple.y);
    }
    n = normalize(n);
    vec3 sun = normalize(vec3(-.56,1.,.38));
    float diffuse = max(0.,dot(n,sun)*.75+.25);
    float rim = 1.-max(dot(n,eyeDir),0.);
    float spec = max(0.,dot(n,normalize(eyeDir+sun)));
    rgb = albedo * (fill + vec3(.42,.355,.255)*lit*diffuse);
    rgb += tile==5 ? vec3(.53,.72,.86)*rim*rim + .75*lit*pow(spec,40.)
                   : vec3(.87,.91,1.)*(.24*rim*rim + .82*lit*pow(spec,64.));
  } else {
    rgb = albedo*(fill + vec3(.42,.355,.255)*lit*lighting.x);
    rgb += vec3(.115,.15,.19)*lighting.y + lit*lighting.z;
  }
  if(room==0) {
    float sun=tile==5 || (tile>=11 && tile<=14) ? .48 : max(lighting.x,0.);
    rgb=winter(rgb,world,sun*lit);
    if(tile>=1 && tile<=4 || tile>=8 && tile<=10)
      rgb+=daylight.y*albedo*vec3(.37,.245,.13);
  } else if(room>0) {
    rgb*=mix(vec3(1.),vec3(1.025,.948,.902),daylight.y);
    vec2 fromLamp = world.xz-vec2(-3.,-3.1);
    float warmth = 1./(1.+dot(fromLamp,fromLamp)*.4);
    rgb *= room==3 ? vec3(1.07,1.,.98) : room==2 ? vec3(1.08,1.,.93)+vec3(.35,.16,.04)*warmth : vec3(.99,1.045,.985);
  }
  // Compress bright snow without losing the warm window colors.
  rgb = min(rgb,vec3(.82)) + .18*(1.-exp(-max(vec3(0.),rgb-.82)*5.));
  color = vec4(mix(rgb,haze,mist),1.);
}
void main() {
  paint();
  color.a*=1.-fade;
}
`

// The orthographic camera sees a circle at every spin angle. Expand the coarse
// shell just enough to cover that circle, then resolve the true surface per pixel.
const ballVertex = attributes + layer + `
out vec3 offset;
flat out vec3 center;
flat out mat3 axes;
flat out float fade;
void main() {
  fade=model[0].w;
  center = model[3].xyz;
  axes = mat3(model)*length(position);
  offset = axes*normal*1.03;
  gl_Position = camera*vec4(center+offset,1.);
  hideOtherLayer(fade);
}
`

const ballFragment = `#version 300 es
precision highp float;
in vec3 offset;
flat in vec3 center;
flat in mat3 axes;
flat in float fade;
uniform mat4 camera;
uniform vec3 eyeDir;
uniform sampler2D grainMap;
uniform highp sampler2DShadow depthMap;
${winterLight}
uniform float time;
out vec4 color;
void main() {
  float radius = length(axes[0]);
  vec3 plane = (offset-eyeDir*dot(offset,eyeDir))/radius;
  float depth = 1.-dot(plane,plane);
  if (depth < 0.) discard;
  vec3 n = plane+eyeDir*sqrt(depth);
  vec3 p = center+n*radius;
  gl_FragDepth = .5+.5*(camera*vec4(p,1.)).z;
  vec3 sun = normalize(vec3(-.56,1.,.38));
  float lit = texture(depthMap,vec3(.5+(p.xz+vec2(.56,-.38)*p.y)/36.,.898-.09*p.y));
  float light = max(0.,dot(n,sun))*lit;
  vec3 snow = mix(vec3(.63,.67,.76),vec3(.86,.91,.96),smoothstep(-1.,.58,n.y));
  snow += vec3(.12,.085,.047)*light;

  // Sample in ball space so the crystals turn with the snow.
  vec3 local = n*axes/radius;
  vec2 uv = local.xy+local.z*vec2(.43,-.57);
  float grain = texture(grainMap,uv*.22).r;
  float ice = texture(grainMap,(local.yz+.51*local.x)*.088).r;
  float glint = smoothstep(.82,.99,ice)*(.5+.5*sin(time*1.6+dot(local,vec3(17.,31.,23.))));
  snow += .038*(grain-.5) + vec3(.11,.12,.14)*glint*(.35+.65*light);
  color = vec4(winter(snow,p,light),1.);
  color.a*=1.-fade;
}
`

const particleVertex = attributes + `
uniform float time, pixels;
uniform int flakes;
out vec4 fog;
float hash(float n) { return fract(sin(n*73.69+4.8)*4123.57); }
void main() {
  float id = float(gl_VertexID);
  float size;
  vec3 p;
  if(gl_VertexID >= flakes){
    id -= float(flakes);
    float age = fract(hash(id+42.) + time*.24 + float(gl_InstanceID)*.35);
    p = model[3].xyz + vec3(age*.95+.13*sin(age*8.),age*2.4,.09*cos(id));
    size = .25+age*.95;
    fog = vec4(.99,.96,.94,.21*(1.-age));
  } else {
    id += float(gl_InstanceID*flakes);
    p = vec3(hash(id),fract(hash(id+117.)-time*(.085+.05*hash(id+82.))),hash(id+61.));
    p *= vec3(26.,9.,26.);
    p.xz += vec2(-13.) + .48*sin(time*.7+id+p.y*.62);
    size = .018+.046*hash(id+95.);
    fog = vec4(1.,1.,1.,.48+.4*hash(id+12.));
  }
  gl_Position = camera*vec4(p,1.);
  gl_PointSize = clamp(pixels*size/max(.1,gl_Position.w),1.3,180.);
}
`

const particleFragment = `#version 300 es
precision mediump float;
in vec4 fog;
out vec4 color;
void main(){
  vec2 d = gl_PointCoord*2.-1.;
  color = vec4(fog.rgb,fog.a*(1.-smoothstep(.04,1.,dot(d,d))));
}
`

function program(gl, vs, fs) {
  const p = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(p, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const logs = gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s))
    throw new Error([gl.getProgramInfoLog(p), ...logs].join('\n'))
  }
  return p
}

export function renderer(gl, data, profile = false) {
  // A shared sample mask shows through the entire roof, even with many
  // overlapping layers. Single-sample devices blend the nearest surface.
  const multisample=gl.getParameter(gl.SAMPLES)>=4
  const main = program(gl, vertex, fragment(false))
  const fades = gl.getUniformLocation(main,'fades[0]')
  const bounce=gl.getUniformLocation(main,'snowBounce')
  const ball = program(gl, ballVertex, ballFragment)
  const ballCamera = gl.getUniformLocation(ball, 'camera')
  const ballEye = gl.getUniformLocation(ball, 'eyeDir')
  const ballTime = gl.getUniformLocation(ball, 'time')
  const pines = program(gl, vertex, fragment(true))
  const pineCamera = gl.getUniformLocation(pines, 'camera')
  const pineEye = gl.getUniformLocation(pines, 'eyeDir')
  const [day,pineDay,ballDay]=[main,pines,ball].map(p=>gl.getUniformLocation(p,'daylight'))
  const shadow = program(gl, attributes + `
    void main(){gl_Position=vec4(lightSpace((model*vec4(position,1.)).xyz),1.);}
  `, '#version 300 es\nvoid main(){}')
  const prints = program(gl, printVertex, printFragment)
  const printCamera = gl.getUniformLocation(prints, 'camera')
  const trail = gl.getUniformLocation(prints, 'trail')
  const marks = gl.getUniformLocation(prints, 'marks')
  const particles = program(gl, particleVertex, particleFragment)
  const camera = gl.getUniformLocation(main, 'camera')
  const joints = gl.getUniformLocation(main, 'joints[0]')
  const eye = gl.getUniformLocation(main, 'eyeDir')
  const time = gl.getUniformLocation(main, 'time')
  const quality = gl.getUniformLocation(main, 'quality')
  const room = gl.getUniformLocation(main, 'room')
  const particleCamera = gl.getUniformLocation(particles, 'camera')
  const particleTime = gl.getUniformLocation(particles, 'time')
  const pixels = gl.getUniformLocation(particles, 'pixels')
  const flakes = gl.getUniformLocation(particles, 'flakes')

  const vao = gl.createVertexArray()
  gl.bindVertexArray(vao)
  function upload(target, bytes, usage) {
    const buffer = gl.createBuffer()
    gl.bindBuffer(target, buffer)
    gl.bufferData(target, bytes, usage)
    return buffer
  }
  const vertices = upload(gl.ARRAY_BUFFER, data.vertices, gl.STATIC_DRAW)
  const indices = upload(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW)
  function vertexLayout() {
    for (let i=0;i<4;i++) gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,36,0)
    gl.vertexAttribPointer(1,3,gl.FLOAT,false,36,12)
    gl.vertexAttribPointer(2,2,gl.FLOAT,false,36,24)
    gl.vertexAttribPointer(3,4,gl.UNSIGNED_BYTE,true,36,32)
  }
  vertexLayout()
  for (let i=4;i<8;i++) gl.enableVertexAttribArray(i)
  // One byte per vertex selects an instance, actor joint or scenery fade.
  let actorStart, actorCount, cast, wardrobe, jointIds, visibility
  function rig(data) {
    jointIds=new Uint8Array(data.vertices.byteLength/36)
    visibility=sightlines(data,jointIds)
    for (let group=8;group<32;group++) {
      const start=data.scene[group*4], end=start+data.scene[group*4+1]
      for (let i=start;i<end;i++) jointIds[data.indices[i]]=group-7
    }
    if(wardrobe===data.wardrobe) return
    wardrobe=data.wardrobe
    actorStart=data.scene[32]
    actorCount=data.scene[124]+data.scene[125]-actorStart
    cast=Array.from({length:4},(_,id)=>{
      const row=32+id*24, start=data.scene[row]
      return {start,count:data.scene[row+20]+data.scene[row+21]-start}
    })
  }
  rig(data)
  const jointBuffer = upload(gl.ARRAY_BUFFER,jointIds,gl.STATIC_DRAW)
  gl.enableVertexAttribArray(8)
  gl.vertexAttribIPointer(8,1,gl.UNSIGNED_BYTE,0,0)
  const instances = upload(gl.ARRAY_BUFFER, 2048*64, gl.DYNAMIC_DRAW)
  for (let i = 4; i < 8; i++) gl.vertexAttribDivisor(i, 1)
  function offset(first) {
    for (let i = 0; i < 4; i++)
      gl.vertexAttribPointer(i + 4, 4, gl.FLOAT, false, 64, first * 64 + i * 16)
  }

  // Tools use the world shader and their own tiny static buffers. Only a
  // transform changes during animation, and closing a session frees the buffers.
  const models=new Map()
  function drawModels(parts) {
    gl.vertexAttribI4ui(8,0,0,0,0)
    for(const {mesh,matrix} of parts) {
      let entry=models.get(mesh)
      if(!entry) {
        const array=gl.createVertexArray()
        gl.bindVertexArray(array)
        const v=upload(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW)
        const i=upload(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW)
        vertexLayout()
        entry={array,v,i}
        models.set(mesh,entry)
      } else gl.bindVertexArray(entry.array)
      for(let j=0;j<4;j++) {
        const i=j*4
        gl.vertexAttrib4f(j+4,matrix[i],matrix[i+1],matrix[i+2],matrix[i+3])
      }
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_INT,0)
      stats.calls++
      stats.triangles+=mesh.indices.length/3
    }
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,instances)
  }
  function releaseModels() {
    for(const {array,v,i} of models.values()) {
      gl.deleteVertexArray(array)
      gl.deleteBuffer(v)
      gl.deleteBuffer(i)
    }
    models.clear()
  }

  const tex = gl.TEXTURE_2D
  const fabric = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(tex, fabric)
  gl.texImage2D(tex, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas())
  gl.texParameteri(tex, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  gl.generateMipmap(tex)
  // One linear fetch replaces four hashes for every stone, timber and snow sample.
  const grain = gl.createTexture()
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(tex, grain)
  const noise = new Uint8Array(256*256)
  let seed = 1879
  for(let i=0;i<noise.length;i++) {
    seed = Math.imul(seed,1664525) + 1013904223
    noise[i] = seed >>> 24
  }
  gl.texImage2D(tex,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,noise)
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  // A complete neutral texture also covers slow or unavailable image loads.
  const wood = gl.createTexture()
  gl.activeTexture(gl.TEXTURE3)
  gl.bindTexture(tex,wood)
  gl.texImage2D(tex,0,gl.R8,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([70]))
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  let plank
  function loadWood() {
    plank = new Image()
    plank.onload = () => {
      gl.activeTexture(gl.TEXTURE3)
      gl.texImage2D(tex,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,plank)
      gl.generateMipmap(tex)
      gl.activeTexture(gl.TEXTURE1)
    }
    plank.src = new URL('./wood-table-001.jpg',import.meta.url)
  }
  const passes=new Map()
  for (const surface of [main,pines,ball]) {
    gl.useProgram(surface)
    passes.set(surface,gl.getUniformLocation(surface,'pass'))
    gl.uniform1i(passes.get(surface),multisample?0:1)
    gl.uniform1i(gl.getUniformLocation(surface, 'fabric'), 0)
    gl.uniform1i(gl.getUniformLocation(surface, 'depthMap'), 1)
    gl.uniform1i(gl.getUniformLocation(surface, 'grainMap'), 2)
    gl.uniform1i(gl.getUniformLocation(surface, 'woodMap'), 3)
  }
  const framebuffer = gl.createFramebuffer()
  const depth = gl.createTexture()
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(tex, depth)
  gl.texParameteri(tex, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(tex, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
  gl.texParameteri(tex, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE)
  gl.texParameteri(tex, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL)
  // Only groups 0–4 are static. Group 5 rolls and has a moving contact shadow.
  let revision = data.revision
  const scenery = { scene: data.scene.slice(0, 20), instances: data.instances.slice(0, data.scene[22]*16) }
  function refresh(data) {
    // An outfit can move all later ranges, including cached wheel portraits.
    rig(data)
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
    gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,jointBuffer)
    gl.bufferData(gl.ARRAY_BUFFER,jointIds,gl.STATIC_DRAW)
    scenery.scene.set(data.scene.subarray(0,2))
    revision = data.revision
    shadowSize = 0
  }
  let shadowSize = 0
  const stats = { calls: 0, triangles: 0, gpuMs: null }
  function batch(scene, group) {
    const row = group * 4
    const count = scene[row + 1], amount = scene[row + 3]
    if (!count || !amount) return
    offset(scene[row + 2])
    gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, scene[row] * 4, amount)
    stats.calls++
    stats.triangles += count / 3 * amount
  }

  // Only replay obstructing geometry. The first pass finds the closest
  // surface, so a window, wall and roof together still have 25% opacity.
  function blendFront({scene,objects},groups) {
    for(const depth of [true,false]) {
      gl.colorMask(!depth,!depth,!depth,!depth)
      gl.depthMask(depth)
      gl.depthFunc(depth ? gl.LESS : gl.EQUAL)
      for(let g=0;g<=5;g++) {
        if(!(groups & (1<<g))) continue
        const surface=g===5?ball:g===1||g===4?pines:main
        gl.useProgram(surface)
        gl.uniform1i(passes.get(surface),2)
        if(g) batch(scene,g)
        else {
          offset(scene[2])
          for(let i=0;i<objects.length && objects[i];i++) if(stats.fades[i]) {
            const from=objects[i-1]??0, count=objects[i]-from
            gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,(scene[0]+from)*4)
            stats.triangles+=count/3
            stats.calls++
          }
        }
        gl.uniform1i(passes.get(surface),1)
      }
    }
    gl.depthFunc(gl.LESS)
  }

  function bake(size, indoor) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer)
    gl.texImage2D(tex, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, tex, depth, 0)
    gl.drawBuffers([gl.NONE])
    gl.readBuffer(gl.NONE)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
      throw new Error('Could not allocate courtyard shadow map')
    gl.viewport(0, 0, size, size)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(shadow)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, scenery.instances)
    for (let i = 0; i < (indoor ? 1 : 5); i++) batch(scenery.scene, i)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    shadowSize = size
  }

  let ext
  const queries = []
  let read = 0, pending = 0
  function startTimer() {
    if (ext === undefined) {
      ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
      if (ext) for (let i=0; i<4; i++) queries.push(gl.createQuery())
    }
    if (!ext) return false
    if (gl.getParameter(ext.GPU_DISJOINT_EXT)) {
      pending = 0
      stats.gpuMs = null
    }
    if (pending && gl.getQueryParameter(queries[read], gl.QUERY_RESULT_AVAILABLE)) {
      stats.gpuMs = gl.getQueryParameter(queries[read], gl.QUERY_RESULT) / 1e6
      read = (read + 1) % queries.length
      pending--
    }
    if (pending === queries.length) return false
    gl.beginQuery(ext.TIME_ELAPSED_EXT, queries[(read + pending++) % queries.length])
    return true
  }

  // One neutral pose from the same six joint ranges, shader, atlas and vertex
  // buffers as a walking actor. Draw before the world clears the back buffer.
  const portraits=new Map()
  function portrait(id,target,angle=0) {
    portraits.set(target,{id,angle})
  }
  function drawPortraits(data) {
    const size=Math.min(384,gl.drawingBufferWidth,gl.drawingBufferHeight)
    const rest=new Float32Array(24*16)
    for(let j=0;j<24;j++) for(let i=0;i<4;i++) rest[j*16+i*5]=1
    gl.useProgram(main)
    gl.uniformMatrix4fv(joints,false,rest)
    gl.uniform1i(room,-1)
    gl.uniform2f(day,0,0)
    gl.viewport(0,0,size,size)
    gl.enable(gl.SCISSOR_TEST)
    gl.scissor(0,0,size,size)
    gl.clearColor(1,.98,.91,1)
    const xyz=new Float32Array(data.vertices.buffer,data.vertices.byteOffset,data.vertices.length/4)
    for(const [target,{id,angle}] of portraits){
      if(!target.isConnected) continue
      const actor=cast[id]
      if(!actor.image || actor.angle!==angle || actor.image.width!==size){
        const c=Math.cos(angle), s=Math.sin(angle)
        gl.uniform3f(eye,-s*.987,.16,c*.987)
        let high=-Infinity,low=Infinity,half=0
        for(let i=actor.start;i<actor.start+actor.count;i++){
          const v=data.indices[i]*9
          const y=.987*xyz[v+1]-.16*(c*xyz[v+2]-s*xyz[v])
          high=Math.max(high,y)
          low=Math.min(low,y)
          half=Math.max(half,Math.abs(c*xyz[v]+s*xyz[v+2]))
        }
        const scale=.89/Math.max(half,(high-low)/2)
        gl.uniformMatrix4fv(camera,false,[
          c*scale,.16*s*scale,.0987*s,0, 0,.987*scale,-.016,0,
          s*scale,-.16*c*scale,-.0987*c,0, 0,-(high+low)*scale/2,0,1])
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
        gl.drawElements(gl.TRIANGLES,actor.count,gl.UNSIGNED_INT,actor.start*4)
        actor.angle=angle
        actor.image??=document.createElement('canvas')
        actor.image.width=actor.image.height=size
        actor.image.getContext('2d').drawImage(gl.canvas,0,gl.drawingBufferHeight-size,size,size,0,0,size,size)
      }
      target.width=target.height=actor.image.width
      target.getContext('2d').drawImage(actor.image,0,0)
    }
    gl.disable(gl.SCISSOR_TEST)
    portraits.clear()
  }

  let lens,glow
  function draw(data, seconds, level, probeGPU = false) {
    if (data.room>=2 && !plank) loadWood()
    stats.gpuMs = null
    const timing = (profile || probeGPU) && startTimer()
    const settings = preset(level)
    stats.calls = stats.triangles = 0
    gl.bindVertexArray(vao)
    if (revision!==data.revision) refresh(data)
    gl.bindBuffer(gl.ARRAY_BUFFER, instances)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    if (shadowSize !== settings.shadow) bake(settings.shadow,data.room)
    const {scene, camera: m} = data
    const jointOffset = scene[34]*16
    const visible=visibility(data)
    stats.fades=visible.fades
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.instances, 0, jointOffset)
    if(portraits.size) drawPortraits(data)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    const {sunset,night}=daylight(data.photo?.light?0:data.daySeconds??0)
    if (data.room) gl.clearColor(.12,.22,.25,1)
    else gl.clearColor(.69+sunset*.23-night*.622,.83-sunset*.18-night*.709,.95-sunset*.42-night*.686,1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(main)
    gl.uniformMatrix4fv(camera, false, m)
    // Cross the camera's right and up vectors, also valid for orthographic projection.
    const x = m[4]*m[9]-m[8]*m[5], y = m[8]*m[1]-m[0]*m[9], z = m[0]*m[5]-m[4]*m[1]
    const length = Math.hypot(x,y,z) || 1
    gl.uniform3f(eye, x/length, y/length, z/length)
    gl.uniform1f(time, seconds)
    gl.uniform1i(quality, level)
    gl.uniform1i(room, data.room)
    gl.uniform2f(day,sunset,night)
    gl.uniform1fv(fades,stats.fades)
    gl.uniform2f(bounce,29+(data.snowBounce?.index??0),data.snowBounce?.amount??0)
    if(multisample) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    batch(scene,0)
    batch(scene,2)
    batch(scene,3)
    if (scene[23]) {
      gl.useProgram(ball)
      gl.uniformMatrix4fv(ballCamera, false, m)
      gl.uniform3f(ballEye, x/length, y/length, z/length)
      gl.uniform1f(ballTime, seconds)
      gl.uniform2f(ballDay,sunset,night)
      batch(scene,5)
      gl.useProgram(main)
    }
    if (scene[7] || scene[19]) {
      gl.useProgram(pines)
      gl.uniformMatrix4fv(pineCamera, false, m)
      gl.uniform2f(pineDay,sunset,night)
      gl.uniform3f(pineEye, x/length, y/length, z/length)
      batch(scene,1)
      batch(scene,4)
      gl.useProgram(main)
    }
    if(multisample) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE)
    gl.uniformMatrix4fv(joints, false, data.instances, jointOffset, 24*16)
    const solo = data.room && !data.ensemble
    const first = solo ? cast[data.player].start : actorStart
    const count = solo ? cast[data.player].count : actorCount
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,first*4)
    stats.calls++
    stats.triangles += count/3
    if(data.parts?.length) drawModels(data.parts)
    else if(!data.parts && models.size) releaseModels()
    gl.depthMask(false)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    for (const stamps of [data.snowTrail,data.footprints]) {
      if (!stamps?.length) continue
      const rolling = stamps === data.snowTrail
      gl.useProgram(prints)
      gl.uniformMatrix4fv(printCamera, false, m)
      gl.uniform3fv(marks, stamps)
      const count = stamps.length/(rolling ? 3 : 6)
      // Merge overlapping snow rims first, then carve one groove without stacking opacity.
      for (const pass of rolling ? [2,1] : [0]) {
        gl.uniform1i(trail,pass)
        if (rolling) gl.blendEquation(pass === 2 ? gl.MAX : gl.MIN)
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
        stats.calls++
        stats.triangles += count*2
      }
      if (rolling) gl.blendEquation(gl.FUNC_ADD)
      gl.useProgram(main)
    }
    batch(scene, 6)
    if(!multisample && visible.groups) blendFront(data,visible.groups)
    if (!data.room) {
      gl.useProgram(particles)
      gl.uniformMatrix4fv(particleCamera, false, m)
      gl.uniform1f(particleTime, seconds)
      const scale=gl.drawingBufferHeight*.5*Math.hypot(m[1],m[5],m[9])
      gl.uniform1f(pixels,scale)
      // Split the snow across visible chimneys and append smoke to each instance.
      const chimneys = Math.max(1, scene[31])
      const snow = Math.ceil(settings.flakes / chimneys)
      const puffs = scene[31] ? settings.smoke : 0
      gl.uniform1i(flakes, snow)
      offset(scene[30])
      gl.drawArraysInstanced(gl.POINTS, 0, snow+puffs, chimneys)
      stats.calls++
      if(night+sunset>.01) {
        glow??=glowPass(gl,program)
        glow.draw(data,night+.28*sunset,scale)
        stats.calls++
      }
    }
    gl.disable(gl.BLEND)
    gl.depthMask(true)
    const photo=data.photo
    if(photo && (photo.light || photo.filter || photo.exposure!==1)) {
      lens??=photoPass(gl,program)
      lens.draw(photo)
      stats.calls++
      stats.triangles++
    } else if(!photo && lens){
      lens.dispose()
      lens=undefined
    }
    if (timing) gl.endQuery(ext.TIME_ELAPSED_EXT)
    return stats
  }

  function dispose() {
    lens?.dispose()
    glow?.dispose()
    releaseModels()
    for (const q of queries) gl.deleteQuery(q)
    for (const p of [main, pines, ball, shadow, particles, prints]) gl.deleteProgram(p)
    for (const buffer of [vertices, indices, jointBuffer, instances]) gl.deleteBuffer(buffer)
    gl.deleteVertexArray(vao)
    gl.deleteFramebuffer(framebuffer)
    gl.deleteTexture(depth)
    gl.deleteTexture(fabric)
    gl.deleteTexture(grain)
    if(plank) plank.onload=null
    gl.deleteTexture(wood)
  }
  return {draw, portrait, dispose}
}
