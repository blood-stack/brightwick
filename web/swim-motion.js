import {modelAt} from './scene.js'

const tau=2*Math.PI
const water=.16
const mix=(a,b,f)=>a+(b-a)*f
const clamp=t=>Math.min(1,Math.max(0,t))
function ease(t){
  const f=clamp(t)
  return f*f*(3-2*f)
}

// The two lanes bend together. Start in the shallows, round the deep end,
// and ease out of the last turn looking back toward the camera.
function lapAngle(id,t,leader){
  const lap=clamp((t-6.5)/7.2)
  return tau*lap+(leader===id?.12*Math.sin(lap*Math.PI):0)
}

function lane(id,t,leader){
  const seal=id===2, side=seal?1:-1
  const a=lapAngle(id,t,leader)
  const demo=seal?clamp(t/4):0
  const finish=ease((t-13.55)/1.45)
  const x=-1.75+2.55*Math.sin(Math.PI*demo)**2+1.85*(1-Math.cos(a))
  const z=-3.5+.71*side-.47*Math.sin(a)+.32*Math.sin(tau*demo)
  return [mix(x,.69*side,finish),mix(z,-3.9,finish)]
}

function path(id,t,leader){
  const [x,z]=lane(id,t,leader)
  const [x0,z0]=lane(id,t-.025,leader),[x1,z1]=lane(id,t+.025,leader)
  return {x,z,vx:(x1-x0)*20,vz:(z1-z0)*20}
}

// Columns are local right, up and forward. Twist about the long axis of
// the body as one shoulder clears the water and the other reaches under.
function axes(yaw,pitch,roll=0,twist=0){
  const c=Math.cos(yaw),s=Math.sin(yaw),d=Math.cos(pitch),e=Math.sin(pitch)
  const a=Math.cos(roll),b=Math.sin(roll),u=Math.cos(twist),v=Math.sin(twist)
  return [
    [(c*a+s*e*b)*u-s*d*v,d*b*u+e*v,(c*e*b-s*a)*u-c*d*v],
    [s*e*a-c*b,d*a,c*e*a+s*b],
    [(c*a+s*e*b)*v+s*d*u,d*b*v-e*u,(c*e*b-s*a)*v+c*d*u]
  ]
}
function offset(p,[right,up],x,y){
  return p.map((n,i)=>n+x*right[i]+y*up[i])
}
function joint(m,at,anchor,basis,px,py){
  const origin=offset(anchor,basis,-px,-py)
  m.set([...basis[0],0,...basis[1],0,...basis[2],0,...origin,1],at)
}

function swimmer(id,t,leader,pose,reaction=0){
  const seal=id===2, side=seal?1:-1
  const p=path(id,t,leader)
  const glance=ease((t-3.6)/.75)*(1-ease((t-5.7)/.7))
  const race=ease((t-6.12)/.82)*(1-ease((t-13.53)/1.08))
  const demo=seal?ease(t/.46)*(1-ease((t-3.35)/.78)):0
  const swimming=demo+race
  const crawl=seal?1:ease((t-9.47)/.82)
  const rate=seal?.96:1.1
  const cycle=tau*(t*rate+(seal?.23:.6))
  // Follow the tangent even when the swimmer is stopped at the start.
  const a=lapAngle(id,t,leader)
  const d=tau*clamp(t/4)
  // Turn with the shoulders in the shallows. Once paddling, just nod.
  const turn=reaction*(1-ease((t-5.65)/.47))
  const look=seal?Math.PI:mix(Math.PI/2+.98*glance,.32,turn)
  const show=Math.atan2(-1.275*Math.sin(d),-.32*Math.cos(d))
  const bearing=Math.atan2(1.85*Math.sin(a),-.47*Math.cos(a))
  const yaw=mix(look+demo*show,bearing,ease((t-6.12)/.82))*(1-ease((t-13.7)/1.3))
  const pitch=mix(.16,mix(1.04,1.43,crawl),swimming)
  // The hips lead the paired flippers through each change of direction.
  const sway=seal?.17*swimming*Math.sin(cycle):0
  const roll=(seal?.09:.31)*Math.cos(cycle)*swimming*crawl
  const bob=.018*Math.sin(t*4+id)+.022*swimming*Math.cos(2*cycle)
  const shoulders=[p.x,water+.109+bob,p.z]
  const body=axes(yaw+sway,pitch,0,roll)
  const tips=[]
  if(pose){
    const {actors,instances:m,scene}=pose, base=(scene[34]+id*6)*16
    actors.set([p.x,p.z,yaw,0],id*4)
    joint(m,base,shoulders,body,0,.38)
    // The head floats high. Harry checks the deck before setting off.
    const breathe=seal?0:swimming*crawl*Math.max(0,Math.cos(cycle))**3
    const face=yaw+.43*breathe-.13*side*(1-swimming)-.22*turn
    const nod=.32*(reaction-turn)
    joint(m,base+16,offset(shoulders,body,0,.06),axes(face,-.16-.24*breathe-.28*glance+nod,.18*turn),0,.44)
    m.set([p.x,.161,p.z],(scene[26]+id)*16+12)
  }
  for(const sign of [-1,1]){
    const right=sign===1
    const phase=cycle+(right?Math.PI:0)
    const ax=.18*sign
    const shoulder=offset(shoulders,body,ax,0)
    // The short paddle scoops under the chin. In crawl, the same paw
    // sweeps back below the surface and recovers high over the shoulder.
    const scoop=-.71-.97*Math.cos(phase)
    const reach=phase-Math.PI/2
    // Blend whole angles near each transition to keep arms moving through
    // opposite directions instead of cancelling the vectors at mid-stroke.
    const transition=t<2?.23:t<5?3.74:t<8?6.53:t<12?9.88:14.07
    const turns=Math.round((reach+tau*rate*(transition-t)+.7)/tau)
    const angle=mix(-.48,mix(scoop,reach-tau*turns,crawl),swimming)
    // Harry tucks each paw in line with his shoulder on entry, then sweeps wide.
    const tuck=seal?0:swimming*crawl*Math.max(0,Math.cos(phase))
    const spread=.43+.23*swimming+.12*Math.cos(phase)-.5*tuck
    const arm=seal
      ?axes(yaw,mix(-.48,1.17+.14*Math.sin(phase),swimming),sign*(.43+.36*swimming))
      :axes(yaw,angle,sign*spread)
    tips.push(offset(shoulder,arm,0,seal?-.32:-.31))
    const hx=sign*(seal?.055:.097),hy=seal?.055:.245
    const hip=offset(shoulders,body,hx,hy-.38)
    const beat=sign*Math.sin(2*cycle+.38)
    const leg=seal
      ?axes(yaw+.62*swimming*Math.sin(cycle-.65),pitch+.19*swimming*Math.cos(2*cycle),sign*.17)
      :axes(yaw,pitch+swimming*(.08+.53*beat),sign*.17)
    tips.push(offset(hip,leg,0,seal?-.27:-.245))
    if(pose){
      const base=(pose.scene[34]+id*6+Number(right))*16
      joint(pose.instances,base+32,shoulder,arm,ax,.38)
      joint(pose.instances,base+64,hip,leg,hx,hy)
    }
  }
  return {p,tips,swimming}
}

