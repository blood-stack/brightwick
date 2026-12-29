import {dance} from './emotes.js'
import {frameActivity,modelAt} from './scene.js'

export function snowball({scene,indices,vertices}){
  const ids=indices.slice(scene[20],scene[20]+scene[21])
  const first=Math.min(...ids),end=Math.max(...ids)+1
  return {vertices:vertices.slice(first*36,end*36),indices:ids.map(i=>i-first)}
}

const clamp=t=>Math.max(0,Math.min(1,t))

export function volley(index,x,z,reduced=false){
  let ball,score=0,time=0,returning=false
  const ready=()=>!returning && time>=950 && time<1550
  const missed=()=>!returning && time>=1550
  return {
    get score(){return score},
    get finished(){return missed() ? time>=2500 : score===3 && time>=1450},
    get label(){
      if(missed()) return 'Splat!'
      if(returning) return score===3 ? 'Perfect!' : score+' in a row!'
      return ready() ? 'Catch!' : 'Get ready…'
    },
    step(ms){
      time+=ms
      if(returning && score<3 && time>=880){
        returning=false
        time-=880
      }
    },
    hit(){
      if(!ready()) return false
      returning=true
      time=0
      score++
      return true
    },
    view(frame,width,height){
      ball??=snowball(frame)
      const {player,scene}=frame
      frame.camera=frame.camera.slice()
      frame.instances=frame.instances.slice()
      frame.actors=frame.actors.slice()
      frameActivity(frame.camera,width,height,[x+.83,1,z],[3.7,3.2],{tilt:.37,top:12,bottom:height<470?88:42})
      frame.actors.set([x+1.7,z+.24,-.34,0],player*4)
      dance(frame,4,240)
      const hand=player<2?1.15:.55
      const t=returning ? 1-clamp(time/560) : clamp((time-300)/650)
      const drop=missed()?clamp((time-1550)/320):0
      const px=x+.62+.62*t+.19*drop,pz=z+.13+.07*t+.43*drop
      const py=1.33+(hand-1.33)*t+(reduced?0:2.4*t*(1-t))-(hand-.1)*drop*drop
      const parts=frame.parts=[modelAt(ball,px,py,pz,.36)]
      if(reduced) return
      if(drop===1){
        const splat=parts[0].matrix
        splat[0]=splat[10]=.68
        splat[5]=.09
        splat[13]=.03
      }
      const bounce=returning ? Math.sin(Math.PI*clamp((time-560)/320)) : 0
      frame.snowBounce={index,amount:bounce}
      const pulse=returning ? Math.sin(Math.PI*clamp(time/300)) : 0
      const start=scene[34]*16+player*96
      for(let i=start;i<start+96;i+=16){
        for(let j=1;j<16;j+=4) frame.instances[i+j]*=1-.09*pulse
      }
      const burst=returning ? time : time-1870
      if(burst>=0 && burst<420){
        const u=burst/420
        for(let i=0;i<10;i++){
          const angle=i*2.4
          parts.push(modelAt(ball,x+1.24+.19*drop+.52*u*Math.cos(angle),
            (returning?hand:.1)+u*(1.5+.35*Math.sin(i)-1.5*u),
            z+.2+.43*drop+.42*u*Math.sin(angle),.12*(1-u)))
        }
      }
    }
  }
}
