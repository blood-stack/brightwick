import {anchor,frameActivity,modelAt} from './scene.js'
import {groundPoint} from './village-state.js'


// Keep the cylinder's local Y axis on the two anchors as the rod tips.
function thread(mesh,rod,float) {
  const end=i=>rod[12+i]+rod[4+i]*1.35+rod[8+i]*1.8
  const x=end(0),y=end(1),z=end(2)
  const dx=float[12]-x, dy=float[13]+.31-y, dz=float[14]-z
  const h=Math.hypot(dx,dz), length=Math.hypot(h,dy)||1
  const a=h?dz/h:1,b=h?dx/h:0
  const r=2.4
  return {mesh,matrix:new Float32Array([
    a*r,0,-b*r,0, dx,dy,dz,0, b*dy*r/length,-h*r/length,a*dy*r/length,0, x,y,z,1
  ])}
}

// Bring the left mitten forward at the shoulder without changing the walk cycle.
function grip(frame,yaw,cast,X,Z,DECK) {
  const {player:id,scene,instances}=frame
  const start=scene[34]*16+id*96
  for(let j=0;j<6;j++)instances[start+j*16+13]+=DECK
  instances[(scene[26]+id)*16+13]+=DECK
  const s=Math.sin(yaw), c=Math.cos(yaw)
  const shoulder=[1,.94,.38,.38][id]
  const pitch=id<2 ? -1.16-cast*.3 : -.35-cast*.18
  const u=Math.cos(pitch),v=Math.sin(pitch)
  const y=DECK+shoulder*(1-u), rear=-shoulder*v
  instances.set([c,0,-s,0, s*v,u,c*v,0, s*u,-v,c*u,0,
    X+s*rear,y,Z+c*rear,1],start+32)
  const left=[-.33,-.31,-.28,-.29][id]
  const reach=id<2 ? -.47 : -.135
  const forward=reach*v+.06*u
  return [X+left*c+forward*s,DECK+shoulder+reach*u-.06*v,Z-left*s+forward*c]
}

