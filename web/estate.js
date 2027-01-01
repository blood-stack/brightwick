// Walk-up thresholds and conservative body clearance, shared with the host.
// Coordinates follow rooms.blood and the facade footprints in sim.blood.
export const parents={3:15,15:0,16:15,17:7,10:2,11:2,12:2,13:12,7:12,14:12}
const doors=[
  [2,-4.4,2.8,10,'Dining room'],[2,4.4,2.8,11,'Drawing room'],
  [2,.88,-3,12,'Upper landing'],[12,0,3.35,2,'Entrance hall'],
  [12,-4.4,1,13,'Reading room'],[12,4.4,1,7,'Family bedroom'],
  [12,0,-3,14,'Observatory'],[14,0,3.35,12,'Upper landing'],
  [10,4.3,1,2,'Entrance hall'],[11,-4.3,1,2,'Entrance hall'],
  [13,4.3,1,12,'Upper landing'],[7,-4.3,1,12,'Upper landing'],
  [7,4.3,1,17,'Bathroom'],[17,-4.3,1,7,'Family bedroom'],
  [15,-9.2,0,0,'Neighbourhood',1.25],[16,0,-9.2,15,'Town',1.25],
  [15,0,-4,3,'Snowdrop Tailors',1.25],[3,0,3.35,15,'Town']
]
export function returnDoor(room){
  return doors.find(([from,,,to])=>from===room && to===parents[room])
}
export function passage(room,x,z,bedtime,bath=true){
  for(const [from,a,b,to,verb,reach=.82] of doors)
    if(from===room && (to!==7||bedtime) && (to!==17||bath) && Math.hypot(x-a,z-b)<=reach)return {room:to,verb}
  return null
}

const firs=[[12.22,-6.4,.21],[9.46,-5.48,.21],[12.24,-8.26,.275],[9.46,-7.5,.23]]
const rounded=(x,z,w,d,r)=>Math.hypot(Math.max(0,Math.abs(x)-w),Math.max(0,Math.abs(z)-d))<r
export function estateObstacle(x,z,r){
  const a=Math.abs(x)
  return rounded(x,z+8.9,5.1,2.7,r) || Math.hypot(a-6.92,z+8.15)<2.42+r ||
    rounded(a-3.55,z+4.86,2.28,.58,r) || rounded(a-2.04,z+3.25,.62,.72,r) ||
    rounded(x-9.54,z+4.08,.12,.12,r) || firs.some(([u,v,w])=>Math.hypot(x-u,z-v)<r+w) ||
    rounded(x+13.7,z-6.45,2.25,2,r)
}
export function estatePlot(x,z){
  return estateObstacle(x,z,.46) || (Math.abs(x)<1.5&&z>=-7&&z<=-4) ||
    (Math.abs(x+13.7)<1.5&&z>=9&&z<=11)
}
// Match parlour_clear's f32 intermediates on furniture edges. Only live
// updates get the host's millimetre allowance. Saves must actually resume.
function drawingSpace(x,z,allowance=.001){
  const f=Math.fround
  const offset=(value,origin)=>f(value-f(origin))
  const scale=(factor,value)=>f(f(factor)*value)
  const square=a=>f(a*a)
  const outside=(u,v,w,d,r=.35)=>{
    const dx=Math.max(0,offset(Math.abs(u),w)), dz=Math.max(0,offset(Math.abs(v),d))
    return f(square(dx)+square(dz))>=square(f(r-allowance))
  }
  x=f(x)
  z=f(z)
  const u=offset(x,-3.43), v=offset(z,-1.12)
  const dx=offset(x,3.55), dz=offset(z,.55)
  const along=f(scale(.28,dx)+scale(.96,dz)), across=f(scale(.28,dz)-scale(.96,dx))
  return outside(x,offset(z,-3.18),2.51,.42) &&
    outside(f(scale(.6,u)-scale(.8,v)),f(scale(.8,u)+scale(.6,v)),.77,.72) &&
    outside(offset(x,-2.6),offset(z,-2.27),0,0,.83) &&
    outside(offset(x,2.88),offset(z,-2.13),0,0,.71) &&
    outside(offset(x,2.2),offset(z,-2.11),.34,.25) &&
    outside(along,offset(across,.04),.86,.82) &&
    outside(offset(Math.abs(along),1.22),offset(across,.23),.45,.88)
}
export function estateSpace(room,x,z){
  const a=Math.abs(x), b=Math.abs(z)
  if(room===0){
    // Plush leaders have the smallest radius. Allow float32 rounding on edges.
    return a<=17.731 && b<=17.731 && !estateObstacle(x,z,.269)
  }
  if(room===15)return a<=10 && b<=10 &&
    !rounded(x,z+6,2.5,2,.349) && !rounded(a-7,z+6,2,2,.349) &&
    !rounded(x-7,z-5,2,2,.349) && !rounded(a-3,z-3,1.6,.55,.349) &&
    !rounded(a-3,z+3,.18,.18,.349)
  if(room===16)return a<=10 && b<=10
  if(room===17 || (room>=1 && room<=3))return a<=4.601 && b<=3.601
  if(room===7 || room>=10){
    if(a>4.601 || b>3.601)return false
    if(room===12)return !(a>2.25 && z< -1.801) && !(a<1.15 && z< -2.601)
    if(room===14)return x*x+(z+1.25)**2>=1.6899
    if((x/4.6)**2+(z/3.6)**2>1.0001)return false
    if(room===7)return !(a<2.7999 && z<.3199) && (a>=3.7599 || Math.abs(z+1.77)>=1.2599)
    if(room===10)return x*x+(z+.85)**2>=4.4099
    if(room===11)return drawingSpace(x,z)
    return !(a<2.5499 && z< -2) && !(a<1.5499 && Math.abs(z+1.1)<.7999)
  }
  return true
}

// Only migrate real legacy floor positions, never repair incoming network moves.
export function migratePlace(p){
  if(!p || ![p.x,p.z,p.yaw].every(Number.isFinite))return p
  const {room,x,z}=p
  // Only migrate valid former floor.
  if(room===11 && (p.variant??0)===0 && Math.abs(p.yaw)<=Math.PI+.0001 &&
    (x/4.6)**2+(z/3.6)**2<=1.0001 && !(Math.abs(x)<2.25 && z< -1.1501) &&
    x*x+(z-.15)**2>=.8099 && !drawingSpace(x,z,0))
    return {...p,x:-3,z:1,yaw:Math.PI/2}
  const lane=x>=1.669 && x<=4.331 && z>17.731 && z<=26
  const court=x>=1.669 && x<=9.731 && z>=19.269 && z<=28.231
  if(room===0 && (lane||court))return {...p,x:0,z:-4,yaw:0}
  if(room===0 && Math.max(Math.abs(x),Math.abs(z))<=18 &&
    (!estateSpace(room,x,z)||Math.hypot(x+14.7,z-1.7)<1.61))
    return {...p,x:0,z:-4,yaw:0}
  if(room===7 && Math.abs(x)<=4.6 && Math.abs(z)<=3.6 && !estateSpace(room,x,z))
    return {...p,x:-3,z:1,yaw:Math.PI/2}
  return p
}
