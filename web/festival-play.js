import {modelAt} from './scene.js'

export const actions=['','Light the arch','Share pancakes','Make a wish','Swing','Catch the wind']

// The runtime copies each model out of Wasm. Share those immutable copies across frames.
let star,pancakes,drops

export function play(frame,{kind,x,z,turn},elapsed,reduced,model) {
  const duration=kind===4?Infinity:3200
  if(elapsed>=duration) return duration
  const yaw=turn*Math.PI/2, c=Math.cos(yaw), s=Math.sin(yaw)
  const t=reduced ? .5 : (elapsed%3200)/3200, phase=t*2*Math.PI
  const size=reduced || kind===4?1:Math.min(1,t*6,(1-t)*6)
  function add(mesh,u,y,v,scale,roll=0) {
    if(scale*size<=0) return
    frame.parts.push(modelAt(mesh,x+c*u+s*v,y,z+c*v-s*u,scale*size,yaw,roll))
  }
  star??=model('guide',0)
  if(kind===1) {
    // A wave of light runs from foot to foot over the bow.
    for(let i=-4;i<=4;i++) {
      const a=i*.39
      add(star,1.2*Math.sin(a),2+1.2*Math.cos(a),.62,.5+.23*Math.cos(phase-i*.7))
    }
  } else if(kind===2) {
    pancakes??=model('kitchen',8)
    add(pancakes,0,1.14+.09*Math.sin(phase),.9,1.1)
    for(let i=0;i<4;i++) {
      const a=phase+i*Math.PI/2
      add(star,.73*Math.cos(a),1.64+.18*Math.sin(a),.9+.55*Math.sin(a),.39,a)
    }
  } else if(kind===3) {
    drops??=model('garden',1)
    add(star,0,.93+1.9*t,.57+.77*t,.92,phase)
    for(let i=-2;i<=2;i++) {
      const p=(t*2+Math.abs(i)*.12)%1
      add(drops,i*(.12+.36*p),.94+3.7*p*(1-p),.48+.65*p,.98,i*(.3-p))
    }
  } else if(kind===4) {
    for(let i=0;i<6;i++) {
      const p=(t+i/6)%1, side=i%2?1:-1
      add(star,side*(.77+.64*p),1.1+1.27*p,.56,.44*Math.sin(p*Math.PI),side*p)
    }
  } else if(kind===5) {
    for(let i=0;i<4;i++) {
      const a=.56+phase+i*Math.PI/2
      add(star,-1.53*Math.sin(a),2.79+1.53*Math.cos(a),1.38,.65,a)
      add(star,-1.39*Math.sin(a-.29),2.79+1.39*Math.cos(a-.29),1.38,.29,a)
    }
  }
  return duration
}
