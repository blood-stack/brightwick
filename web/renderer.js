import {visibility} from './visibility.js'
import {solidRanges,blendFront} from './visibility-pass.js'
import {lakeShader,lakeWater} from './lake-water.js'
import {poolShader,poolWater} from './pool-water.js'
import {winterLight,winterParticles} from './winter-light.js'
import {daylight} from './daylight.js'
import {photoPass} from './photo-renderer.js'
import {preset} from './graphics.js'
import {printVertex, printFragment} from './footprints.js'
import { print } from './prints.js'
import { atlas } from './atlas.js'

const attributes = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
layout(location=3) in vec4 tint;
layout(location=4) in mat4 model;
uniform mat4 camera;
vec3 lightSpace(vec3 p) {
  return vec3((p.xz + vec2(.56,-.38)*p.y)/30., .8-.18*p.y);
}
`

// The main loop already holds sceneTime in photo mode. Keep the last pose
// for direct draw callers too, with a reproducible pose for reduced motion.
export function hearthClock(reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')) {
  let last
  return (data,seconds)=>{
    if(data.room!==11) {
      last=undefined
      return seconds
    }
    if(data.reducedMotion || reduced?.matches) last=0
    else if(!data.photo && !data.still && !data.library?.still) last=seconds
    return last??=seconds
  }
}

// Same carrier as the vertex wave at the fuel surface. Blend slow, smooth
// value noise into the lighting once per bed instead of per stone fragment.
const rateStep=.08, phaseStep=2.17
export function hearthPulse(t,bed) {
  const cycle=t*(2+rateStep*bed)
  const u=t*.73+bed*37.4, i=Math.floor(u), f=u-i
  const a=Math.sin(i*17.13+3.1), b=Math.sin((i+1)*17.13+3.1)
  const drift=a+(b-a)*f*f*(3-2*f)
  return .58*Math.sin(2*Math.PI*cycle+phaseStep*bed)+.42*drift
}

const vertex = attributes + `
layout(location=8) in uint joint;
uniform mat4 joints[24];
uniform vec2 snowBounce;
uniform mediump int room;
uniform float time;
uniform vec4 hearthPulse;
uniform bool smiling, asleep;
out vec3 world, shade, lightUV;
out vec3 fill, lighting;
out float moonRim;
uniform vec3 eyeDir;
out vec2 cloth, localXZ;
flat out int tile;

// Tile 6 has no atlas lookup. Return a negative kind and normalized heat
// through cloth, leaving every ordinary lamp, coal and window untagged.
vec2 hearthVertex(inout vec3 p) {
  float bed=sign(p.x)*step(.575,abs(p.x));
  float pulse=bed<0. ? hearthPulse.x : bed>0. ? hearthPulse.z : hearthPulse.y;
  if(uv.x< -2.) {
    vec3 pivot=vec3(uv.x+4.,uv.y,-3.218);
    float side=step(1.15*bed,pivot.x);
    float lane=step(.65,pivot.y)+step(.95,pivot.y);
    float age=fract(time/(1.5+.08*bed)+(lane+3.*side)/6.+.217*bed);
    float fly=1.35*age;
    float arc=fly*(2.-fly);
    float size=smoothstep(0.,.12,age)*(1.-smoothstep(.66,1.,age));
    vec3 offset=(p-pivot)*size;
    // Reappear above the sight line rather than crossing the open centres.
    pivot.y=lane<.5 ? .397+.158*arc : .82+(.29+.055*lane)*arc;
    pivot.x+=.035*arc*sin(5.*age+8.*pivot.x);
    pivot.z+=.015*sin(6.283185*age+lane);
    p=pivot+offset;
    return vec2(-2.,.12+.65*(1.-age)+.04*pulse);
  }
  float x=p.x-1.15*bed, h=max(0.,p.y-.40);
  float height=clamp(h/.80,0.,1.);
  float tip=max(0.,uv.y);
  // Upward phase velocity 1.55 m/s. Roots stay attached and the continuous
  // strips move much less than the free ends of the overlapping tongues.
  float phase=6.283185*(2.+${rateStep}*bed)*(time-h/1.55)+${phaseStep}*bed;
  float wave=sin(phase+3.8*x);
  float curl=sin(17.*x+9.*h-8.3*time+1.7*bed);
  float sway=.68*wave+.32*curl;
  float bend=sin(phase*.71+23.*x-6.*tip);
  p.x+=(.017*height+.034*tip)*sway+.065*tip*(1.-tip)*bend;
  float crown=smoothstep(.94,1.19,p.y);
  float stream=bed==0. ? 1. : smoothstep(.18,.30,abs(x));
  float lift=(.076+.064*curl+.018*pulse)*(.34+.66*stream);
  p.y+=.012*height*wave+tip*mix(lift,-.016,crown);
  p.z+=(.007*height+.012*tip)*curl;
  // Gather the side tongues into the two rising streams at mid-height.
  // A detached tip here can look like an extra stroke at walking scale.
  if(uv.y>=0.) {
    float radius=bed==0. ? .575*(p.y-.40) : .35;
    float spine=1.15*bed+sign(x)*radius;
    float spread=smoothstep(.085,.21,abs(p.y-.75));
    p.x=mix(p.x,clamp(p.x,spine-.024,spine+.024),stream*(1.-spread));
  }
  float heat=.31+1.01*tint.g+.14*sway+.060*pulse-.16*height;
  if(uv.y>=0.) heat+=.32-.57*tip;
  return vec2(-1.,heat);
}

