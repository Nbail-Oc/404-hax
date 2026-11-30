import * as THREE from 'three';

const banks = [[44,62],[75,104],[117,150]];
const bridges = [
  {from:62,to:75,z:2},{from:62,to:75,z:-21},
  {from:104,to:117,z:2},{from:104,to:117,z:22}
];
const bridgeHeight = (t) => .385+1.45*Math.sin(Math.PI*t);

export function dessertFloor(x,z) {
  const bridge = bridges.find(({from,to,z:lane}) => x >= from && x <= to && Math.abs(z-lane) <= 2.12);
  if (bridge) return bridgeHeight((x-bridge.from)/(bridge.to-bridge.from));
  if (Math.abs(z-2) <= 2.4 && x>=39 && x<=44) return .385;
  if (z>=-35 && z<=35 && banks.some(([from,to])=>x>=from && x<=to)) return .385;
}

export function fitModel(model,size,longestSide=false) {
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const normalized = new THREE.Group();
  const extent = bounds.getSize(new THREE.Vector3());
  const scale = size/(longestSide ? Math.max(extent.x,extent.y,extent.z) : extent.y);
  model.position.sub(new THREE.Vector3(center.x,bounds.min.y,center.z));
  normalized.add(model);
  normalized.scale.setScalar(scale);
  const pivot = new THREE.Group();
  pivot.add(normalized);
  return pivot;
}

