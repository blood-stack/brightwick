// Blood pivots in cast order, followed by seated hip height and depth.
const seats=[
  [1.11,.19,1,.109,.59,.757,.24],
  [1.06,.17,.94,.09,.55,.78,.24],
  [.44,.18,.38,.025,.08,.712,.285],
  [.44,.18,.38,.097,.245,.752,.28]
]

export function sit({instances,scene},id,x,z,ms,reduced=false,lean=0,rise=0){
  const [neck,shoulder,armY,hip,legY,base,depth]=seats[id]
  const height=base+rise
  const start=scene[34]*16+id*96
  const t=ms*.001+id*1.37
  const breath=reduced?0:Math.sin(t*1.7)
  const swing=reduced?0:Math.sin(t*3.3)*(.65+.35*Math.cos(t*.79))
  const glance=reduced || lean?0:Math.max(0,Math.cos(t*.82+2))**4
  const lift=height-legY+.005*breath
  function joint(j,px,py,pz,pitch,roll=0,yaw=0){
    const a=Math.cos(roll), b=Math.sin(roll), c=Math.cos(yaw), s=Math.sin(yaw)
    const d=Math.cos(pitch), e=Math.sin(pitch)
    const k=start+j*16, m=instances
    m.set([c*a,b,-s*a,0, s*e-c*b*d,a*d,c*e+s*b*d,0,
      s*d+c*b*e,-a*e,c*d-s*b*e,0, 0,0,0,1],k)
    m[k+12]=x+px-m[k]*px-m[k+4]*py-m[k+8]*pz
    m[k+13]=(j>=4?height-legY:lift)+py-m[k+1]*px-m[k+5]*py-m[k+9]*pz
    m[k+14]=z+depth+pz-m[k+2]*px-m[k+6]*py-m[k+10]*pz
  }
  joint(0,0,legY,0,0)
  joint(1,0,neck,0,-.09+.025*breath,.08*glance,(id%2?-1:1)*.48*glance-.8*lean)
  for(const side of [-1,1]){
    const right=side>0
    // Helen and the bear already have a raised right hand in the mesh.
    const raised=right && id%2
    const wave=right?glance*(1+.13*Math.sin(10*t)):0
    const roll=raised?.38*wave:side*((id<2?-.37:.04)+wave*(id===0?1.9:1.15))
    joint(right?3:2,side*shoulder,armY,0,raised?0:-.61+.03*breath,roll)
    // The seal's rear flippers trail behind its belly.
    const pitch=id===2?.15+.12*side*swing:-1.31+.19*side*swing
    joint(right?5:4,side*hip,legY,id===2?-.22:0,pitch)
  }
  if(!lean) return
  // Tilt the upper body as one piece around the hips. Leave both feet planted.
  const c=Math.cos(lean), s=Math.sin(lean)
  for(let i=start;i<start+64;i+=4){
    const w=instances[i+3]
    const dx=instances[i]-w*x, dy=instances[i+1]-w*height
    instances[i]=w*x+c*dx-s*dy
    instances[i+1]=w*height+s*dx+c*dy
  }
}