void main() {
  mat4 transform = model;
  if(joint!=0u) transform=joints[joint-1u];
  vec3 local = position;
  // The plush eyes are raised beads, including a small white highlight.
  if(asleep && (joint==14u || joint==20u)) {
    vec2 pupil=joint==14u ? vec2(.101,.564) : vec2(.076,.664);
    vec2 d=vec2(abs(position.x),position.y)-pupil;
    if(abs(d.x)<.04 && abs(d.y)<.045 && position.z>.15 &&
       (tint.r<.16 || min(tint.r,min(tint.g,tint.b))>.99)) {
      local.y=pupil.y+.16*d.y+11.*d.x*d.x;
      if(tint.r>.9) local.z-=.045;
    }
  }
  // Lift the corners of the existing mouth meshes, including Helen's teeth.
  if(smiling && ((joint==2u || joint==8u) &&
      (distance(tint.rgb,vec3(89.,28.,34.)/255.)<.005 ||
       distance(tint.rgb,vec3(255.,248.,232.)/255.)<.005) ||
      (joint==20u && distance(tint.rgb,vec3(71.,36.,33.)/255.)<.005))) {
    float corner = min(1., abs(position.x)/.064);
    local.y += .023*corner*corner;
    local.z += .013*corner*corner;
  }
  world = (transform*vec4(local,1.)).xyz;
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
  if(room==11 && joint==0u && tile==6 && uv.x<0.) cloth=hearthVertex(world);
  lightUV = lightSpace(world + surface*.014)*.5+.5;
  float ao = mix(.76,1.,smoothstep(-.9,.48,surface.y)) *
       mix(.84,1.,smoothstep(.0,.38,world.y)+max(0.,surface.y)*(1.-smoothstep(.0,.38,world.y)));
  vec3 sun = normalize(vec3(-.56,1.,.38));
  fill = mix(vec3(.68,.52,.49),vec3(.69,.76,.87),surface.y*.5+.5)*ao;
  float rim = 1.-max(dot(surface,eyeDir),0.);
  float spec = max(0.,dot(surface,normalize(eyeDir+sun)));
  lighting = vec3(max(0.,dot(surface,sun)*.75+.25),rim*rim*max(0.,surface.y+.28),.045*pow(spec,24.));
  // Use the rig, since fur and scenery share an untextured material.
  moonRim = joint!=0u ? rim*rim*rim*rim*smoothstep(-.3,.28,surface.y)*smoothstep(.12,.46,position.y) : 0.;
  // Interpolate matte lighting, but keep the normal for sharp bauble reflections.
  if(tile>=11 && tile<=14) lighting = surface;
  gl_Position = camera * vec4(world,1.);
}
`

// Keep sky, surface lighting and weather on the same list of outdoor rooms.
const outdoors=[0,4,6,8,15,16]

// Only the two woodland groups need cutouts. Keep early depth testing available elsewhere.
const fragment = cutout => `#version 300 es
precision highp float;
precision highp sampler2DShadow;
${winterLight}
in vec3 world, shade, lightUV, fill, lighting;
in float moonRim;
in vec2 cloth, localXZ;
flat in int tile;

uniform sampler2D fabric, grainMap, woodMap;
uniform highp sampler2DArray surfaces;
uniform bool smiling, asleep;
uniform sampler2DShadow depthMap;
uniform float time;
uniform int quality;
uniform mediump int room;
uniform vec4 hearthPulse;
uniform bool library;
uniform float campFire;
uniform vec3 eyeDir;
out vec4 color;

${poolShader}
${lakeShader}
float noiseAt(vec2 p) {
  return textureLod(grainMap,(p+.5)/256.,0.).r;
}

