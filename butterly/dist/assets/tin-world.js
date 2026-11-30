import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {buildDessertDistrict,dessertFloor} from './biscuit-district.js';
import {rigCharacter} from './character-motion.js';
import {indexSolids,overlapsXZ,playerRadius,playerHeight,stepHeight} from './world-collision.js';
import {lightWorld,paintedSky,toonRamp} from './world-lighting.js';

export async function downloadWorld() {
  const response = await fetch(new URL('./kit-halloween-night-46ade4.glb',import.meta.url),{priority:'low'});
  if (!response.ok) throw new Error('Halloween Night returned HTTP ' + response.status);
  return response.arrayBuffer();
}

function addWalkers(layout, clip, mixer, obstacles, floorAt) {
  if (!clip) return [];
  const boneName = (nodeName) => nodeName.replace(/_\d+$/,'');
  const trackTargets = clip.tracks.map((track) => {
    const {nodeName,propertyName} = THREE.PropertyBinding.parseTrackName(track.name);
    return {track,nodeName,bone:boneName(nodeName),propertyName};
  });
  const hipTrack = trackTargets.find(({bone,propertyName}) => bone === 'Hips' && propertyName === 'position');
  const sourceHip = layout.getObjectByName(hipTrack.nodeName);
  const sourceHeight = sourceHip.userData.__bind.p.y;
  const actors = [...layout.children];
  const walkers = [];
  const up = THREE.Object3D.DEFAULT_UP;

  for (const actor of actors) {
    const rig = actor.getObjectByProperty('isSkinnedMesh',true)?.skeleton;
    if (!rig) continue;
    const bones = new Map(rig.bones.map((bone) => [boneName(bone.name),bone]));
    // The cat and crow rigs have different joints. Props do not have a humanoid skeleton.
    if (!trackTargets.every(({bone}) => bones.has(bone))) continue;
    const hips = bones.get('Hips');
    const height = hips.userData.__bind.p.y;
    const ratio = height/sourceHeight;
    const tracks = trackTargets.map(({track,bone,propertyName}) => {
      const joint = bones.get(bone);
      const name = joint.name + '.' + propertyName;
      if (propertyName !== 'position') return new THREE.QuaternionKeyframeTrack(name,track.times,track.values);
      // The exported translation is centered well below the rigs' standing hip heights.
      const {x,z} = joint.position;
      const firstY = track.values[1];
      const values = new Float32Array(track.values.length);
      for (let i=0;i<values.length;i+=3) {
        values.set([x,height+(track.values[i+1]-firstY)*ratio,z],i);
      }
      return new THREE.VectorKeyframeTrack(name,track.times,values);
    });
    const action = mixer.clipAction(new THREE.AnimationClip(clip.name,clip.duration,tracks),actor);
    const index = walkers.length;
    action.time = index*.29 % clip.duration;
    action.timeScale = 1 + .04*((index%5)-2);
    action.play();

    const hipPosition = layout.worldToLocal(hips.getWorldPosition(new THREE.Vector3()));
    const start = new THREE.Vector3(hipPosition.x,actor.position.y,hipPosition.z);
    const forward = new THREE.Vector3(0,0,1).applyQuaternion(actor.quaternion);
    const heading = Math.atan2(forward.x,forward.z);
    const pivot = new THREE.Group();
    pivot.position.copy(start);
    layout.add(pivot);
    pivot.add(actor);
    actor.position.sub(start);
    const blocksPath = ({min,max},x,z) => x > min.x && x < max.x && z > min.z && z < max.z;
    const blockers = obstacles.filter((box) => !blocksPath(box,start.x,start.z));
    const startGround = floorAt(start.x,start.z);
    const limit = 1.4 + (index%4)*.35;
    let path = {turn:0,x:0,y:0,z:0,distance:0};
    // ponytail: Short local sweeps avoid major obstacles. Use a navmesh for longer routes or crowds.
    for (const turn of [0,Math.PI/2,-Math.PI/2,Math.PI]) {
      const x = Math.sin(heading+turn), z = Math.cos(heading+turn);
      for (let distance=.35;distance<=limit;distance+=.35) {
        const px = start.x+x*distance, pz = start.z+z*distance;
        if (blockers.some((box) => blocksPath(box,px,pz))) break;
        const ground = floorAt(px,pz);
        if (ground === undefined || (startGround !== undefined && Math.abs(ground-startGround) > .35)) break;
        if (distance > path.distance) path = {turn,x:x*distance,y:ground-(startGround ?? ground),z:z*distance,distance};
      }
      if (path.distance >= limit-.34) break;
    }
    walkers.push({pivot,start,path,travel:path.distance/(1.45*ratio),phase:index*.43});
  }
  return walkers;
}

