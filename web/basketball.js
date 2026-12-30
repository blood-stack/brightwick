import {modelAt} from './scene.js'

function artwork(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=256
  const c=canvas.getContext('2d')
  c.fillStyle='#101010'
  c.fillRect(0,0,256,256)
  c.fillStyle='#222'
  for(let y=0;y<256;y+=4){
    for(let x=y%8?2:0;x<256;x+=4)c.fillRect(x,y,2,2)
  }
  c.fillStyle=c.strokeStyle='#ff1024'
  c.lineWidth=7
  c.stroke(new Path2D('M0 145 Q128 132 256 137 M68 0 C-6 80 0 202 74 256 M230 18 C-30 9 -10 261 236 229'))
  c.fill(new Path2D('M100 50 C55 104 79 134 124 111 L222 62 L129 84 C104 90 89 78 100 50'))
  c.font='italic 900 48px sans-serif'
  c.textAlign='center'
  c.fillText('ELITE',145,192,136)
  return canvas
}

// Only the front hemisphere is visible. Project the print straight onto it.
function hemisphere(){
  const steps=32, rings=8
  const vertices=new Uint8Array((1+rings*steps)*36)
  const floats=new Float32Array(vertices.buffer)
  const indices=[]
  function vertex(i,x,y,z){
    floats.set([.155*x,.155*y,.155*z,x,y,z,.5+.5*x,.5-.5*y],9*i)
    vertices.set([255,255,255,24],36*i+32)
  }
  vertex(0,0,0,1)
  for(let r=1;r<=rings;r++){
    const angle=r*Math.PI/(2*rings), radius=Math.sin(angle)
    const start=1+(r-1)*steps
    for(let j=0;j<steps;j++){
      const a=j*2*Math.PI/steps
      const i=start+j, next=start+(j+1)%steps
      vertex(i,radius*Math.cos(a),radius*Math.sin(a),Math.cos(angle))
      if(r===1)indices.push(0,i,next)
      else indices.push(i-steps,i,next,next,next-steps,i-steps)
    }
  }
  return {vertices,indices:new Uint32Array(indices),image:artwork}
}

export function basketball(props,position,camera){
  props.basketball??=hemisphere()
  const part=modelAt(props.basketball,...position)
  // Orthographic camera rows give screen right, up and negative depth.
  for(let i=0;i<3;i++){
    const length=Math.hypot(camera[i],camera[i+4],camera[i+8])*(i===2?-1:1)
    for(let j=0;j<3;j++)part.matrix[4*i+j]=camera[4*j+i]/length
  }
  return part
}
