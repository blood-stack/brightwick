// Keep unaffected scenery batched. Group zero is a single indexed mesh,
// the other groups repeat one mesh with a compacted list of transforms.
export function solidRanges(scene,group,faded,draw){
  const row=group*4,first=scene[row],count=scene[row+1],base=scene[row+2],amount=scene[row+3]
  let start=first,instance=base
  for(const item of faded){
    if(item.group!==group)continue
    if(group===0){
      draw(start,item.start-start,base,amount)
      start=item.start+item.count
    }else{
      draw(first,count,instance,item.instance-instance)
      instance=item.instance+1
    }
  }
  draw(start,first+count-start,instance,base+amount-instance)
}

// Resolve the nearest surface before blending. Eight overlapping layers of
// branches then have the same opacity as one, even without multisampling.
export function blendFront(gl,faded,draw){
  gl.colorMask(false,false,false,false)
  gl.depthMask(true)
  for(const item of faded)draw(item)
  gl.colorMask(true,true,true,true)
  gl.depthMask(false)
  gl.depthFunc(gl.EQUAL)
  gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA)
  for(const item of faded){
    gl.blendColor(0,0,0,item.opacity)
    draw(item)
  }
  gl.blendColor(0,0,0,0)
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.depthFunc(gl.LESS)
}