function material(base,pattern) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0,0,256,256);
  let seed = 17;
  const random = () => {
    seed = (1664525*seed+1013904223) >>> 0;
    return seed/4294967296;
  };
  if (pattern === 'milk') {
    for (let row=0;row<12;row++) {
      ctx.strokeStyle = row%3===0 ? '#fbf6ee' : row%3===1 ? '#bacdf5' : '#ceddfa';
      ctx.lineWidth = 7+random()*6;
      ctx.beginPath();
      for (let x=0;x<=256;x+=4) {
        const y = row*24+10*Math.sin(x*Math.PI/64+row*.48);
        if (x===0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
  } else {
    for (let i=0;i<2400;i++) {
      ctx.fillStyle = random()<.48 ? '#ffffff20' : '#39202234';
      const radius = .3+random()*2;
      ctx.fillRect(random()*256,random()*256,radius,radius);
    }
    if (pattern==='cookie' || pattern==='frosting') {
      for (let i=0;i<47;i++) {
        ctx.save();
        ctx.translate(random()*256,random()*256);
        ctx.rotate(random()*6);
        ctx.fillStyle = pattern==='cookie' ? '#7944228a' : ['#f63d71','#416dcd','#f6a531'][i%3];
        ctx.fillRect(-2,-1,3+random()*4,2.7);
        ctx.restore();
      }
    }
    if (pattern==='waffle' || pattern==='chocolate') {
      const tile = pattern==='waffle' ? 32 : 64;
      for (let y=0;y<256;y+=tile) for (let x=0;x<256;x+=tile) {
        ctx.strokeStyle = pattern==='waffle' ? '#fff1bc88' : '#f9b36d68';
        ctx.lineWidth = 4;
        ctx.strokeRect(x+2,y+2,tile-4,tile-4);
        ctx.strokeStyle = '#49221588';
        ctx.lineWidth = 2;
        ctx.strokeRect(x+6,y+6,tile-12,tile-12);
      }
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({map,roughness:pattern==='milk' ? .4 : .87});
}

export function buildDessertDistrict(models,gradient) {
  const group = new THREE.Group();
  group.name = 'Butterly Dessert District';
  const solids = [];
  const toon = (color,pattern) => new THREE.MeshToonMaterial({map:material(color,pattern).map,gradientMap:gradient});
  const crumb = toon('#e9ac62','cookie');
  const cocoa = toon('#87492f','chocolate');
  const waffle = toon('#efab55','waffle');
  const sponge = toon('#ffc981','cookie');
  const icing = toon('#fff0d7','frosting');
  const glaze = material('#f4bd7c','cookie');
  glaze.roughness = .31;
  glaze.metalness = .14;
  glaze.envMapIntensity = .46;
  const milk = material('#95addf','milk');
  milk.envMapIntensity = .9;
  milk.metalness = .2;
  const blue = toon('#2654b2','roof');
  const berry = toon('#ea779c','frosting');
  const crust = toon('#c27b48','cookie');
  const windowGlow = new THREE.MeshBasicMaterial({color:'#ffdb86'});
  windowGlow.color.multiplyScalar(2.2);
  const gold = new THREE.MeshStandardMaterial({color:'#edaf52',metalness:.18,roughness:.48});
  const deepBlue = new THREE.MeshStandardMaterial({color:'#15346d',roughness:.74});
  const cloud = new THREE.MeshBasicMaterial({color:'#fff4ed'});
  const box = new THREE.BoxGeometry();
  const wheel = new THREE.CylinderGeometry(1,1,1,28);
  const sphere = new THREE.SphereGeometry(1,12,8);
  const plank = new THREE.BoxGeometry();
  const gableShape = new THREE.Shape().moveTo(-2.43,0).lineTo(2.43,0).lineTo(0,1.29).lineTo(-2.43,0);
  const gable = new THREE.ShapeGeometry(gableShape);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 64;
  const shade = shadowCanvas.getContext('2d');
  const penumbra = shade.createRadialGradient(32,32,8,32,32,31);
  penumbra.addColorStop(0,'#41223772');
  penumbra.addColorStop(1,'#41223700');
  shade.fillStyle=penumbra;
  shade.fillRect(0,0,64,64);
  const houseShade = new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
  const make = (parent,geometry,paint,x,y,z,w,h,d) => {
    const mesh = new THREE.Mesh(geometry,paint);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  };
  const block = (parent,paint,x,y,z,w,h,d) => make(parent,box,paint,x,y,z,w,h,d);
  const round = (parent,paint,x,y,z,w,h,d) => make(parent,wheel,paint,x,y,z,w,h,d);
  const ball = (parent,paint,x,y,z,w,h,d) => make(parent,sphere,paint,x,y,z,w,h,d);
  const landmark = (name,height,x,y,z) => {
    const model = fitModel(models[name],height,true);
    model.name = name;
    model.position.set(x,y,z);
    group.add(model);
    return model;
  };
  const addSolid = (mesh) => {
    mesh.updateWorldMatrix(true,false);
    solids.push(new THREE.Box3().setFromObject(mesh));
  };

  for (const [from,to] of banks) {
    const width = to-from;
    const surface = crumb.clone();
    surface.map = crumb.map.clone();
    surface.map.repeat.set(width/5,14);
    surface.map.needsUpdate = true;
    const land = new THREE.PlaneGeometry(width,70);
    make(group,land,surface,(from+to)/2,.385,0,1,1,1).rotation.x = -Math.PI/2;
    block(group,crust,(from+to)/2,-1.1,0,width,2.9,70);
    block(group,glaze,(from+to)/2,.396,2,width,.03,4.5);
    for (let x=from+1.5;x<to;x+=2.7) round(group,waffle,x,.437,2,.77,.075,.77);
  }
  block(group,waffle,41.5,.32,2,5,.13,4.8);
  milk.map.repeat.set(3,2);
  make(group,new THREE.PlaneGeometry(114,105),milk,99,-.72,0,1,1,1).rotation.x = -Math.PI/2;

  for (const {from,to,z} of bridges) {
    const span = to-from;
    for (let i=0;i<22;i++) {
      const t=(i+.5)/22;
      const x=from+span*t, y=bridgeHeight(t);
      const slope=Math.atan(Math.PI*1.45*Math.cos(Math.PI*t)/span);
      make(group,plank,waffle,x,y-.105,z,span/22+.035,.21,4.5).rotation.z=slope;
      for (const side of [-1,1]) {
        block(group,icing,x,y-.09,z+side*2.28,span/22+.03,.16,.23).rotation.z=slope;
        if (i%4===0 || i===21) {
          addSolid(round(group,cocoa,x,y+.43,z+side*2.22,.16,.84,.16));
          ball(group,gold,x,y+.88,z+side*2.22,.17,.17,.17);
        }
      }
    }
    for (const side of [-1,1]) {
      const points = [];
      for (let i=0;i<22;i++) {
        const t=(i+.5)/22;
        const sag = .19*Math.abs(Math.sin(i*Math.PI/4));
        points.push(new THREE.Vector3(from+span*t,bridgeHeight(t)+.78-sag,z+side*2.22));
      }
      make(group,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),38,.043,5),deepBlue,0,0,0,1,1,1);
      for (let i=0;i<7;i++) {
        const x = from+(i+.5)*span/7;
        const y = bridgeHeight((x-from)/span);
        solids.push(new THREE.Box3(new THREE.Vector3(x-span/14,y-.23,z+side*2.22-.07),
          new THREE.Vector3(x+span/14,y+.98,z+side*2.22+.07)));
      }
      for (const x of [from+.25,to-.25]) {
        block(group,deepBlue,x,1.92,z+side*2.24,.045,.86,.62);
        ball(group,gold,x,2.23,z+side*2.24,.025,.11,.12);
      }
    }
  }

  function cottage(x,z,kind,scale=1) {
    const house = new THREE.Group();
    const front = z>2 ? -1 : 1;
    house.name = kind+' house';
    house.position.set(x,.385,z);
    house.rotation.y = front===1 ? 0 : Math.PI;
    house.scale.setScalar(scale);
    group.add(house);
    const walls=kind==='Chocolate' ? cocoa : kind==='Cake' ? sponge : crumb;
    const roof=kind==='Chocolate' ? cocoa : kind==='Cake' ? berry : blue;
    const body=block(house,walls,0,1.49,0,4.9,2.98,4.45);
    make(house,gable,walls,0,2.97,2.23,1,1,1);
    make(house,gable,walls,0,2.97,-2.23,1,1,1).rotation.y=Math.PI;
    round(house,cocoa,0,3.47,2.24,.36,.14,.36).rotation.x=Math.PI/2;
    round(house,windowGlow,0,3.47,2.32,.26,.08,.26).rotation.x=Math.PI/2;
    block(house,cocoa,0,3.47,2.37,.055,.5,.06);
    block(house,cocoa,0,3.47,2.37,.5,.055,.06);
    make(group,new THREE.PlaneGeometry(),houseShade,x+1,.39,z+1.2,8.2*scale,6.9*scale,1).rotation.x=-Math.PI/2;
    block(house,icing,0,.26,0,5.10,.19,4.58);
    for (const side of [-1,1]) {
      const angle=side*.47;
      block(house,roof,side*1.38,3.67,0,3.15,.30,5.02).rotation.z=-angle;
      block(house,icing,side*1.37,3.70,2.54,3.15,.19,.20).rotation.z=-angle;
      block(house,cocoa,side*1.46,1.65,2.24,1.01,1.17,.15);
      block(house,windowGlow,side*1.46,1.65,2.33,.72,.86,.055);
      block(house,cocoa,side*1.46,1.65,2.38,.07,.87,.055);
      block(house,cocoa,side*1.46,1.65,2.38,.72,.07,.055);
      for (let j=0;j<6;j++) {
        ball(house,icing,side*(.4+j*.40),3.20+.52*(2.4-j*.4),2.52,.22,.13,.16);
      }
    }
    round(house,walls,0,2.90,0,1.44,.32,1.36);
    addSolid(block(house,cocoa,0,.88,2.32,.91,1.74,.16));
    ball(house,gold,.28,.82,2.43,.07,.07,.07);
    block(house,icing,0,.1,2.72,1.18,.2,.74);
    block(house,cocoa,1.47,4.04,-1.05,.59,1.44,.63);
    block(house,icing,1.47,4.73,-1.05,.74,.26,.76);
    if (kind==='Cake') {
      block(house,berry,0,1.04,0,5,.19,4.52);
      block(house,icing,0,2.0,0,5,.17,4.52);
    }
    addSolid(body);
  }
  [
    [52,-7,'Cookie',1.1],[53,10,'Chocolate',1.06],[57,20,'Cake',.85],
    [81,-7,'Chocolate',1.24],[81,12,'Cookie',1.03],[90,-10,'Cake',1.22],
    [94,13,'Cookie',1.18],[98,-22,'Chocolate',.92],[88,24,'Cake',1.1],
    [122,-9,'Cookie',1.22],[124,13,'Cake',1.25],[137,17,'Chocolate',1.23],
    [140,-16,'Cake',1.35],[130,-23,'Cookie',1.06]
  ].forEach((house)=>cottage(...house));

  for (const [name,size,x,z,yaw] of [
    ['chocolate',2.6,56,-13,-.25],['glazed-donut',4.8,78,17,.32],['donut',4.3,97,-15,-.9],
    ['cake',3.4,86,-18,0],['birthday-cake',5.4,132,8,0]
  ]) {
    const prop = landmark(name,size,x,.385,z);
    prop.rotation.y = yaw;
    addSolid(prop);
  }

  for (const [x,z,height] of [[146,-13,12],[143,-24,8],[141,-9,7],[148,6,10],[138,3,6]]) {
    addSolid(round(group,sponge,x,height*.46,z,2.9,height*.9,2.9));
    round(group,icing,x,height*.56,z,3.02,.28,3.02);
    round(group,berry,x,height*.74,z,2.98,.26,2.98);
    round(group,icing,x,height*.92,z,3.08,.56,3.08);
    make(group,new THREE.ConeGeometry(1,1,18),blue,x,height*1.09,z,2.6,height*.36,2.6);
    round(group,gold,x,height*1.32,z,.065,1.2,.065);
    block(group,deepBlue,x+.42,height*1.34,z,.84,.39,.035);
    for (const side of [-1,1]) block(group,windowGlow,x+side*.8,height*.72,z+2.78,.44,.98,.12);
  }
  for (let i=0;i<33;i++) {
    const [from,to]=banks[i%banks.length];
    const x=from+2+((i*9.73)%(to-from-4));
    const z=(i%2 ? -1 : 1)*(25+(i*1.83)%9);
    const size=.45+(i%5)*.23;
    addSolid(ball(group,crust,x,.55,z,size,.54*size,size));
    ball(group,icing,x,.68+size*.31,z,size*.86,.28*size,size*.86);
  }
  for (const [x,z,size] of [[60.5,-5,1.15],[60.2,7,1.44],[59.7,-12,2.05],
    [76.4,-4,1.55],[75.8,8,1.25],[77,20,2.2],[102.8,-8,1.33],[118.2,-4,1.66],[119,10,1.3]]) {
    make(group,new THREE.PlaneGeometry(),houseShade,x+.5,.391,z+.28,size*3,size*2.6,1).rotation.x=-Math.PI/2;
    addSolid(ball(group,crust,x,.44+size*.25,z,size,.63*size,size*.74));
    ball(group,icing,x,.44+size*.66,z,.92*size,.27*size,.68*size);
    for (let i=0;i<4;i++) {
      const angle=i*Math.PI/2+.4;
      ball(group,icing,x+.74*size*Math.cos(angle),.48+size*.49,z+.54*size*Math.sin(angle),
        size*.25,size*.22,size*.23);
    }
  }
  for (const [x,y,z,s] of [[70,9,-22,2.8],[104,13,24,3.6],[132,16,-29,3.2]]) {
    ball(group,blue,x,y,z,s,s*1.25,s);
    round(group,gold,x,y-s*1.5,z,s*.2,.52,s*.2);
    for (const side of [-1,1]) block(group,gold,x+side*s*.19,y-s*1.23,z,.045,s*.5,.045);
  }
  for (const [x,y,z,s] of [[74,11,-33,2.4],[98,17,-28,3.2],[123,19,9,3.4],[144,15,30,3.3]]) {
    for (let i=0;i<5;i++) {
      ball(group,cloud,x+i*s*.5,y+(i%3)*s*.19,z+i*s*.74,s*.86,s*(.38+i%3*.11),s*.95);
    }
  }

  const portal = new THREE.TorusGeometry(3,.25,12,38);
  make(group,portal,blue,47,2.4,2,1,1,1).rotation.y=Math.PI/2;
  make(group,new THREE.TorusGeometry(3.23,.065,10,36),gold,47,2.4,2,1,1,1).rotation.y=Math.PI/2;
  for (const z of [-.85,4.85]) {
    solids.push(new THREE.Box3(new THREE.Vector3(46.72,.385,z-.22),new THREE.Vector3(47.28,3.3,z+.22)));
  }
  return {group,solids};
}
