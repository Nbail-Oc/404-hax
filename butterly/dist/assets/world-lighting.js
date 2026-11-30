import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

export function toonRamp() {
  const map = new THREE.DataTexture(new Uint8Array([86,143,202,255]),4,1,THREE.RedFormat);
  map.minFilter = map.magFilter = THREE.NearestFilter;
  map.generateMipmaps = false;
  map.needsUpdate = true;
  return map;
}

export function paintedSky(scene) {
  const paint = new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{
      daylight:{value:0},
      horizon:{value:new THREE.Color('#a7c9ff')},
      zenith:{value:new THREE.Color('#235bcf')},
      night:{value:new THREE.Color('#080914')}
    },
    vertexShader:`
      varying vec3 ray;
      void main(){ ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
    `,
    fragmentShader:`
      uniform float daylight;
      uniform vec3 horizon,zenith,night;
      varying vec3 ray;
      void main(){
        vec3 dir=normalize(ray);
        float up=smoothstep(-.08,.74,dir.y);
        float sun=max(dot(dir,normalize(vec3(.76,.51,-.40))),0.);
        vec3 sky=mix(horizon,zenith,up);
        sky+=vec3(1.,.66,.32)*(pow(sun,48.)*.16+smoothstep(.9989,.99955,sun)*2.);
        gl_FragColor=vec4(mix(night,sky,daylight),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(140,24,12),paint);
  dome.frustumCulled=false;
  scene.add(dome);
  return (camera,daylight) => {
    dome.position.copy(camera.position);
    paint.uniforms.daylight.value=daylight;
  };
}

export function lightWorld(renderer, scene, camera) {
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(environment,.06).texture;
  environment.dispose();
  pmrem.dispose();
  const hdr = renderer.extensions.has('EXT_color_buffer_float');
  const output = new THREE.WebGLRenderTarget(1,1,{type:hdr ? THREE.HalfFloatType : THREE.UnsignedByteType});
  const screen = new THREE.Scene();
  const view = new THREE.Camera();
  const composite = new THREE.ShaderMaterial({
    depthTest:false,depthWrite:false,
    uniforms:{source:{value:output.texture},pixel:{value:new THREE.Vector2()}},
    vertexShader:`
      varying vec2 frameUV;
      void main() { frameUV=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader:`
      uniform sampler2D source;
      uniform vec2 pixel;
      varying vec2 frameUV;
      vec3 glow(vec2 direction) {
        vec3 sampleColor=texture2D(source,frameUV+pixel*direction).rgb;
        float peak=max(sampleColor.r,max(sampleColor.g,sampleColor.b));
        return min(sampleColor,2.2)*smoothstep(.93,1.75,peak);
      }
      void main() {
        vec3 base=texture2D(source,frameUV).rgb;
        vec3 light=glow(vec2(5.,0.))+glow(vec2(-5.,0.))+glow(vec2(0.,5.))+glow(vec2(0.,-5.));
        light+=glow(vec2(9.,9.))+glow(vec2(-9.,9.))+glow(vec2(9.,-9.))+glow(vec2(-9.,-9.));
        vec3 ribbon=texture2D(source,frameUV+pixel*vec2(.58,0.)).rgb+
          texture2D(source,frameUV-pixel*vec2(.58,0.)).rgb+
          texture2D(source,frameUV+pixel*vec2(0.,.58)).rgb+
          texture2D(source,frameUV-pixel*vec2(0.,.58)).rgb;
        gl_FragColor=vec4(base*.72+ribbon*.07+light*.023,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2),composite);
  quad.frustumCulled = false;
  screen.add(quad);
  return {
    resize(width,height) {
      const scale = Math.min(1,Math.sqrt(970000/(width*height)));
      const w=Math.max(1,Math.round(width*scale)), h=Math.max(1,Math.round(height*scale));
      output.setSize(w,h);
      composite.uniforms.pixel.value.set(1/w,1/h);
    },
    draw() {
      renderer.setRenderTarget(output);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      renderer.render(screen,view);
    }
  };
}
