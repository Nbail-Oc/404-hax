export async function createTinView(canvas) {
  const [THREE,{GLTFLoader},{MeshoptDecoder},{RoomEnvironment},{DecalGeometry}] = await Promise.all([
    import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/libs/meshopt_decoder.module.js'),
    import('three/addons/environments/RoomEnvironment.js'),import('three/addons/geometries/DecalGeometry.js')
  ]);
  const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(environment,.04).texture;
  environment.dispose();
  pmrem.dispose();
  const key = new THREE.DirectionalLight(0xffffff,1.2);
  key.position.set(2,3,4);
  const rim = new THREE.DirectionalLight(0x9ec0ff,.9);
  rim.position.set(-3,1.5,-2);
  scene.add(key,rim);
  const place = new THREE.Group();
  const spin = new THREE.Group();
  place.add(spin);
  scene.add(place);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const {scene:model} = await loader.loadAsync(new URL('./butterly-tin.glb',import.meta.url).href);
  const bounds = new THREE.Box3().setFromObject(model);
  const modelHeight = bounds.getSize(new THREE.Vector3()).y;
  model.position.sub(bounds.getCenter(new THREE.Vector3()));
  let surface;
  model.traverse((object) => {
    if (!object.isMesh) return;
    surface ??= object;
    smoothTinNormals(THREE,object.geometry);
    object.material.envMapIntensity = 1.25;
    object.material.metalness = 1;
    object.material.roughness = 1;
    object.material.normalScale.multiplyScalar(.65);
  });
  spin.add(model);
  spin.updateWorldMatrix(true,true);
  await document.fonts.load('170px "Kaushan Script"');
  if (surface) paintLabel(THREE,DecalGeometry,surface,spin);
  return {THREE,renderer,scene,place,spin,modelHeight};
}

function smoothTinNormals(THREE, geometry) {
  const {position,normal} = geometry.attributes;
  const index = geometry.index;
  const groups = new Map();
  const vertexGroups = [];
  const a = new THREE.Vector3(), b = a.clone(), c = a.clone(), face = a.clone();
  for (let vertex=0;vertex<position.count;vertex++) {
    a.fromBufferAttribute(position,vertex);
    const key = [a.x,a.y,a.z].join(',');
    if (!groups.has(key)) groups.set(key,new THREE.Vector3());
    vertexGroups.push(groups.get(key));
  }
  for (let i=0;i<index.count;i+=3) {
    const first = index.getX(i), second = index.getX(i+1), third = index.getX(i+2);
    a.fromBufferAttribute(position,first);
    b.fromBufferAttribute(position,second).sub(a);
    c.fromBufferAttribute(position,third).sub(a);
    face.crossVectors(b,c);
    vertexGroups[first].add(face);
    vertexGroups[second].add(face);
    vertexGroups[third].add(face);
  }
  for (const vector of groups.values()) vector.normalize();
  const values = new Float32Array(position.count*3);
  for (let vertex=0;vertex<position.count;vertex++) {
    a.fromBufferAttribute(normal,vertex);
    const smooth = vertexGroups[vertex];
    (smooth.dot(a) > .5 ? smooth : a).toArray(values,vertex*3);
  }
  geometry.setAttribute('normal',new THREE.BufferAttribute(values,3));
}

function paintLabel(THREE, DecalGeometry, mesh, spin) {
  const v = (x,y,z) => new THREE.Vector3(x,y,z);
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  const centre = mesh.localToWorld(v(.8797,.6389,.1653));
  const z = v(.975,.12,.16).applyNormalMatrix(normalMatrix);
  const x = v(-.19,.98,0).transformDirection(mesh.matrixWorld).cross(z).normalize();
  const y = z.clone().cross(x).normalize();
  const basis = new THREE.Matrix4().makeBasis(x,y,z);
  const orientation = new THREE.Euler().setFromRotationMatrix(basis);
  const dimensions = v(1,.42,.24).multiply(mesh.getWorldScale(v(0,0,0)));
  const projected = new DecalGeometry(mesh,centre,orientation,dimensions);
  const input = projected.attributes;
  const points = [], normals = [], uvs = [], indices = [], surfaceDepths = [];
  const radius = .45;
  const curve = (lateral) => Math.sqrt(radius**2-lateral**2)-radius;
  for (let i=0;i<input.position.count;i+=3) {
    const face = v(0,0,0);
    for (let j=i;j<i+3;j++) face.add(v(0,0,0).fromBufferAttribute(input.normal,j));
    if (face.normalize().dot(z) <= .86) continue;
    for (let j=i;j<i+3;j++) {
      const offset = v(0,0,0).fromBufferAttribute(input.position,j).sub(centre);
      if (Math.abs(offset.dot(y)) < dimensions.y*.36) surfaceDepths.push(offset.dot(z)-curve(offset.dot(x)));
    }
  }
  projected.dispose();
  if (!surfaceDepths.length) return;
  surfaceDepths.sort((a,b) => a-b);
  const rise = surfaceDepths[Math.floor(surfaceDepths.length*.99)] + .004;
  const columns = 36;
  for (let row=0;row<2;row++) for (let col=0;col<=columns;col++) {
    const fraction = col/columns;
    const lateral = (fraction-.5)*dimensions.x*1.10;
    const normal = z.clone().addScaledVector(x,lateral/radius).normalize();
    const point = centre.clone().addScaledVector(x,lateral).addScaledVector(y,(row-.5)*dimensions.y*.75).addScaledVector(z,rise+curve(lateral));
    points.push(point.x,point.y,point.z);
    normals.push(normal.x,normal.y,normal.z);
    uvs.push(fraction,row);
    if (row && col) {
      const corner = row*(columns+1)+col;
      indices.push(corner-columns-2,corner-columns-1,corner,corner-columns-2,corner,corner-1);
    }
  }
  const texture = document.createElement('canvas');
  texture.width = 1024;
  texture.height = 400;
  const ctx = texture.getContext('2d');
  const paper = ctx.createLinearGradient(0,0,0,400);
  paper.addColorStop(0,'#f3ede0');
  paper.addColorStop(1,'#e9e1d0');
  ctx.fillStyle = paper;
  ctx.fillRect(0,0,1024,400);
  ctx.fillStyle = '#1a3fa8';
  ctx.save();
  ctx.translate(512,186);
  ctx.rotate(-.06);
  ctx.font = '170px "Kaushan Script"';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Butterly',0,0);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(250,300);
  ctx.bezierCurveTo(420,262,640,256,800,262);
  ctx.bezierCurveTo(640,266,430,276,262,316);
  ctx.closePath();
  ctx.fill();
  const pixels = ctx.getImageData(0,0,1024,400);
  for (let row=0;row<400;row++) for (let col=0;col<1024;col++) {
    pixels.data[(row*1024+col)*4+3] = 255*THREE.MathUtils.clamp(Math.min(col/50,(1023-col)/50,row/34,(399-row)/34),0,1);
  }
  ctx.putImageData(pixels,0,0);
  const map = new THREE.CanvasTexture(texture);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geometry.setIndex(indices);
  const material = new THREE.MeshStandardMaterial({map,transparent:true,roughness:.42,metalness:0,envMapIntensity:1.1,polygonOffset:true,polygonOffsetFactor:-4,depthWrite:false});
  spin.add(new THREE.Mesh(geometry,material));
}
