import * as T from 'three';
import {stands} from './venue-stands.js';
import {court} from './venue-court.js';
import {neighborhood} from './venue-sky.js';
import {outskirts} from './venue-fence.js';

export function venue(scene, renderer) {
  scene.fog=new T.FogExp2(0x97455d,.013);
  scene.add(new T.HemisphereLight(0xffeee4,0x927786,1.33));
  const sun=new T.DirectionalLight(0xffc496,1.67);
  sun.position.set(-4.2,15.4,15.38);
  sun.target.position.set(0,0,4.25);
  scene.add(sun,sun.target);
  const fill=new T.DirectionalLight(0xffecd5,1.02);
  fill.position.set(6.75,6.6,.6);scene.add(fill);
  // Low warm sunlight catches the far shoulder and separates silhouettes.
  const edge=new T.DirectionalLight(0xffb474,.76);
  edge.position.set(1.5,3.7,-8.2);scene.add(edge);
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.bias=-.00025;
  sun.shadow.normalBias=.021;
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:8,bottom:-8,near:.5,far:38});
  sun.shadow.camera.updateProjectionMatrix();
  const frameSky=neighborhood(scene);
  const sides=outskirts(scene);
  const {animate,contacts}=stands(sides);
  const updateHoop=court(scene,contacts);
  return function update(time,camera,net,title=false){
    frameSky(title);
    const {x,z}=camera.position;
    sides[0].visible=z>-2.4;
    sides[1].visible=x>-7.6;
    sides[2].visible=z<10.95;
    sides[3].visible=x<7.6;
    animate(time,net);
    updateHoop(time,camera,net);
  };
}
