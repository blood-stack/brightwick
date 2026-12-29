// Group-zero meshes share one draw. Summarize their silhouettes in half-meter
// slices when the mesh changes, so a high ray can skim past a sloping roof.
export function sightlines({vertices,indices,scene,objects}) {
  const xyz=new Float32Array(vertices.buffer,vertices.byteOffset,vertices.length/4)
  const bands=[]
  const blocked=new Set()
  let start=scene[0]
  for(let id=0;id<objects.length && objects[id];id++) {
    const end=scene[0]+objects[id]
    const slices=[]
    for(let i=start;i<end;i+=3) {
      const a=indices[i],b=indices[i+1],c=indices[i+2]
      if(vertices[a*36+35]===22) continue
      const top=Math.max(xyz[9*a+1],xyz[9*b+1],xyz[9*c+1])
      if(top<.4) continue
      const bottom=Math.min(xyz[9*a+1],xyz[9*b+1],xyz[9*c+1])
      for(let k=Math.max(0,Math.floor(bottom*2));k<=Math.floor(top*2);k++) {
        const band=slices[k]??={id,minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity,low:k*.5,high:0}
        band.minX=Math.min(band.minX,xyz[9*a],xyz[9*b],xyz[9*c])
        band.maxX=Math.max(band.maxX,xyz[9*a],xyz[9*b],xyz[9*c])
        band.minZ=Math.min(band.minZ,xyz[9*a+2],xyz[9*b+2],xyz[9*c+2])
        band.maxZ=Math.max(band.maxZ,xyz[9*a+2],xyz[9*b+2],xyz[9*c+2])
        band.high=Math.max(band.high,Math.min(top,band.low+.5))
      }
    }
    bands.push(...slices.filter(Boolean))
    start=end
  }

  return ({camera:m,player,actors,staged,groupActors})=>{
    blocked.clear()
    const targets=groupActors??actors
    const firstActor=groupActors?0:player, lastActor=groupActors?3:player
    // Inverse direction of the orthographic ray from the walker's feet to
    // the lens, in vertical meters. An axis-aligned view has infinite slope.
    const ix=m[6]/(m[2]||1e-10),iz=m[6]/(m[10]||1e-10)
    if(!staged) for(let id=firstActor;id<=lastActor;id++){
      const x=targets[id*4],z=targets[id*4+1]
      for(const b of bands) {
        if(blocked.has(b.id)) continue
        const x1=(b.minX-x-.24)*ix, x2=(b.maxX-x+.24)*ix
        const z1=(b.minZ-z-.24)*iz, z2=(b.maxZ-z+.24)*iz
        const near=Math.max(.03,b.low-1.6,Math.min(x1,x2),Math.min(z1,z2))
        const far=Math.min(b.high-.09,Math.max(x1,x2),Math.max(z1,z2))
        if(near<far) blocked.add(b.id)
      }
    }
    return [...blocked].sort((a,b)=>a-b)
  }
}