export async function createWorld(dialog, bytes) {
  const stage = dialog.querySelector('.world-stage');
  const renderer = new THREE.WebGLRenderer({
    canvas: stage.querySelector('canvas'),
    antialias: true
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .89;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#080914');
  scene.fog = new THREE.Fog('#080914',50,115);
  const ambient = new THREE.HemisphereLight('#e8e9ff','#8a7795',1.48);
  scene.add(ambient);
  const sunlight = new THREE.DirectionalLight('#ffedcf',1.7);
  sunlight.position.set(-12,18,-7);
  scene.add(sunlight);

  let model, models, library;
  try {
    const loader = new GLTFLoader();
    const names = ['astronaut','milk-character','gingerbread','chocolate','glazed-donut','donut','cake','birthday-cake'];
    [model,models,library] = await Promise.all([
      loader.parseAsync(bytes,''),
      Promise.all(names.map(async (name) => {
        const asset = await loader.loadAsync(new URL('./'+name+'.glb',import.meta.url).href);
        return [name,asset.scene];
      })).then(Object.fromEntries),
      fetch(new URL('./ual-locomotion.json',import.meta.url)).then((response) => {
        if (!response.ok) throw new Error('The locomotion library could not be loaded.');
        return response.json();
      })
    ]);
  } catch (error) {
    renderer.dispose();
    throw error;
  }
  scene.add(model.scene);
  model.scene.updateMatrixWorld(true);
  const layout = model.scene.getObjectByName('kit-composition');
  const ground = model.scene.getObjectByName('halloween-ground');
  const mixer = new THREE.AnimationMixer(model.scene);
  const solid = /(?:cottage|family-house|ranch-house|split-level-house|townhouse|garage|school-bus|pickup-truck|minivan|crossover-suv|fence-run|hedge-run|retaining-wall|picnic-shelter)/;
  // ponytail: AABBs cover major obstacles. Use authored collision meshes if they need walkable interiors.
  const obstacles = layout.children
    .filter((object) => solid.test(object.name))
    .map((object) => new THREE.Box3().setFromObject(object).expandByScalar(.31));

  const gradient = toonRamp();
  const district = buildDessertDistrict(models,gradient);
  const walkSurface = /terrain|street-tile|sidewalk|front-walk|driveway-slab|rolled-kerb|lawn-tile|patch-tile|gravel|raked-leaf|porch-cobweb/;
  const worldSolids = layout.children
    .filter((object) => !walkSurface.test(object.name)
      && (/^black-cat|^crow/.test(object.name) || !object.getObjectByProperty('isSkinnedMesh',true)))
    .map((object) => new THREE.Box3().setFromObject(object));
  const nearSolid = indexSolids([...worldSolids,...district.solids]);
  obstacles.push(...district.solids.filter((box) => box.max.y-box.min.y>1.45));
  scene.add(district.group);
  const player = rigCharacter(models.astronaut,'astronaut',1.72,library,gradient);
  const character = player.root;
  character.name = 'Polygonal Mind Astronaut';
  const visitors = [
    ['milk',50,55,5.15],['milk',79,87,4.8],['milk',93,100,-4.9],['milk',120,128,5.1],
    ['gingerbread',52,59,-3.35],['gingerbread',84,92,-3.25],['gingerbread',131,140,-4.7]
  ].map(([kind,from,to,z],index) => {
    const asset = kind==='milk' ? models['milk-character'] : models.gingerbread;
    const actor = rigCharacter(asset,kind,kind==='milk' ? 1.66 : 1.48,library,gradient);
    actor.root.name = (kind==='milk' ? 'Milk' : 'Gingerbread')+' NPC '+(index+1);
    actor.root.position.set(from,.385,z);
    district.group.add(actor.root);
    return {actor,from,to,z,index};
  });
  const night = new THREE.Color('#080914');
  const day = new THREE.Color('#8cb8ff');
  const nightGround = new THREE.Color('#8a7795');
  const dayGround = new THREE.Color('#e4b584');
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(.47,24),
    new THREE.MeshBasicMaterial({color:'#30282d',transparent:true,opacity:.28,depthWrite:false})
  );
  shadow.rotation.x = -Math.PI/2;
  scene.add(character,shadow);

  const camera = new THREE.PerspectiveCamera(57,1,.07,165);
  const updateSky = paintedSky(scene);
  const effects = lightWorld(renderer,scene,camera);
  const feet = new THREE.Vector3();
  const facing = new THREE.Vector3();
  const right = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const target = new THREE.Vector3();
  const cameraOffset = new THREE.Vector3();
  const hitPoint = new THREE.Vector3();
  const groundRay = new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
  const cameraRay = new THREE.Ray();
  const keys = new Set();
  const touchKeys = new Set();
  const movementKeys = new Set([
    'w','a','s','d','arrowup','arrowleft','arrowdown','arrowright','shift','q','e',' '
  ]);
  let yaw, pitch, frame, lastTime, animationTime = 0, lookPointer, lastX, lastY, running = false;
  let cameraChanged = false, airborne = false, jumpRequested = false, speedY = 0, jumpTime = 0, landTime = 0;

  function floorAt(x,z) {
    if (x >= 44) return dessertFloor(x,z);
    const extension = dessertFloor(x,z);
    if (extension !== undefined) return extension;
    groundRay.ray.origin.set(x,8,z);
    const hit = groundRay.intersectObject(ground,false)[0];
    return hit && hit.point.y > -1.4 ? Math.max(.385,hit.point.y) : undefined;
  }
  const walkers = addWalkers(layout,model.animations.find((clip) => clip.name === 'Walk'),mixer,obstacles,floorAt);

  function supportAt(x,z,ceiling) {
    let height = floorAt(x,z);
    if (height === undefined) return;
    for (const box of nearSolid(x,z)) {
      if (box.max.y<=ceiling && overlapsXZ(box,x,z,.08)) height=Math.max(height,box.max.y);
    }
    return height;
  }
  function walkTo(x,z) {
    const height = supportAt(x,z,feet.y+stepHeight);
    if (height===undefined || height>feet.y+(airborne ? .025 : stepHeight)) return;
    const base = airborne ? feet.y : Math.max(feet.y,height);
    if (nearSolid(x,z).some((box) => box.max.y>base+.024 && box.min.y<base+playerHeight
      && overlapsXZ(box,x,z,playerRadius))) return;
    const touchesNpc = (npc) => Math.abs(npc.y-base)<1.15 && (npc.x-x)**2+(npc.z-z)**2<.55**2;
    if (visitors.some(({actor})=>touchesNpc(actor.root.position)) || walkers.some(({pivot})=>touchesNpc(pivot.position))) return;
    feet.x=x;
    feet.z=z;
    if (!airborne && feet.y-height<=stepHeight) feet.y=height;
  }

  function draw() {
    character.position.copy(feet);
    character.rotation.y = Math.PI-yaw;
    const floor = floorAt(feet.x,feet.z) ?? feet.y;
    shadow.position.set(feet.x,floor+.038,feet.z);
    shadow.material.opacity = .28/(1+Math.max(0,feet.y-floor));
    facing.set(Math.sin(yaw),0,-Math.cos(yaw));
    const daylight = THREE.MathUtils.smoothstep(feet.x,38,49);
    scene.background.copy(night).lerp(day,daylight);
    scene.fog.color.copy(scene.background);
    ambient.groundColor.copy(nightGround).lerp(dayGround,daylight);
    sunlight.intensity = 1.60 + daylight*.62;
    target.copy(feet).addScaledVector(THREE.Object3D.DEFAULT_UP,1.22);
    cameraOffset.copy(facing).multiplyScalar(-Math.cos(pitch));
    cameraOffset.y = Math.sin(pitch);
    cameraRay.set(target,cameraOffset);
    let cameraDistance = 4.8;
    for (const box of obstacles) {
      if (!box.containsPoint(target) && cameraRay.intersectBox(box,hitPoint)) {
        cameraDistance = Math.min(cameraDistance,Math.max(.55,hitPoint.distanceTo(target)-.2));
      }
    }
    camera.position.copy(target).addScaledVector(cameraOffset,cameraDistance);
    camera.lookAt(target);
    updateSky(camera,daylight);
    effects.draw();
  }

  function tick(now) {
    const dt = Math.min((now-(lastTime ?? now))/1000,.05);
    lastTime = now;
    const held = (...options) => options.some((key) => keys.has(key) || touchKeys.has(key));
    const forward = Number(held('w','arrowup'))-Number(held('s','arrowdown'));
    const sideways = Number(held('d','arrowright'))-Number(held('a','arrowleft'));
    const look = Number(held('e'))-Number(held('q'));
    const sprint = held('shift');
    const x = feet.x, z = feet.z;
    if (jumpRequested && !airborne) {
      airborne=true;
      jumpTime=0;
      landTime=0;
      speedY=5.6;
    }
    jumpRequested=false;
    animationTime += dt;
    if (look || forward || sideways) {
      yaw += look*dt*1.65;
      facing.set(Math.sin(yaw),0,-Math.cos(yaw));
      right.set(Math.cos(yaw),0,Math.sin(yaw));
      direction.copy(facing).multiplyScalar(forward).addScaledVector(right,sideways);
      direction.normalize().multiplyScalar(dt*(sprint ? 6.1 : 3.25));
      if (direction.x) walkTo(feet.x+direction.x,feet.z);
      if (direction.z) walkTo(feet.x,feet.z+direction.z);
    }
    const floor = supportAt(feet.x,feet.z,feet.y+(airborne ? .07 : stepHeight)) ?? feet.y;
    if (!airborne && feet.y-floor>stepHeight) { airborne=true; speedY=0; jumpTime=.2; }
    if (airborne) {
      jumpTime+=dt;
      speedY-=13*dt;
      const next=feet.y+speedY*dt;
      if (speedY>0 && nearSolid(feet.x,feet.z).some((box)=>box.min.y>=feet.y+playerHeight-.04
        && box.min.y<next+playerHeight && overlapsXZ(box,feet.x,feet.z,playerRadius))) {
        speedY=0;
      } else if (speedY<=0 && next<=floor) {
        feet.y=floor;
        airborne=false;
        landTime=.24;
      } else feet.y=next;
    } else landTime=Math.max(0,landTime-dt);
    const moved = Math.hypot(feet.x-x,feet.z-z)>.0002;
    if (cameraChanged || airborne || landTime || look || forward || sideways || animationTime >= 1/24) {
      cameraChanged = false;
      mixer.update(animationTime);
      player.pose(airborne ? (jumpTime<.21 ? 'jump' : 'air') : landTime ? 'land' : moved ? (sprint ? 'run' : 'walk') : 'idle',animationTime);
      for (const {actor,from,to,z,index} of visitors) {
        const phase=(mixer.time+index*1.71)%12;
        const trip=phase<6 ? phase : 12-phase;
        const distance=trip<1 ? 0 : trip<4 ? (trip-1)*.175 : .525+(trip-4)*.2375;
        const hop = phase>=5.35 && phase<6.60 ? Math.sin(Math.PI*(phase-5.35)/1.25)*.58 : 0;
        actor.root.position.set(THREE.MathUtils.lerp(from,to,distance),.385+hop,z);
        actor.root.rotation.y=phase<6 ? Math.PI/2 : -Math.PI/2;
        actor.pose(hop>.06 ? (phase<5.74 ? 'otherJump' : phase<6.32 ? 'air' : 'land')
          : trip<1 ? (index%2 ? 'otherIdle' : 'idle') : trip<4 ? 'walk' : 'run',animationTime);
      }
      for (const {pivot,start,path,travel,phase} of walkers) {
        if (!travel) continue;
        const leg = travel+.42;
        const cycle = (mixer.time+phase)%(leg*2);
        const back = cycle >= leg;
        const step = cycle%leg;
        const progress = Math.min(1,step/travel);
        const turn = THREE.MathUtils.clamp((step-travel)/.42,0,1);
        const distance = back ? 1-progress : progress;
        pivot.position.set(start.x+path.x*distance,start.y+path.y*distance,start.z+path.z*distance);
        pivot.rotation.y = path.turn+Math.PI*(Number(back)+turn);
      }
      animationTime = 0;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (!running) return;
    sizeView(stage.clientWidth,stage.clientHeight);
    draw();
  }
  let viewWidth, viewHeight;
  function sizeView(width,height) {
    if (width===viewWidth && height===viewHeight) return;
    viewWidth=width;
    viewHeight=height;
    renderer.setSize(width,height,false);
    effects.resize(width,height);
    camera.aspect = width/height;
    camera.updateProjectionMatrix();
  }

  function clearInput() {
    keys.clear();
    touchKeys.clear();
    lookPointer = undefined;
    jumpRequested = false;
    lastTime = undefined;
  }
  addEventListener('blur',clearInput);
  dialog.addEventListener('keydown',(event) => {
    const key = event.key.toLowerCase();
    if (!running || !movementKeys.has(key) || event.altKey || event.ctrlKey || event.metaKey) return;
    if (key===' ' && event.target.closest('button,a')) return;
    event.preventDefault();
    if (key===' ' && !event.repeat) jumpRequested=true;
    keys.add(key);
  });
  dialog.addEventListener('keyup',(event) => keys.delete(event.key.toLowerCase()));
  new ResizeObserver(resize).observe(stage);

  function lookBy(dx,dy) {
    yaw += THREE.MathUtils.clamp(dx,-90,90)*.006;
    pitch = THREE.MathUtils.clamp(pitch+THREE.MathUtils.clamp(dy,-90,90)*.005,-.12,1.1);
    cameraChanged = true;
  }
  document.addEventListener('mousemove',(event) => {
    if (!running || (document.pointerLockElement !== stage && !stage.contains(event.target))) return;
    lookBy(event.movementX,event.movementY);
  });
  stage.addEventListener('click',(event) => {
    if (!running || event.pointerType !== 'mouse' || document.pointerLockElement || !stage.requestPointerLock) return;
    try {
      stage.requestPointerLock()?.catch(() => {});
    } catch {
      // Embedded browsers can block capture. Ordinary mouse movement still turns the camera.
    }
  });
  stage.addEventListener('pointerdown',(event) => {
    if (event.pointerType === 'mouse' || lookPointer !== undefined || event.button !== 0) return;
    lookPointer = event.pointerId;
    lastX = event.clientX;
    lastY = event.clientY;
    stage.setPointerCapture(lookPointer);
  });
  stage.addEventListener('pointermove',(event) => {
    if (event.pointerId !== lookPointer) return;
    lookBy(event.clientX-lastX,event.clientY-lastY);
    lastX = event.clientX;
    lastY = event.clientY;
  });
  stage.addEventListener('lostpointercapture',() => { lookPointer = undefined; });

  for (const button of dialog.querySelectorAll('[data-key]')) {
    const key = button.dataset.key;
    button.addEventListener('pointerdown',(event) => {
      if (event.button !== 0) return;
      if (key==='jump') { jumpRequested=true; return; }
      touchKeys.add(key);
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('lostpointercapture',() => touchKeys.delete(key));
    button.addEventListener('click',(event) => {
      if (event.detail !== 0) return;
      if (key==='jump') { jumpRequested=true; return; }
      const moves = {arrowup:[0,1],arrowdown:[0,-1],arrowleft:[-1,0],arrowright:[1,0]};
      const [x,z] = moves[key];
      walkTo(feet.x+.55*(x*Math.cos(yaw)+z*Math.sin(yaw)),feet.z+.55*(x*Math.sin(yaw)-z*Math.cos(yaw)));
      draw();
    });
  }

  function initialPose() {
      feet.set(50,.385,2);
      landTime=0;
      airborne=false;
      speedY=0;
      yaw = Math.PI/2;
      pitch = .28;
  }
  return {
    async prepare() {
      initialPose();
      sizeView(innerWidth,innerHeight);
      try {
        if (renderer.compileAsync) await renderer.compileAsync(scene,camera);
        draw();
      } catch (error) {
        renderer.dispose();
        throw error;
      }
    },
    start() {
      if (running) return;
      initialPose();
      dialog.dataset.ready = '';
      dialog.querySelector('.world-hint').hidden = false;
      running = true;
      resize();
      stage.focus({preventScroll:true});
      frame = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(frame);
      if (document.pointerLockElement === stage) document.exitPointerLock();
      clearInput();
    }
  };
}
