import {modelAt} from './scene.js'

export const actions=['Catch starlight','Unwrap','Water flowers','Sit','Check mail','Knock','Send gifts','Trim tree']

// Each model call copies a mesh out of Wasm. Reuse it across frames and visits.
const meshes=new WeakMap()
export function play(frame,{kind,x,z,turn},elapsed,reduced,model){
  const duration=kind===3?Infinity:2500
  if(elapsed>=duration) return duration
  if(!meshes.has(model)) meshes.set(model,{})
  const cache=meshes.get(model)
  const yaw=turn*Math.PI/2, c=Math.cos(yaw), s=Math.sin(yaw)
  const t=reduced ? .5 : Math.max(0,elapsed)/2500
  const size=Math.min(1,t*7,(1-t)*7)
  const arc=Math.sin(Math.PI*t), spin=t*2*Math.PI
  function add(family,id,dx,y,dz,scale,heading=0,roll=0){
    if(scale<=0) return
    const mesh=cache[family+id]??=model(family,id)
    frame.parts.push(modelAt(mesh,x+c*dx+s*dz,y,z+c*dz-s*dx,scale,yaw+heading,roll))
  }

  if(kind===0){
    for(let i=0;i<3;i++){
      const a=spin+i*2*Math.PI/3
      add('guide',0,.51*Math.sin(a),1.31+t+.12*Math.sin(2*a),.51*Math.cos(a),.49*size,0,a)
    }
  }else if(kind===1){
    // A very small stool springs out of a completely ordinary box.
    add('trinkets',3,-.24+.24*arc,.62+.78*arc,-.09,.92*size,spin,.26*Math.sin(2*spin))
  }else if(kind===2){
    const tilt=.72*size
    const dx=.46+.28*Math.cos(spin)
    add('garden',0,dx,1.51,0,.62*size,0,tilt)
    const tip=dx-.62*size*(.86*Math.cos(tilt)+.18*Math.sin(tilt))
    const height=1.51+.62*size*(.18*Math.cos(tilt)-.86*Math.sin(tilt))
    if(size===1) for(let i=0;i<2;i++){
      const age=(t*6+i*.5)%1
      add('garden',1,tip,height-.51*age*age,0,.85)
    }
  }else if(kind===3){
    for(const side of [-1,1]){
      const rise=Math.min(1,t*4)
      add('trinkets',3,.61*side,0,.1,.46*rise,0,.12*Math.sin(spin)*side)
    }
  }else if(kind===4){
    add('garden',2,0,1.26+.61*arc,.43+.25*arc,1.15*size,.35*Math.sin(spin))
  }else if(kind===5){
    // The bird brought home a fish almost as big as its house.
    add('fish',1,.43*Math.sin(spin),1.38+.76*arc,.22+.29*arc,.87*size,0,.48*Math.cos(spin))
  }else if(kind===6){
    add('trinkets',1,0,.4+.86*t*t,.09+.62*t*t,.64*size,spin,-.15*t)
    for(let i=0;i<3;i++){
      const u=Math.max(0,t-.09*(i+1))
      add('guide',0,.17*Math.sin(i*2),.56+.86*u*u,.16+.62*u*u,.27*size,0,spin+i)
    }
  }else if(kind===7){
    for(let i=0;i<6;i++){
      const a=i*2+spin, r=.52-.055*i
      add('guide',0,r*Math.sin(a),.56+i*.16,r*Math.cos(a),.43*size,a)
    }
  }
  return duration
}
