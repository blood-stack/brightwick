// Orthographic close-up in the space between the controls. Keep the room,
// models and controls on the same projection even when a phone rotates.
export function frameActivity(m,width,height,[x,y,z],[w,h],{top=0,bottom=0,left=0,right=0,tilt=.86,yaw=0}={}) {
  const pixels=Math.max(1,Math.min((width-left-right)/w,(height-top-bottom)/h))
  const sx=2*pixels/width, sy=2*pixels/height
  const c=Math.cos(tilt), s=Math.sin(tilt)
  const a=Math.cos(yaw), b=Math.sin(yaw), depth=b*x+a*z
  m.set([
    sx*a,-s*sy*b,-c*b/32,0, 0,c*sy,-s/32,0, -b*sx,-s*sy*a,-c*a/32,0,
    (left-right)/width-(a*x-b*z)*sx,(bottom-top)/height+(s*depth-c*y)*sy,(s*y+c*depth)/32,1
  ])
  return pixels
}

export function anchor(button,m,x,y,z) {
  button.style.left=(1+m[0]*x+m[4]*y+m[8]*z+m[12])*50+'%'
  button.style.top=(1-m[1]*x-m[5]*y-m[9]*z-m[13])*50+'%'
}

// Local roll comes before the heading so a pouring tool can face either way.
export function modelAt(mesh,x,y,z,scale=1,yaw=0,roll=0) {
  const c=Math.cos(yaw), s=Math.sin(yaw), u=Math.cos(roll)*scale, v=Math.sin(roll)*scale
  const matrix=new Float32Array([
    c*u,v,-s*u,0, -c*v,u,s*v,0, s*scale,0,c*scale,0, x,y,z,1
  ])
  return {mesh,matrix}
}

// Write a rigid joint about a model pivot, placing that pivot at a world
// point. Matrix columns are Ry(heading) Rz(roll) Rx(pitch), as in sit().
export function joint(m,k,px,py,pz,x,y,z,pitch,roll,yaw){
  const a=Math.cos(roll),b=Math.sin(roll),c=Math.cos(yaw),s=Math.sin(yaw)
  const d=Math.cos(pitch),e=Math.sin(pitch)
  m.set([c*a,b,-s*a,0, s*e-c*b*d,a*d,c*e+s*b*d,0,
    s*d+c*b*e,-a*e,c*d-s*b*e,0, 0,0,0,1],k)
  m[k+12]=x-m[k]*px-m[k+4]*py-m[k+8]*pz
  m[k+13]=y-m[k+1]*px-m[k+5]*py-m[k+9]*pz
  m[k+14]=z-m[k+2]*px-m[k+6]*py-m[k+10]*pz
}
