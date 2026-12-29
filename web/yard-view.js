import {frameActivity} from './scene.js'
import {sit} from './bench.js'
import {items} from './market.js'
import {play as festival} from './festival-play.js'
import {play as trinkets} from './trinket-play.js'

function sitFacing(frame,piece,yaw,ms,reduced){
  frame.staged=true
  const {x,z}=piece
  const c=Math.cos(yaw),s=Math.sin(yaw), id=frame.player
  frame.actors=frame.actors.slice()
  const m=frame.instances=frame.instances.slice()
  sit(frame,id,0,0,ms,reduced)
  const start=frame.scene[34]*16+id*96
  for(let i=start;i<start+96;i+=16){
    for(let j=i;j<i+16;j+=4){
      const u=m[j],v=m[j+2]
      m[j]=c*u+s*v
      m[j+2]=c*v-s*u
    }
    m[i+12]+=x-s*.1
    m[i+14]+=z-c*.1
  }
  frame.actors.set([x+s*.16,z+c*.16,yaw,0],id*4)
}

export function yardView(frame,w,h,piece,ms,reduced,model) {
  const {kind,x,z,turn}=piece
  const item=items.find(it=>it.kind===kind)
  const large=item.family==='festival',seat=kind==='mushroom'||kind==='swing'
  const yaw=turn*Math.PI/2
  frame.parts=[]
  if(seat) sitFacing(frame,piece,yaw,ms,reduced)
  const play=large?festival:trinkets
  play(frame,{kind:item.id,x,z,turn},ms,reduced,model)
  // Approach from either side. Frame both subjects and favor the painted front.
  const dx=frame.actors[4*frame.player]-x,dz=frame.actors[4*frame.player+1]-z
  const approach=Math.atan2(dx,dz)
  const angle=seat?yaw-.32:approach+(Math.sin(approach-yaw)>0?-1.19:1.19)
  frame.photoCenter=[x+dx*.33,kind==='mill'?2.08:large?1.42:1.1,z+dz*.33]
  const height=kind==='mill'?5.45:large?4.45:3.7
  const width=Math.max(large?5.8:4.35,1.4*Math.hypot(dx,dz)+1.6)
  frameActivity(frame.camera,w,h,frame.photoCenter,[width,height],{tilt:.44,yaw:angle,top:44,bottom:76})
  return seat
}
