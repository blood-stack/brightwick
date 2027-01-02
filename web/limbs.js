// Root, hinge and cuff along the bind axis, then signed hinge travel in mm.
// Elbows trail the reach, knees lead it. Keep grips and soles in place.
const arms=[[1000,818,592,-84],[940,758,532,-78],[380,296,211,-27],[380,310,262,-19]]
const legs=[[590,385,219,79],[550,365,160,77],[220,350,470,29],[245,190,140,17]]
const raised=[380,470,536,-24]
const paddle=[380,232,100,-40]
const kick=[245,162,70,28]
const fluke=[55,-66,-190,37]

// Bake the two segments once per wardrobe change. Three signed
// bytes beside each joint carry local Y/Z travel and the normal's X rotation.
export function skin({scene,indices,vertices,wardrobe}){
  const xyz=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.byteLength/4)
  const packed=new Int8Array(vertices.byteLength/36*4)
  for(let n=0;n<24;n++){
    const row=32+n*4, id=Math.floor(n/6), part=n%6
    const relaxed=id>=2 && (wardrobe&12288)
    const tail=id===2 && part>=4 && !relaxed
    const arm=relaxed?paddle:n===21?raised:arms[id]
    const leg=relaxed?(id===2?fluke:kick):legs[id]
    const [root,pivot,end,bend]=part<4?arm:leg
    for(let i=scene[row];i<scene[row]+scene[row+1];i++){
      const v=indices[i],k=4*v
      if(packed[k])continue
      packed[k]=n+1
      if(part<2)continue
      const y=xyz[v*9+1]*1000,z=xyz[v*9+2]*1000
      const axis=tail?-z:y
      const upper=(axis-root)/(pivot-root), lower=(axis-end)/(pivot-end)
      const weight=Math.min(upper,lower)
      if(weight<=0)continue
      const slope=bend/(upper<lower?pivot-root:pivot-end)
      const turn=slope/Math.hypot(1,slope)*Math.min(1,weight*3,Math.abs(axis-pivot)/48)
      const depth=tail?y-108:z
      const shift=-turn*depth
      packed[k+1]=Math.round(tail?bend*weight:shift)
      packed[k+2]=Math.round(tail?-shift:bend*weight)
      packed[k+3]=Math.round(127*turn)
    }
  }
  return packed
}

// Use torso-relative swing so turning the entire family or orbiting the
// camera cannot bend a joint. No clock or history to drift on replay.
export function pose({instances:m,scene,reducedMotion},flex){
  flex.fill(0)
  if(reducedMotion)return
  for(let n=0;n<24;n++){
    const part=n%6
    if(part<2)continue
    const k=(scene[34]+n)*16,b=k-part*16
    const alignment=m[b+4]*m[k+4]+m[b+5]*m[k+5]+m[b+6]*m[k+6]
    const swing=Math.max(0,1-alignment)
    // The trailing shin folds more than the reaching leg. Reverse for arms.
    const back=m[b+8]*m[k+4]+m[b+9]*m[k+5]+m[b+10]*m[k+6]
    const drive=part<4?-back:back
    // A planted foot has a much shorter arc than a free hand.
    const response=part<4?.042:.014
    flex[n]=swing/(swing+response)*(1+.26*drive)/1.26
  }
}
