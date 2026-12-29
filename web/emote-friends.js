import {dance} from './emotes.js'
import {frameActivity} from './scene.js'

const ease=t=>t*t*(3-2*t)

export function respond(frame,index,elapsed,reduced,width,height){
  if(frame.room || reduced) return false
  gather(frame,elapsed,width,height,index)
  return true
}

// Walking is paused. Derive every pose from the same fixed starting points
// so a held photo can replay even a half-finished step.
export function gather(frame,elapsed,width,height,index,heading=0){
  const portrait=index===undefined
  // Frame the plaza diagonally so the tree stays beside the group.
  if(portrait && !frame.room) heading+=.55
  const {player,scene,instances,camera}=frame
  const actors=frame.actors.slice(), p=player*4
  const x=actors[p],z=actors[p+1],yaw=portrait?heading:actors[p+2]
  const side=x>0?-1:1
  const c=Math.cos(heading),s=Math.sin(heading)
  const friends=[0,1,2,3].filter(id=>id!==player)
  // Keep left-to-right order on the way in. Give the lead an inside spot.
  friends.sort((a,b)=>side*(actors[a*4]-actors[b*4]))
  const slots=[-1,1,2], gap=portrait?1.04:1.38
  function pose(id){
    if(portrait) dance({...frame,actors,player:id},5,240,false,0)
    else dance({...frame,actors,player:id},index,elapsed)
  }
  if(portrait){
    actors[p+2]=yaw
    pose(player)
    frame.ensemble=true
    frame.smiling=true
  }
  for(const [i,id] of friends.entries()){
    const k=id*4, slot=side*slots[i]*gap
    // Indoor frames only store the leader's shadow. Enter from the sides.
    if(frame.room){
      actors[k]=x+Math.sign(slot)*(3+i)
      actors[k+1]=z
    }
    const depth=portrait?(id<2?-.22:.2):(i===2?-.18:-.65)
    const dx=x+c*slot+s*depth-actors[k], dz=z-s*slot+c*depth-actors[k+1]
    const distance=Math.hypot(dx,dz)
    const duration=Math.min(2020,560+distance*145)
    const t=Math.min(1,Math.max(0,(elapsed-130-i*65)/duration))
    const progress=ease(t)
    actors[k]+=dx*progress
    actors[k+1]+=dz*progress
    if(!frame.room){
      const shadow=(scene[26]+scene[27]-5+id)*16
      instances[shadow+12]=actors[k]
      instances[shadow+14]=actors[k+1]
    }
    if(t<1){
      if(!t && !frame.room) continue
      const run=Math.atan2(dx,dz)
      const start=actors[k+2]
      const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
      const facing=start+turn(start,run)*ease(Math.min(1,t*5))
      actors[k+2]=facing+turn(facing,yaw)*ease(Math.max(0,(t-.72)/.28))
      const stride=Math.sin(progress*Math.PI*Math.max(4,Math.round(distance*2)))
      dance({...frame,actors,player:id},index??5,Math.max(240,elapsed),false,stride)
    } else {
      actors[k+2]=yaw
      pose(id)
    }
  }
  frame.groupActors=actors
  const pull=ease(Math.min(1,elapsed/800))
  const offset=side*gap*.5*pull
  frame.photoCenter=[x+c*offset,portrait?.85:.95,z-s*offset-(portrait?0:.32*pull)]
  frameActivity(camera,width,height,frame.photoCenter,portrait?[4.8,3.05]:[4.5+1.6*pull,3.6],
    {tilt:frame.room?.26:portrait?.57:.8,yaw:portrait?heading:-side*.18})
}
