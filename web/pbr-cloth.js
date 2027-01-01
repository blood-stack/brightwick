import {projection} from './pbr-stream.js'

// Fitted garments share the four existing atlas tiles with the classic and Vegas
// looks. Only an active imported joint may select one of the five finishes per row.
export const clothVertex=`
uniform int fittedLooks;
flat out int textile;
out vec3 clothNormal, restPoint;
int finishFor(int cell, uint jointId) {
  if(cell<1 || cell>4 || jointId==0u || int(jointId-1u)/6!=cell-1) return -1;
  if(cell>=3 && (fittedLooks & 12288)!=0) return -1;
  int slot=(fittedLooks >> (14+4*(cell-1))) & 15;
  return slot>=1 && slot<=5 ? (cell-1)*5+slot-1 : -1;
}
`

export const clothFragment=`
flat in int textile;
in vec3 clothNormal, restPoint;

// Per outfit in wardrobe.sha256 order. Roughness, raised fibre sheen,
// thread repeats per metre and the height of a rolled edge in the rest pose.
const vec4 textiles[20]=vec4[20](
  // Kevin · ripstop, fleece, canvas, coated rain shell, twill
  vec4(.47,.09,63.,.68), vec4(.79,.26,49.,.73), vec4(.63,.12,55.,.59),
  vec4(.36,.04,78.,.76), vec4(.59,.16,60.,.63),
  // Helen · organza, cotton, linen, denim, satin
  vec4(.44,.23,69.,.76), vec4(.74,.17,55.,.78), vec4(.68,.15,47.,.74),
  vec4(.65,.12,52.,.64), vec4(.35,.28,77.,.75),
  // Filippe · padded vest, wetsuit, jersey, brushed shell, track jacket
  vec4(.56,.13,64.,.19), vec4(.42,.08,76.,.20), vec4(.58,.15,54.,.19),
  vec4(.71,.21,49.,.20), vec4(.39,.06,74.,.19),
  // Harry · jacquard, canvas, spiral knit bonnet, quilted vest, sailor cotton
  vec4(.72,.21,48.,.25), vec4(.64,.16,52.,.25), vec4(.84,.32,43.,.89),
  vec4(.47,.11,65.,.25), vec4(.69,.19,56.,.25)
);

uniform highp sampler2DArray yarnColor, yarnData;
uniform vec2 yarnPages[64];
uniform bool yarnReady;
${projection}

// Derivative frame with the orientation of the original weave. Use the same
// gradients at every ray step, even when neighbouring fragments hit early.
void clothDetail(inout vec3 n,inout vec3 base,inout float rough,inout float ao,
                 inout float sun,vec3 l,vec3 view,vec3 dx,vec3 dy){
  vec2 uv=yarnUV(restPoint,textile);
  vec2 u=dFdx(uv),v=dFdy(uv);
  float footprint=512.*max(length(u),length(v));
  float det=u.x*v.y-u.y*v.x;
  if(abs(det)<1.e-11 || footprint>=6.)return;
  vec3 t=dx*v.y-dy*u.y;
  t-=dot(n,t)*n;
  if(dot(t,t)<1.e-18)return;
  t=normalize(t)*sign(det);
  vec3 b=cross(n,t)*sign(det);
  vec2 tile=fract(uv)*8.;
  int id=int(tile.x)+8*int(tile.y);
  vec2 page=yarnPages[id];
  vec2 du=u*(512./528.),dv=v*(512./528.);
  vec3 low=vec3((8.+fract(uv)*512.)/528.,0.);
  vec4 surface=textureGrad(yarnData,low,du,dv);
  vec4 dye=textureGrad(yarnColor,low,du,dv);
  float fine=page.y*(1.-smoothstep(.45,1.5,footprint));
  vec3 high=vec3((8.+fract(tile)*512.)/528.,page.x);
  if(fine>0.){
    surface=mix(surface,textureGrad(yarnData,high,du*8.,dv*8.),fine);
    dye=mix(dye,textureGrad(yarnColor,high,du*8.,dv*8.),fine);
  }
  float facing=max(dot(view,n),0.);
  float depth=smoothstep(.22,.52,facing)*(1.-smoothstep(.45,1.35,footprint));
  if(quality<3 && depth>0. && dot(n,l)>0.){
    // Bounded stochastic parallax in the detail layer only. Keep printed
    // artwork on its original charts and never displace the silhouette.
    bool full=fine>.5;
    vec3 origin=full?high:low;
    vec3 hit=origin;
    float factor=full?8.:1.;
    du*=factor;
    dv*=factor;
    float scale=full?.007:.0038;
    vec2 ray=vec2(dot(t,view),dot(b,view))*(scale*depth/max(.55,facing));
    float jitter=yarnHash(floor(uv*512.));
    float previous=surface.a-1.;
    float distance=0.;
    for(int i=0;i<7;i++){
      float stepDepth=min(1.,(float(i)+.5+jitter)/6.);
      hit.xy=origin.xy-ray*stepDepth;
      float diff=textureGrad(yarnData,hit,du,dv).a+stepDepth-1.;
      if(diff>=0.){
        distance=mix(distance,stepDepth,clamp(-previous/max(diff-previous,.0001),0.,1.));
        break;
      }
      previous=diff;
      distance=stepDepth;
    }
    hit.xy=origin.xy-ray*distance;
    vec4 hitData=textureGrad(yarnData,hit,du,dv);
    surface=mix(surface,hitData,depth*(full?fine:1.-fine));
    dye=mix(dye,textureGrad(yarnColor,hit,du,dv),depth*(full?fine:1.-fine));
    vec2 towards=vec2(dot(t,l),dot(b,l))*scale;
    float blocked=0.;
    for(int j=1;j<=3;j++){
      float stepLength=float(j)*.38;
      float blocker=textureGrad(yarnData,hit+vec3(towards*stepLength,0.),du,dv).a;
      blocked=max(blocked,blocker-hitData.a-stepLength*dot(n,l));
    }
    sun*=1.-depth*.42*smoothstep(.04,.32,blocked);
  }
  float amount=1.-smoothstep(1.,6.,footprint);
  vec2 tilt=(surface.xy*2.-1.)*amount;
  n=normalize(n+1.15*(t*tilt.x+b*tilt.y));
  base*=mix(vec3(1.),clamp(dye.rgb/vec3(.334,.297,.247),.5,1.6),.65*amount);
  rough=clamp(rough+amount*(dye.a-.624)*.72,.32,.94);
  ao=mix(1.,surface.b,amount);
  float cone=clamp(max(dot(n,l),0.)*inversesqrt(max(.01,1.-ao)),0.,1.);
  sun*=mix(ao,1.,cone);
}

vec3 clothLight(vec3 color, vec3 ambient, vec3 view, float visibility) {
  vec4 finish=textiles[textile];
  vec3 n=normalize(clothNormal);
  // Use rest coordinates for a continuous weave over disconnected atlas charts.
  // Fade each thread out before it shrinks below two pixels.
  vec2 loom=vec2(restPoint.x+.73*restPoint.z,restPoint.y)*finish.z;
  vec2 weight=1.-smoothstep(vec2(.18),vec2(.48),fwidth(loom));
  vec2 yarn=sin(6.2831853*loom)*weight;
  float edge=abs(restPoint.y-finish.w);
  float welt=1.-smoothstep(.003,.010,edge);
  vec2 raw=sin(6.2831853*loom);
  float height=(raw.x*raw.y+.42*raw.y)*.00064+.0018*welt;
  // Surface gradient bump mapping without a per-vertex tangent or another map.
  vec3 dx=dFdx(world), dy=dFdy(world);
  vec3 r1=cross(dy,n), r2=cross(n,dx);
  float det=dot(dx,r1);
  vec3 gradient=(r1*dFdx(height)+r2*dFdy(height))*sign(det)/max(abs(det),1.e-9);
  n=normalize(n-gradient*weight.x*weight.y/max(1.,length(gradient)*2.5));

  vec3 l=normalize(vec3(-.56,1.,.38));
  vec3 base=pow(color,vec3(2.2))*(1.+.085*yarn.x*yarn.y+.08*welt);
  float rough=clamp(finish.x-.10*welt+.045*yarn.x*yarn.y,.32,.9);
  float ao=1.;
  if(yarnReady)clothDetail(n,base,rough,ao,visibility,l,view,dx,dy);
  vec3 h=normalize(view+l);
  float nv=clamp(dot(n,view),.001,1.);
  float nl=clamp(dot(n,l),0.,1.);
  float nh=clamp(dot(n,h),0.,1.);
  float vh=clamp(dot(view,h),0.,1.);
  // Dielectric GGX with height-correlated Smith visibility and Schlick Fresnel.
  float a2=rough*rough*rough*rough;
  float d=1.+nh*nh*(a2-1.);
  float distribution=a2/(3.14159265*d*d);
  float smith=.5/max(.0001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  float fresnel=.04+.96*pow(1.-vh,5.);
  vec3 diffuse=(1.-fresnel)*base/3.14159265;
  vec3 direct=(diffuse+distribution*smith*fresnel)*vec3(2.29,1.97,1.56)*nl;
  vec3 sky=mix(vec3(.64,.49,.42),vec3(.84,.91,1.),.5+.5*reflect(-view,n).y);
  vec3 nap=mix(vec3(.15),sqrt(base),.55)*finish.y*pow(1.-nv,3.);
  vec3 indirect=base*ambient*ambient*ao + sky*(nap+.014*(1.-rough));
  return pow(max(indirect+visibility*direct,vec3(0.)),vec3(1./2.2));
}
`