// Artist-graded soot emission in the existing display palette. No HDR pass.
vec3 hearthColor(float heat) {
  vec3 ember=vec3(.59,.045,.105), edge=vec3(.99,.18,.09);
  vec3 body=vec3(1.,.60,.052), core=vec3(1.,.99,.54);
  // Each band saturates before the next starts, so evaluate all three together.
  vec3 a=clamp((heat-vec3(0.,.30,.65))/vec3(.30,.35,.35),0.,1.);
  return ember+(edge-ember)*a.x+(body-edge)*a.y+(core-body)*a.z;
}

// The painted library backdrop uses the original relief.
bool glassHouse() {
  return library;
}

// Layer order matches scripts/world-textures.py. Preserve the village palette.
float relief(float layer,vec2 uv,float amount) {
  if(glassHouse()) return 1.;
  return 1.+amount*(texture(surfaces,vec3(uv,layer)).r-.5);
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
  return shade*relief(6.,p*.14,.40)*(1. + .24*(mineral-.5) + .18*detail*(grain-.5) - .24*rim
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
    return shade*relief(3.,wall*.56,.43)*(.99 + fade*(.09*(.5-y) - .24*seam + .06*(grain-.5)
                  + .055*(noiseAt(vec2(floor(row),0))-.5)));
  }
  if(tile==18) {
    bool rose = room==0 && abs(world.x)<9.5 && world.z< -5.5;
    if(!glassHouse() && !rose) return shade*relief(5.,wall*.68,1.15)*vec3(1.2,.9,.8);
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
    if(glassHouse()) return shade - vec3(.14,.095,.045)*(1.-powder);
    return shade*relief(0.,p*.13,.24) - vec3(.1,.07,.035)*(1.-powder);
  }
  if((room==2 || room==3 || room==7 || room>=10) && tile==17) {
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
    return shade*relief(4.,st,.55)*(.79 + .77*texture(woodMap,st).r - bevel);
  }
  if(tile==25) return shade*relief(1.,vec2(world.x+world.z,world.y)*.56,1.12);
  if(tile==26) return shade*relief(10.,world.xz*.24,.85);
  if(tile==27) return shade*relief(7.,world.xz*.55+world.y*vec2(.28,.47),.96);
  if(tile==28) return shade*relief(8.,cloth*1.8,.68);
  if(tile==29) return shade*relief(11.,world.xz*.28,.69);
  if(tile==30) return shade*relief(12.,world.xz*.58,.86);
  if(tile==31) return shade*relief(13.,cloth.yx,1.);
  if(tile==32) return shade*relief(14.,world.xz*.28,.8);
  if(tile==33) return shade*relief(15.,cloth,.75);
  if(tile==34) return shade*relief(9.,cloth*1.5,.65);
  // Follow each timber's long axis, including the sloping rafters.
  vec2 p = (tile==21 ? cloth.yx : cloth)*vec2(6.,13.);
  p.y += .65*noiseAt(p*.42);
  float grain = noiseAt(p) + .45*noiseAt(p*vec2(2.,3.));
  return shade*relief(3.,(tile==21 ? cloth.yx : cloth),.86)*(.84+.29*grain);
}
void main() {
  if(tile==7) {
    color = vec4(.055,.09,.21,.52*(1.-smoothstep(.025,.25,dot(localXZ,localXZ))));
    return;
  }
  float distanceZ = abs(world.z);
  if(room==0 && world.z>14.) distanceZ -= 11.*(1.-smoothstep(7.,14.,abs(world.x-5.)));
  float mist = smoothstep(18.,30.,max(abs(world.x),distanceZ))*.8;
  vec3 haze = mix(vec3(.79,.875,.95),vec3(1.,.716,.59),daylight.x);
  haze=mix(haze,vec3(.145,.209,.396),daylight.y);
  if(tile==23) {
    vec2 pane = world.xy + vec2(.48,.26)*world.z;
    float stripe = abs(fract(dot(pane,vec2(.56,-.42)))-.5);
    float frost = noiseAt(pane*65.);
    float glint = smoothstep(.32,.48,stripe) + .45*(1.-smoothstep(.008,.023,abs(stripe-.29)));
    vec3 sky = mix(shade*.69,shade*1.08,smoothstep(.2,3.4,world.y));
    sky=mix(sky,sky*vec3(.57,.63,.85)+vec3(.65,.303,.052)*(1.-smoothstep(.5,3.6,world.y)),daylight.y);
    color = vec4(mix(sky+vec3(.2,.16,.15)*glint+.05*frost,haze,mist),library ? .08+.12*glint : 1.);
    return;
  }
  if(tile==20) {
    vec2 d = cloth-.5;
    float glow = 1.-smoothstep(.12,.7,length(d));
    color = vec4(mix(shade*vec3(1.,.76,.55)+glow*vec3(.12,.25,.22)+daylight.y*vec3(.2,.164,.041),haze,mist),1.);
    return;
  }
  if(tile==35) {
    float bulb = floor(world.x/.6);
    float flash = smoothstep(-.45,.45,cos((lakeTime+bulb)*3.141593));
    color = vec4(mix(shade*(.42+.58*flash),haze,mist),1.);
    return;
  }
  if(tile==6) {
    if(room==11 && cloth.x<0.) {
      float heat=cloth.y;
      if(cloth.x> -1.5) {
        // Scroll coarse folds up the fire. Fine detail moves more slowly
        // and is omitted on Medium and Low. Sparks never sample the grain.
        vec2 p=vec2(world.x/.18,(world.y-1.55*time)/.28);
        float fold=noiseAt(p)-.5;
        heat+=.37*fold;
        if(quality<3) {
          vec2 fine=vec2(2.*p.x+.38*fold,(world.y-.80*time)/.14);
          float streak=noiseAt(fine)-.5;
          heat+=.24*streak;
          // Only close views with enough horizontal pixels for thin filaments.
          if(hearthPulse.w>0.) {
            vec2 silk=vec2(world.x/.026+2.65*fold+1.2*streak,(world.y-.64*time)/.10);
            float filament=noiseAt(silk);
            heat+=hearthPulse.w*(.52*smoothstep(.29,.73,filament)-.235);
          }
        }
        // Keep a continuous orange body through the folds as wisps cool.
        heat=max(heat,.32*(1.-smoothstep(.08,.22,abs(world.y-.75))));
      }
      color=vec4(hearthColor(heat),1.);
      return;
    }
    color = vec4(mix(shade*(1.08+daylight.y*.25) + vec3(.14,.065,.025)+vec3(.17,.13,.055)*daylight.y,haze,mist),1.);
    return;
  }
  vec3 albedo = tile==24 ? texture(fabric,cloth).rgb : tile==22 ? paving() : tile>=16 ? cottage() : shade;
  if((tile>=1 && tile<=4) || (tile>=8 && tile<=15)) {
    vec2 uv = cloth;
    if(smiling && tile==10) {
      // Filippe's whiskers and mouth are painted on the atlas.
      vec2 d = (cloth-vec2(.875,.75))*vec2(2048.,1024.);
      uv.y += .012*smoothstep(4.,30.,abs(d.x))*(1.-smoothstep(30.,48.,abs(d.x)))
                 *smoothstep(8.,20.,d.y)*(1.-smoothstep(36.,54.,d.y));
    }
    vec4 sampleColor = texture(fabric,uv,-.45);
    ${cutout ? 'if(tile==15 && sampleColor.a < .5) discard;' : ''}
    if(asleep && (tile==8 || tile==9)) {
      // Keep the brows and glasses while replacing each painted eye with a lid.
      vec2 d=(cloth-vec2(tile==8?.375:.625,.75))*vec2(2048.,1024.);
      if(tile==8) d.x*=2.;
      d=vec2(abs(d.x),d.y)-(tile==8?vec2(76.,-16.):vec2(68.,-2.));
      if(abs(d.x)<40. && abs(d.y)<24.) {
        vec3 skin=(tile==8 ? vec3(232.,170.,137.) : vec3(241.,180.,142.))/255.;
        float lid=length(vec2(max(abs(d.x)-27.,0.),d.y-4.+.009*d.x*d.x));
        sampleColor.rgb=mix(vec3(.20,.11,.12),skin,smoothstep(2.,5.,lid));
      }
    }
    albedo *= sampleColor.rgb;
    if(tile==15) albedo *= relief(2.,(cloth*vec2(16.,8.)),.94);
    if(tile<=4) albedo *= relief(9.,cloth*vec2(6.,3.),.54);
  }
  float lit = 1.;
  if(room>=0 && max(abs(lightUV.x-.5),abs(lightUV.y-.5)) < .499) {
    lit = texture(depthMap,lightUV - vec3(0.,0.,.0018));
  }
  vec3 rgb;
  if(tile==5 || (tile>=11 && tile<=14)) {
    vec3 n = lighting;
    if(tile==5 && room==6) n=poolNormal(world.xz,albedo);
    else if(tile==5 && room==8) n=lakeNormal(world.xz,albedo);
    else if(tile==5) {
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
  if(library) {
    vec2 outsideWall=abs(world.xz)-vec2(4.5,4.);
    float outside=max(outsideWall.x,outsideWall.y);
    float hearth=pool((world.xz-vec2(-3.3,-.1))*.43);
    vec3 warm=rgb*vec3(1.13,1.01,.92)+vec3(.48,.21,.055)*hearth;
    vec3 snow=winter(rgb,world,lit*lighting.x);
    snow+=daylight.y*vec3(.38,.18,.05)*pool((world.xz-vec2(0.,4.))*.45);
    rgb=mix(warm,snow,max(smoothstep(0.,.55,outside),step(4.01,world.y)));
  } else if(${outdoors.map(id=>'room=='+id).join(' || ')}) {
    float sun=tile==5 || (tile>=11 && tile<=14) ? .48 : max(lighting.x,0.);
    if(tile==19) {
      // Keep the powder grain under a cool sky and a cream directional key.
      vec3 snowLight=mix(vec3(1.035,.945,1.06),vec3(1.035,.92,.735),sun*lit);
      rgb*=mix(snowLight,vec3(1.),daylight.y);
    } else if(tile==22) {
      rgb=mix(rgb,vec3(dot(rgb,vec3(.21,.72,.07))),.24)*.91;
    }
    rgb=winter(rgb,world,sun*lit);
    rgb+=daylight.y*moonRim*vec3(.33,.53,.72);
    if(tile>=1 && tile<=4 || tile>=8 && tile<=10)
      rgb+=daylight.y*albedo*vec3(.37,.245,.13);
    if(room==4 && campFire!=0.) {
      vec3 delta=world-vec3(campFire,.58,-6.);
      rgb+=(albedo+.24)*vec3(1.,.46,.14)*.85/(1.+dot(delta,delta)*.56);
    }
  } else if(room==5 || room==9) {
    float glow=1./(1.+.28*dot(world.xz,world.xz));
    rgb*=mix(vec3(1.09,1.,.94),vec3(.95,.81,.83),daylight.y)+glow*vec3(.25,.16,.08);
  } else if(room==11) {
    rgb*=mix(vec3(1.03,1.04,1.04),vec3(.92,.94,1.035),daylight.y);
    // The firebox backing is opaque, including during a rear orbit.
    if(world.z> -3.445) {
      // The three beds are 1.15 m apart. Keep the recess dark and let the
      // nearest bed tint the stone lip and the oak in front of it.
      vec3 q=world-vec3(0.,.56,-3.12);
      q.x=abs(q.x);
      // Crossfade between beds so there is no animated seam on the marble.
      float side=world.x<0. ? hearthPulse.x : hearthPulse.z;
      float power=1.+.075*mix(hearthPulse.y,side,smoothstep(.40,.75,q.x));
      q.x=min(q.x,abs(q.x-1.15));
      float glow=1./(1.+dot(q*q,vec3(7.,2.6,2.2)));
      float lamp=pool((world.xz-vec2(-2.6,-2.42))*1.36);
      rgb+=(.14+albedo)*vec3(1.,.49,.105)*(glow*glow*.77*power+lamp*.32);
      if(world.z< -2.74 && abs(world.x)<2.51 && world.y>.2) {
        // Grazing light along the lintel, the edge of the stone, and the logs.
        float lip=min(abs(world.y-1.334),abs(world.y-.255));
        rgb+=vec3(.72,.29,.028)*power*pool(vec2(3.*q.x,lip*19.));
        if(world.z< -3.41 && world.y<1.334)
          rgb+=vec3(.25,.06,.003)*power*pool(vec2(2.45*q.x,3.3*q.y));
      }
      if(world.y<.04) {
        // Neither seat's .58 m falloff reaches the central 3 m of the hearth floor.
        if(abs(world.x)>1.5) {
          // Use the same local axes as collision.
          vec2 d=world.xz-vec2(3.55,.55);
          vec2 sofa=mat2(.28,-.96,.96,.28)*d;
          sofa.y-=.136*sofa.x*sofa.x;
          float edge=length(max(abs(sofa)-vec2(1.35,.46),0.));
          vec2 chair=mat2(.6,.8,-.8,.6)*(world.xz-vec2(-3.43,-1.12));
          edge=min(edge,length(max(abs(chair)-vec2(.44,.37),0.)));
          rgb*=.48+.52*smoothstep(.1,.58,edge);
        }
        if(tile==0 && world.y>.015) rgb*=relief(4.,world.xz*2.,.21);
        rgb+=vec3(.51,.263,.053)*power*pool(q.xz*vec2(3.7,1.3));
      }
    }
  } else if(room==1 || room==2 || room==3 || room==7 || room>=10) {
    rgb*=mix(vec3(1.),vec3(1.025,.948,.902),daylight.y);
    vec2 fromLamp = world.xz-vec2(-3.,-3.1);
    float warmth = 1./(1.+dot(fromLamp,fromLamp)*.4);
    rgb *= room==3 ? vec3(1.07,1.,.98) : (room==2 || room==7 || room>=10) ? vec3(1.08,1.,.93)+vec3(.35,.16,.04)*warmth : vec3(.99,1.045,.985);
  }
  // Compress bright snow without losing the warm window colors.
  rgb = min(rgb,vec3(.82)) + .18*(1.-exp(-max(vec3(0.),rgb-.82)*5.));
  color = vec4(mix(rgb,haze,mist),1.);
}
`

// The orthographic camera sees a circle at every spin angle. Expand the coarse
// shell just enough to cover that circle, then resolve the true surface per pixel.
const ballVertex = attributes + `
out vec3 offset;
flat out vec3 center;
flat out mat3 axes;
void main() {
  center = model[3].xyz;
  axes = mat3(model)*length(position);
  offset = axes*normal*1.03;
  gl_Position = camera*vec4(center+offset,1.);
}
`

const ballFragment = `#version 300 es
precision highp float;
in vec3 offset;
flat in vec3 center;
flat in mat3 axes;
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
  float lit = texture(depthMap,vec3(.5+(p.xz+vec2(.56,-.38)*p.y)/60.,.898-.09*p.y));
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

export async function wardrobeSheet(){
  const sheet=new Image()
  sheet.src='wardrobe.webp'
  await sheet.decode()
  return sheet
}

export function renderer(gl, data, profile = false, garmentSheet) {
  const main = program(gl, vertex, fragment(false))
  const asleep=gl.getUniformLocation(main,'asleep')
  const smiling=gl.getUniformLocation(main,'smiling')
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
  const camera = gl.getUniformLocation(main, 'camera')
  const joints = gl.getUniformLocation(main, 'joints[0]')
  const eye = gl.getUniformLocation(main, 'eyeDir')
  const time = gl.getUniformLocation(main, 'time')
  const fireTime=hearthClock()
  const pulse=gl.getUniformLocation(main,'hearthPulse')
  const quality = gl.getUniformLocation(main, 'quality')
  const room = gl.getUniformLocation(main, 'room')
  const library = gl.getUniformLocation(main, 'library')
  const campFire = gl.getUniformLocation(main, 'campFire')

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
  // One byte per vertex selects an instance or actor joint.
  let actorStart, actorCount, cast, wardrobe, jointIds
  function rig(data) {
    jointIds=new Uint8Array(data.vertices.byteLength/36)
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
  const modelTextures=new Map()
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
      if(mesh.image){
        gl.activeTexture(gl.TEXTURE0)
        let texture=modelTextures.get(mesh.image)
        if(!texture){
          texture=gl.createTexture()
          modelTextures.set(mesh.image,texture)
          gl.bindTexture(tex,texture)
          gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,typeof mesh.image==='function'?mesh.image():mesh.image)
          gl.generateMipmap(tex)
        } else gl.bindTexture(tex,texture)
      }
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_INT,0)
      stats.calls++
      if(mesh.image){
        gl.bindTexture(tex,fabric)
        gl.activeTexture(gl.TEXTURE1)
      }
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
    for(const texture of modelTextures.values()) gl.deleteTexture(texture)
    modelTextures.clear()
    models.clear()
  }

  const tex = gl.TEXTURE_2D
  const fabric = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(tex, fabric)
  const originals=atlas()
  gl.texImage2D(tex, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, originals)
  gl.texParameteri(tex, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const patchCanvas=document.createElement('canvas')
  patchCanvas.width=patchCanvas.height=512
  function fit(previous,next) {
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(tex,fabric)
    for(let id=0;id<4;id++){
      const look=(next>>(id*3))&7
      const shift=14+id*4
      if(!((previous^next)&((7<<(id*3))|(15<<shift)))) continue
      const x=(id+1)%4*512, y=id===3?512:0
      const column=((next>>shift)&15)-1
      if(garmentSheet && column>=0 && (column<5 || column>=8)){
        const row=column>=8?id+4:id
        patchCanvas.getContext('2d').drawImage(garmentSheet,(column>=8?column-8:column)*512,row*512,512,512,0,0,512,512)
        gl.texSubImage2D(tex,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,patchCanvas)
        continue
      }
      const patch=column>=5 ? print(id,column+1) : look ? print(id,look) : originals.getContext('2d').getImageData(x,y,512,512)
      gl.texSubImage2D(tex,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,patch)
    }
    gl.generateMipmap(tex)
  }
  fit(0,wardrobe)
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
  // One mip chain per layer prevents neighboring surfaces bleeding at a distance.
  const layers=gl.TEXTURE_2D_ARRAY, surfaces=gl.createTexture()
  gl.activeTexture(gl.TEXTURE6)
  gl.bindTexture(layers,surfaces)
  // Each one-byte row has four-byte WebGL unpack alignment.
  gl.texImage3D(layers,0,gl.R8,1,1,16,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(16*4).fill(128))
  const sheet=new Image()
  sheet.onload=()=>{
    if(sheet.height!==16*sheet.width) return console.warn('Unexpected surface sheet size')
    gl.activeTexture(gl.TEXTURE6)
    gl.texImage3D(layers,0,gl.R8,sheet.width,sheet.width,16,0,gl.RED,gl.UNSIGNED_BYTE,sheet)
    gl.generateMipmap(layers)
    gl.activeTexture(gl.TEXTURE1)
  }
  sheet.onerror=()=>console.warn('Using base colors without surface detail')
  sheet.src=new URL('./world-textures.jpg',import.meta.url)
  for (const surface of [main,pines,ball]) {
    gl.useProgram(surface)
    gl.uniform1i(gl.getUniformLocation(surface, 'fabric'), 0)
    gl.uniform1i(gl.getUniformLocation(surface, 'depthMap'), 1)
    gl.uniform1i(gl.getUniformLocation(surface, 'grainMap'), 2)
    gl.uniform1i(gl.getUniformLocation(surface, 'woodMap'), 3)
    gl.uniform1i(gl.getUniformLocation(surface, 'surfaces'), 6)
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
    if(((wardrobe^data.wardrobe)&~12288)!==0) fit(wardrobe,data.wardrobe)
    rig(data)
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
    gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW)
    gl.bindBuffer(gl.ARRAY_BUFFER,jointBuffer)
    gl.bufferData(gl.ARRAY_BUFFER,jointIds,gl.STATIC_DRAW)
    scenery.scene.set(data.scene.subarray(0,2))
    // The cutaway and the exterior share a roofless shadow map.
    if(data.library) scenery.scene[1]=data.objects[0]
    revision = data.revision
    shadowSize = 0
  }
  let shadowSize = 0
  const stats = { calls: 0, triangles: 0, gpuMs: null }
  const sightlines=visibility()
  function range(start,count,instance,amount) {
    if (!count || !amount) return
    offset(instance)
    gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, start * 4, amount)
    stats.calls++
    stats.triangles += count / 3 * amount
  }

  function batch(scene,group,faded){
    if(faded?.length)return solidRanges(scene,group,faded,range)
    const r=group*4
    range(scene[r],scene[r+1],scene[r+2],scene[r+3])
  }

  function drawFront(item){
    if(item.part){
      gl.useProgram(main)
      drawModels([item.part])
      return
    }
    const {group,start,count,instance}=item
    gl.useProgram(group===5?ball:group===1||group===4?pines:main)
    range(start,count,instance,1)
  }

  function bake(size, indoor) {
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(tex,depth)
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

  const weather=winterParticles(gl,program,instances,preset(0))
  let lens,pool,lake
  function draw(data, seconds, level, probeGPU = false, view) {
    if (([2,3,7].includes(data.room) || data.room>=10) && !plank) loadWood()
    stats.gpuMs = null
    const timing = (profile || probeGPU) && startTimer()
    const base = preset(level)
    const settings = view && (view.shadow || view.particles!==1)
      ? {...base, shadow:view.shadow || base.shadow, flakes:Math.round(base.flakes*view.particles),
          smoke:Math.round(base.smoke*view.particles)}
      : base
    stats.calls = stats.triangles = 0
    gl.bindVertexArray(vao)
    if (revision!==data.revision) refresh(data)
    gl.bindBuffer(gl.ARRAY_BUFFER, instances)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    if (shadowSize !== settings.shadow) bake(settings.shadow,data.room)
    const {scene, camera: m} = data
    const jointOffset = scene[34]*16
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.instances, 0, jointOffset)
    if(portraits.size) drawPortraits(data)
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    const {sunset,night}=data.library ? daylight(data.library.evening?126:0) :
      daylight(data.photo?.light?0:data.lightSeconds??data.daySeconds??0)
    const outdoor = outdoors.includes(data.room)
    if (data.room===5 || data.room===9) gl.clearColor(.14,.096,.16,1)
    else if (!outdoor && !data.library) gl.clearColor(.12,.22,.25,1)
    else gl.clearColor(.69+sunset*.23-night*.622,.83-sunset*.18-night*.709,.95-sunset*.42-night*.686,1)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(main)
    gl.uniformMatrix4fv(camera, false, m)
    // Cross the camera's right and up vectors, also valid for orthographic projection.
    const x = m[4]*m[9]-m[8]*m[5], y = m[8]*m[1]-m[0]*m[9], z = m[0]*m[5]-m[4]*m[1]
    const length = Math.hypot(x,y,z) || 1
    gl.uniform3f(eye, x/length, y/length, z/length)
    const t=fireTime(data,seconds)
    gl.uniform1f(time,t)
    if(data.room===11) {
      const pixels=.5*gl.drawingBufferWidth*Math.abs(m[0])
      const detail=Math.min(1,Math.max(0,(pixels-120)/60))
      gl.uniform4f(pulse,hearthPulse(t,-1),hearthPulse(t,0),hearthPulse(t,1),detail)
    }
    gl.uniform1i(quality, level)
    gl.uniform1i(room, data.room)
    gl.uniform1i(library,Number(!!data.library))
    if(data.room===6){
      pool??=poolWater(gl,main)
      pool.draw(data,seconds)
    }
    if(data.room===8){
      lake??=lakeWater(gl,main)
      lake.draw(data,seconds,level)
    }
    gl.uniform1f(campFire,data.campFire??0)
    gl.uniform2f(day,sunset,night)
    gl.uniform1i(asleep,Number(!!data.asleep))
    gl.uniform1i(smiling,Number(!!data.smiling))
    gl.uniform2f(bounce,29+(data.snowBounce?.index??0),data.snowBounce?.amount??0)
    const faded=sightlines(data,seconds)
    batch(scene,0,faded)
    batch(scene,2,faded)
    batch(scene,3,faded)
    if (scene[23]) {
      gl.useProgram(ball)
      gl.uniformMatrix4fv(ballCamera, false, m)
      gl.uniform3f(ballEye, x/length, y/length, z/length)
      gl.uniform1f(ballTime, seconds)
      gl.uniform2f(ballDay,sunset,night)
      batch(scene,5,faded)
      gl.useProgram(main)
    }
    if (scene[7] || scene[19]) {
      gl.useProgram(pines)
      gl.uniformMatrix4fv(pineCamera, false, m)
      gl.uniform2f(pineDay,sunset,night)
      gl.uniform3f(pineEye, x/length, y/length, z/length)
      batch(scene,1,faded)
      batch(scene,4,faded)
      gl.useProgram(main)
    }
    gl.uniformMatrix4fv(joints, false, data.instances, jointOffset, 24*16)
    const solo = data.soloPreview || ([1,2,3].includes(data.room) && !data.ensemble)
    const first = solo ? cast[data.player].start : actorStart
    const count = solo ? cast[data.player].count : actorCount
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,first*4)
    if(solo && !data.soloPreview && data.peer!=null){
      const peer=cast[data.peer]
      gl.drawElements(gl.TRIANGLES,peer.count,gl.UNSIGNED_INT,peer.start*4)
      stats.calls++
      stats.triangles+=peer.count/3
    }
    stats.calls++
    stats.triangles += count/3
    if(data.parts?.length) drawModels(faded.length
      ? data.parts.filter(part=>!part.obstacle||!faded.some(item=>item.part===part))
      : data.parts)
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
    if(data.soloPreview && !data.room){
      // The last five shadows are the four walkers and the snowball.
      const first=scene[26]+scene[27]-5
      range(scene[24],scene[25],scene[26],scene[27]-5)
      range(scene[24],scene[25],first+data.player,1)
      range(scene[24],scene[25],first+4,1)
    }else batch(scene, 6)
    if(faded.length){
      blendFront(gl,faded,drawFront)
      gl.useProgram(main)
    }
    if(data.library?.glass){
      const count=data.objects[3]-data.objects[2]
      offset(scene[2])
      gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,(scene[0]+data.objects[2])*4)
      stats.calls++
      stats.triangles+=count/3
    }
    if (outdoor || data.library) {
      weather.draw(data,data.library?.still?0:seconds,settings,night+sunset>.01?night+.28*sunset:0)
      stats.calls++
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
    pool?.dispose()
    lake?.dispose()
    lens?.dispose()
    weather.dispose()
    releaseModels()
    for (const q of queries) gl.deleteQuery(q)
    for (const p of [main, pines, ball, shadow, prints]) gl.deleteProgram(p)
    for (const buffer of [vertices, indices, jointBuffer, instances]) gl.deleteBuffer(buffer)
    gl.deleteVertexArray(vao)
    gl.deleteFramebuffer(framebuffer)
    gl.deleteTexture(depth)
    gl.deleteTexture(fabric)
    gl.deleteTexture(grain)
    if(plank) plank.onload=null
    gl.deleteTexture(wood)
    sheet.onload=sheet.onerror=null
    gl.deleteTexture(surfaces)
  }
  return {draw, portrait, dispose}
}