export function pond(ctx) {
  const {x:cx=6,z:cz=3,water:WATER=.024,deck:DECK=.275}=ctx.geometry??{}
  const X=cx-1.97,Z=cz-.04
  const strike=ctx.root.querySelector('.fw-strike')
  const label=ctx.root.querySelector('.fw-shoal')
  // The fish circle a fixed feeding ground. Only landing one moves the shoal.
  const grounds=[[cx+.88,cz+.59],[cx-.28,cz-.79],[cx+.7,cz-.69],[cx+.15,cz+1.05]]
  const shoal=()=>grounds[ctx.state.total%grounds.length]
  const tools=Array.from({length:5},(_,id)=>ctx.model('tackle',id))
  const fish=[]
  let x,z,camera,width,height
  function bank(spot) {
    x=cx+(spot?1.14:-.32)
    z=cz+(spot?-.23:.73)
  }
  bank(0)
  function aim(event){
    if(!camera || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY))return
    const p=groundPoint(camera,2*event.clientX/width-1,1-2*event.clientY/height,WATER)
    if(!p)return null
    return target(p[0],p[1])
  }
  function target(px,pz){
    const dx=px-cx,dz=pz-cz,r=Math.hypot(dx,dz)
    if(r>2.5 || px<cx-1 && Math.abs(dz)<.62)return null
    const scale=Math.min(1,1.77/(r||1))
    x=Math.max(cx-.91,cx+dx*scale)
    z=cz+dz*scale
    return ctx.bank??(x>cx+.36?1:0)
  }
  const angle=()=>Math.atan2(x-X,z-Z)
  return {
    aim,bank,
    nudge(dx,dz){return target(x+dx*.3,z+dz*.3)},
    onShoal(){
      const [sx,sz]=shoal()
      return Math.hypot(x-sx,z-sz)<=.48
    },
    pose:landed=>[X,Z,landed?.68:angle()],
    catch(kind){fish[kind]??=ctx.model(ctx.fishModel??'fish',kind)},
    view(frame,w,h,v,clock){
      const {phase,age,progress,result}=v
      const side=w>h && h<530
      const inset=side ? {left:8,right:184,top:8,bottom:8} : {top:65,bottom:130}
      const t=ctx.reducedMotion ? 0 : clock*.001
      const landed=phase==='landed'
      const mix=landed ? ctx.reducedMotion?1:Math.min(1,age/440) : 0
      frameActivity(frame.camera,w,h,[cx-.28-mix*.46,.40+mix*.7,cz],
        [6.55-mix*2.23,4.87-mix*1.55],{...inset,tilt:.95-mix*.55})
      camera=frame.camera
      width=w
      height=h
      const parts=frame.parts=[]
      const bite=phase==='bite', reel=phase==='reel'
      const arc=phase==='cast' && !ctx.reducedMotion ? Math.min(1,age/620) : 1
      const lift=Math.sin(Math.PI*arc)
      const yaw=landed?.68:angle()
      const [gx,gy,gz]=grip(frame,yaw,lift,X,Z,DECK)
      if(landed){
        const leap=ctx.reducedMotion?0:Math.sin(Math.PI*mix)
        parts.push(modelAt(fish[result.kind],cx-.22,1.32+leap*.47+.04*Math.sin(t*4),cz+.36,
          1.52,.17*Math.sin(t*3),-.12+.09*Math.sin(t*5)))
        return
      }
      const pole=modelAt(tools[2],gx,gy,gz,frame.player<2?.96:.78,yaw)
      const pitch=-(lift*.70+(reel?.18+.07*Math.cos(t*12):0))
      const c=Math.cos(pitch),s=Math.sin(pitch),m=pole.matrix
      for(let i=0;i<3;i++){
        const y=m[i+4],z=m[i+8]
        m[i+4]=y*c+z*s
        m[i+8]=z*c-y*s
      }
      parts.push(pole)
      if(!v.active){
        parts.push(modelAt(tools[1],x,WATER+.005,z,.85+.08*Math.cos(t*4),t*.6))
        const [sx,sz]=shoal()
        anchor(label,camera,sx,.19,sz-.43)
        parts.push(modelAt(tools[1],sx,WATER+.009,sz,.48/.45,-t*.3))
        for(let i=0;i<3;i++){
          const a=t*.84+i*Math.PI*2/3
          parts.push(modelAt(tools[4],sx+.27*Math.cos(a),WATER+.008,sz+.27*Math.sin(a),
            .51+i*.08,Math.PI/2-a+.12*Math.sin(5*a)))
        }
        return
      }
      const pull=reel?progress/100:0
      const bx=cx-1.02+(x-cx+1.02)*arc*(1-pull),bz=cz+(z-cz)*arc*(1-pull)
      const by=WATER+.02+(1-arc)*1.2+lift*.94+
        (bite ? -.10+.095*Math.cos(t*20) : .018*Math.sin(t*4))
      if(bite)anchor(strike,camera,bx,.51,bz)
      const float=modelAt(tools[0],bx,by,bz)
      parts.push(float,thread(tools[3],m,float.matrix))
      if(phase==='cast')return
      const ripple=bite?1.36+.33*Math.sin(t*14):.76+.18*Math.cos(t*5)
      parts.push(modelAt(tools[1],bx,WATER+.01,bz,ripple,t*.55))
      const near=phase==='wait'?Math.min(1,v.untilBite/2400):0
      const swim=reel?.22*Math.sin(t*5):0
      const dir=bx>cx+.3?-1:1
      parts.push(modelAt(tools[4],bx+dir*(.12+near),WATER+.005,bz-.33*near+swim,.95,
        (dir>0?0:Math.PI)+.26*Math.cos(t*(reel?9:3))))
    }
  }
}