// Locate each downward water crossing on a fixed timeline. Joining midway
// or replaying at a different frame rate produces the same spray and rings.
function contacts(leader){
  const hits=[]
  for(const id of [2,3]){
    let last=swimmer(id,0,leader)
    for(let i=1;i<=15*40;i++){
      const t=i/40
      const now=swimmer(id,t,leader)
      if(now.swimming>.38)now.tips.forEach(([x,y,z],j)=>{
        const [px,py,pz]=last.tips[j]
        if(py<=water||y>water)return
        const f=(py-water)/(py-y)
        const power=Math.min(1,.3+(py-y)*15)*(j%2?.68:1)
        hits.push({at:t-(1-f)/40,x:mix(px,x,f),z:mix(pz,z,f),power})
      })
      last=now
    }
  }
  return hits.sort((a,b)=>a.at-b.at)
}

// Reuse one of the garden can's four matching blue beads, centred at its
// origin, so each droplet can follow its own short ballistic arc.
function bead(model){
  const stream=model('garden',1)
  const indices=stream.indices.slice(0,stream.indices.length/4)
  const vertices=stream.vertices.slice(0,(Math.max(...indices)+1)*36)
  const xyz=new Float32Array(vertices.buffer)
  for(let i=0;i<xyz.length;i+=9){xyz[i]+=.019;xyz[i+1]+=.0445}
  return {vertices,indices}
}

export function poolMotion({leader,model,reducedMotion}){
  const hits=reducedMotion?[]:contacts(leader)
  const drop=model&&bead(model)
  return (frame,time,reaction=0)=>{
    const swimmers=[2,3].map(id=>swimmer(id,time,leader,frame,id===3?reaction:0).p)
    const impacts=[]
    frame.swimWater={time,reduced:!!reducedMotion,swimmers,impacts}
    for(const {x,z,at,power} of hits){
      const age=time-at
      if(age<0)break
      if(age>1.2)continue
      impacts.push({x,z,age,power})
      if(!drop||age>.65)continue
      for(let i=0;i<6;i++){
        const a=at*33+i*2.4
        const speed=power*(.62+i*.18)
        const height=age*(power*(3.25-i*.29)-4.9*age)
        if(height<=0)continue
        const dx=x+speed*age*Math.cos(a),dz=z+speed*age*Math.sin(a)
        if(Math.abs(dx)>3.2||Math.abs(dz+3.5)>2.2)continue
        const spray=modelAt(drop,dx,water+height,dz,(2.18-.18*i)*power,a)
        spray.matrix[5]*=1.4
        const parts=frame.parts??=[]
        parts.push(spray)
      }
    }
  }
}
