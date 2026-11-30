const cellSize = 4;
export const playerRadius = .31;
export const playerHeight = 1.67;
export const stepHeight = .19;

export function indexSolids(boxes) {
  const cells = new Map();
  const key = (x,z) => x+','+z;
  for (const box of boxes) {
    const {min,max} = box;
    if (max.y-min.y<.045) continue;
    for (let x=Math.floor((min.x-playerRadius)/cellSize);x<=Math.floor((max.x+playerRadius)/cellSize);x++) {
      for (let z=Math.floor((min.z-playerRadius)/cellSize);z<=Math.floor((max.z+playerRadius)/cellSize);z++) {
        const index = key(x,z);
        if (!cells.has(index)) cells.set(index,[]);
        cells.get(index).push(box);
      }
    }
  }
  return (x,z) => cells.get(key(Math.floor(x/cellSize),Math.floor(z/cellSize))) ?? [];
}

export function overlapsXZ(box,x,z,radius=0) {
  const dx=Math.max(box.min.x-x,0,x-box.max.x);
  const dz=Math.max(box.min.z-z,0,z-box.max.z);
  return dx*dx+dz*dz<=radius*radius;
}
