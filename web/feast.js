import {frameActivity,joint,modelAt} from './scene.js'

// Chair signs, shoulder width and height, hip, neck and mouth in cast order.
const seats=[
  [-1,1,.19,1,.59,1.11,1.29],
  [1,1,.17,.94,.55,1.06,1.22],
  [-1,-1,.18,.38,.08,.44,.49],
  [1,-1,.18,.38,.245,.44,.59]
]
const names=['Kevin','Helen','Filippe','Harry']
const dishes=[[0,1.38,-.85],[-.864,1.34,-.85],[.864,1.34,-.85]]
// Start, server, guest, dish. The boys each add a second helping for the other.
const servings=[
  [1100,0,0,0],[1100,1,1,0],[3000,2,2,0],[3000,3,3,0],
  [4900,2,3,1],[4900,1,1,2],[6800,3,2,2],[6800,0,0,1]
]

export function open({root,actor,model,close,reducedMotion,cue}){
  const spoon=model('kitchen',18)
  const food=dishes.map((_,i)=>model('kitchen',15+i))
  root.innerHTML='<strong role="status" style="position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:50%;translate:-50% 0;width:max-content;max-width:94%;text-align:center;background:#fff3d9;color:#593625;padding:8px 14px;border-radius:20px"></strong>'
  const caption=root.firstElementChild
  let start,ms=0
  return {
    tableau:8,
    frame(now){
      start??=now
      ms=now-start
      if(ms>=14000)return close()
      const line=ms<1100?names[actor]+' calls everyone to dinner':
        ms<3000?'Kevin and Helen serve the vegan roast':
        ms<4900?'Filippe and Harry take a slice each':
        ms<6800?'Filippe scoops mashed potatoes for Harry':
        ms<8700?'Harry serves Filippe vegetables':'Everyone digs in!'
      if(caption.textContent!==line){
        if(ms>=1100)cue?.('glass_tap',.27,ms<4900?.9:1.13)
        caption.textContent=line
      }
    },
    view(frame,_w,h){
      frame.staged=true
      frame.smiling=ms>=8700
      frame.camera=frame.camera.slice()
      const {width,height}=frame.viewport
      const margin=(h-height)/2
      const yaw=reducedMotion?0:Math.PI/2*step((ms-8950)/3600)
      frameActivity(frame.camera,width,height,[0,1,-.85],[3.86,3.85],
        {tilt:.72,yaw,top:Math.max(0,40-margin),bottom:Math.max(0,60-margin)})
      frame.instances=frame.instances.slice()
      frame.actors=frame.actors.slice()
      frame.parts=[]
      const {instances:m,scene,parts}=frame
      function step(t){
        if(reducedMotion)return Number(t>=.5)
        t=Math.min(1,Math.max(0,t))
        return t*t*(3-2*t)
      }
      const hands=[]
      for(const [time,id,guest,dish] of servings){
        if(ms<time)continue
        const [sx,sz]=seats[guest]
        const [x,y,z]=dishes[dish]
        const t=(ms-time)/1600
        const move=step((t-.3)/.62)
        const lift=4*move*(1-move)
        const px=sx*(dish ? .55 : .7),pz=sz*.636-.85
        const tx=x+(dish?0:sx*.24)*(1-move)+(px-x)*move
        const ty=y+(1.082-y)*move+.35*lift
        const tz=z+(pz-z)*move
        if(t<1)hands[id]=[tx,ty+.14*(1-step(t/.3)),tz]
        if(t>=.3)parts.push(modelAt(food[dish],tx,ty,tz))
      }
      seats.forEach(([sx,sz,width,shoulder,hip,neck,mouth],id)=>{
        const settle=step((ms-(id===actor?0:180))/850)
        const yaw=Math.atan2(-sx,-sz),c=Math.cos(yaw),s=Math.sin(yaw)
        const x=sx*1.096,z=sz*1.096-.85
        const base=[.13,.17,.86,.735][id]+.19*(1-settle)
        const k=scene[34]*16+id*96
        const shadow=(scene[26]+scene[27]-4+id)*16
        m[shadow+12]=x
        m[shadow+14]=z
        frame.actors.set([x,z,yaw,0],id*4)
        const eating=ms>=8700
        const phase=(ms-8700+id*230)%2350
        const bite=eating?step(phase/800)-step((phase-1250)/810):0
        const nod=reducedMotion?0:.065*Math.sin(ms*.008+id)
        joint(m,k,0,0,0,x,base,z,0,0,yaw)
        joint(m,k+16,0,neck,0,x,base+neck,z,.18-.24*bite+nod,0,
          yaw+(id>=2 && ms>=4900 && !eating?-.5*sx:0))
        for(const side of [-1,1]){
          const leg=id===2?-.22:0
          joint(m,k+(side<0?64:80),0,hip,leg,x+s*leg,base+hip,z+c*leg,
            id===2?0:-1.42*settle,0,yaw)
        }
        joint(m,k+48,width,shoulder,0,x+c*width,base+shoulder,z-s*width,
          id%2?1.35:-1.18,0,yaw)
        const ax=x-c*width,ay=base+shoulder,az=z+s*width
        if(eating){
          const reach=.59-(id<2 ? .38 : .3)*bite
          hands[id]=[x+s*reach,1.19+(base+mouth-1.19)*bite,z+c*reach]
        }
        const hand=hands[id]
        if(!hand){
          joint(m,k+32,-width,shoulder,0,ax,ay,az,-1.1,0,yaw)
          return
        }
        const [tx,ty,tz]=hand
        const dx=tx-ax,dz=tz-az,span=Math.hypot(dx,dz)
        const heading=Math.atan2(dx,dz)
        joint(m,k+32,-width,shoulder,0,ax,ay,az,-Math.atan2(span,ay-ty),0,heading)
        // Stretch along the handle only, keeping the bowl level on a long reach.
        const length=Math.max(.19,Math.hypot(span,ay-ty)-(id<2 ? .43 : .17))
        const tool=modelAt(spoon,tx,ty,tz,eating ? .68 : 1,Math.atan2(dz,-dx),Math.atan2(ay-ty,span))
        for(let j=0;j<3;j++)tool.matrix[j]*=length/(eating ? .68 : 1)
        parts.push(tool)
        if(eating && phase<1250)parts.push(modelAt(food[[1,2,2,1][id]],tx,ty+.024,tz,.48))
      })
    }
  }
}
