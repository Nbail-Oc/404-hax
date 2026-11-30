import * as THREE from 'three';

const figures = {
  astronaut: {hip:.255,knee:.145,ankle:.046,leg:.09,shoulder:[.13,.457],elbow:[.23,.392],hand:[.355,.304],head:.51},
  milk: {hip:.37,knee:.182,ankle:.036,leg:.063,shoulder:[.108,.638],elbow:[.257,.632],hand:[.407,.624]},
  gingerbread: {hip:.38,knee:.219,ankle:.053,leg:.112,shoulder:[.136,.604],elbow:[.235,.548],hand:[.355,.515],head:.694}
};

export function rigCharacter(model, kind, height, library, gradient) {
  const shape = figures[kind];
  const root = new THREE.Group();
  const offset = new THREE.Group();
  root.add(offset);
  offset.scale.setScalar(height);
  const bones = [];
  const definitions = new Map();
  const identity = new THREE.Quaternion();
  const inverse = new THREE.Quaternion();
  const vector = new THREE.Vector3();

  function bone(name, parent, point, next) {
    const joint = new THREE.Bone();
    const origin = new THREE.Vector3(...point);
    joint.name = name;
    joint.position.copy(origin);
    if (parent) joint.position.sub(parent.origin);
    const entry = {
      joint, origin, parent, index:bones.length, quaternion:new THREE.Quaternion(),
      rest:new THREE.Vector3(...next).sub(origin).normalize(),
      animated:new THREE.Vector3(...next).sub(origin).normalize(),
      sample:library.joints.indexOf(name)*3
    };
    bones.push(joint);
    definitions.set(name,entry);
    parent?.joint.add(joint);
    return entry;
  }

  const torso = bone('torso',null,[0,shape.hip,0],[0,shape.head ?? .90,0]);
  if (shape.head) bone('head',torso,[0,shape.head,0],[0,.95,0]);
  for (const [side,sign] of [['l',1],['r',-1]]) {
    const arm = ([x,y]) => [x*sign,y,0];
    const shoulder = arm(shape.shoulder), elbow = arm(shape.elbow), hand = arm(shape.hand);
    const upper = bone('upperArm_'+side,torso,shoulder,elbow);
    bone('forearm_'+side,upper,elbow,hand);
    const hip = [shape.leg*sign,shape.hip,0];
    const knee = [shape.leg*sign,shape.knee,0];
    const ankle = [shape.leg*sign,shape.ankle,0];
    const thigh = bone('thigh_'+side,torso,hip,knee);
    const shin = bone('shin_'+side,thigh,knee,ankle);
    bone('shoe_'+side,shin,ankle,[ankle[0],ankle[1],.12]);
  }
  function weights(x,y) {
    const side = x>=0 ? 'l' : 'r';
    const lateral = Math.abs(x);
    const upper = shape.shoulder[0];
    if (y < shape.shoulder[1]+.068 && y > shape.hand[1]-.08 && lateral > upper-.015) {
      const arm = THREE.MathUtils.smoothstep(lateral,upper-.015,upper+.075);
      const elbow = THREE.MathUtils.smoothstep(lateral,shape.elbow[0]-.027,shape.elbow[0]+.035);
      return [['torso',1-arm],['upperArm_'+side,arm*(1-elbow)],['forearm_'+side,arm*elbow]];
    }
    if (y<shape.hip+.047) {
      const body = THREE.MathUtils.smoothstep(y,shape.hip-.027,shape.hip+.047);
      const upperLeg = THREE.MathUtils.smoothstep(y,shape.knee-.028,shape.knee+.028);
      const foot = 1-THREE.MathUtils.smoothstep(y,shape.ankle-.008,shape.ankle+.048);
      return [['torso',body],['thigh_'+side,(1-body)*upperLeg],
        ['shin_'+side,(1-body)*(1-upperLeg)*(1-foot)],['shoe_'+side,(1-body)*(1-upperLeg)*foot]];
    }
    const head = shape.head ? THREE.MathUtils.smoothstep(y,shape.head-.02,shape.head+.039) : 0;
    return head ? [['torso',1-head],['head',head]] : [['torso',1]];
  }

  model.updateMatrixWorld(true);
  const meshes = [];
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = 1/(bounds.max.y-bounds.min.y);
  model.traverse((object) => {
    if (!object.isMesh) return;
    const geometry = object.geometry.clone().applyMatrix4(object.matrixWorld)
      .translate(-center.x,-bounds.min.y,-center.z).scale(scale,scale,scale).rotateY(-Math.PI/2);
    const positions = geometry.attributes.position;
    const indices = new Uint16Array(positions.count*4);
    const influence = new Float32Array(positions.count*4);
    for (let vertex=0;vertex<positions.count;vertex++) {
      const joints = weights(positions.getX(vertex),positions.getY(vertex));
      joints.forEach(([name,weight],i) => {
        indices[vertex*4+i] = definitions.get(name).index;
        influence[vertex*4+i] = weight;
      });
    }
    geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indices,4));
    geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(influence,4));
    const source = object.material;
    const paint = new THREE.MeshToonMaterial({
      color:source.color,map:source.map,gradientMap:gradient,vertexColors:source.vertexColors,
      side:source.side,alphaTest:source.alphaTest,transparent:source.transparent
    });
    const mesh = new THREE.SkinnedMesh(geometry,paint);
    mesh.frustumCulled = false;
    meshes.push(mesh);
    offset.add(mesh);
  });
  // Bind with unit transforms so the skinned geometry can share one skeleton.
  offset.scale.setScalar(1);
  offset.add(torso.joint);
  offset.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  for (const mesh of meshes) mesh.bind(skeleton);
  offset.scale.setScalar(height);

  let state = 'idle', elapsed = 0;
  function pose(next,dt) {
    if (next!==state) { state=next; elapsed=0; }
    elapsed += dt;
    const clip = library.clips[state];
    const once = ['jump','otherJump','land'].includes(state);
    const ratio = once ? Math.min(1,elapsed/(state==='land' ? .24 : .44)) : (elapsed%clip.seconds)/clip.seconds;
    const index = ratio*(clip.frames.length-1);
    const a = clip.frames[Math.floor(index)], b = clip.frames[Math.ceil(index)];
    const fraction = index%1;
    for (const entry of definitions.values()) {
      const i = entry.sample;
      vector.set(
        THREE.MathUtils.lerp(a[i],b[i],fraction),
        THREE.MathUtils.lerp(a[i+1],b[i+1],fraction),
        THREE.MathUtils.lerp(a[i+2],b[i+2],fraction)
      );
      entry.animated.lerp(vector,dt===0 ? 1 : 1-Math.exp(-dt*17)).normalize();
      const parent = entry.parent?.quaternion ?? identity;
      inverse.copy(parent).invert();
      entry.joint.quaternion.setFromUnitVectors(entry.rest,vector.copy(entry.animated).applyQuaternion(inverse));
      entry.quaternion.multiplyQuaternions(parent,entry.joint.quaternion);
    }
    root.userData.motion = state;
  }
  pose('idle',0);
  return {root,pose};
}
