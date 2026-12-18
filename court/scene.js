import * as T from 'three';
import {buildCourt} from './court.js';
import {createPlayer} from './players.js';
const root=document.querySelector('#world');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(46,1,.1,250);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(1.65,devicePixelRatio));
renderer.shadowMap.enabled=false;
renderer.shadowMap.type=T.PCFSoftShadowMap;
root.append(renderer.domElement);
buildCourt(scene);
const players=[0,1].map(side=>{
  const p=createPlayer(side);
  p.group.position.x=side?1.65:-1.65;
  p.group.scale.setScalar(1.13);
  scene.add(p.group);
  const shadow=new T.Mesh(new T.CircleGeometry(.55,24),new T.MeshBasicMaterial({color:0x09071b,transparent:true,opacity:.52}));
  shadow.rotation.x=-Math.PI/2;shadow.scale.y=.68;shadow.position.set(p.group.position.x,-.04,.06);scene.add(shadow);
  return p;
});
const ball=new T.Mesh(new T.SphereGeometry(.21,20,14),new T.MeshStandardMaterial({color:0xff6b16,roughness:.84}));
for(const angles of [[0,0,0],[0,Math.PI/2,0],[Math.PI/2,0,0],[0,Math.PI/4,0]]){
 const seam=new T.Mesh(new T.TorusGeometry(.21,.006,5,40),new T.MeshBasicMaterial({color:0x341a14}));
 seam.rotation.set(...angles);ball.add(seam);
}
ball.castShadow=true;scene.add(ball);
new ResizeObserver(()=>{
 const w=root.clientWidth,h=root.clientHeight;
 camera.aspect=w/h;
 camera.fov=Math.max(44,2*Math.atan(2.84/(8.6*camera.aspect))*180/Math.PI);
 camera.position.set(0,2.7,8.6);camera.lookAt(0,1.89,-1);
 camera.updateProjectionMatrix();renderer.setSize(w,h,false);
}).observe(root);
let shot=null,side=0;
export function possession(i){side=i;shot=null}
export function shoot(i,hit){side=i;shot={time:performance.now(),hit}}
const start=new T.Vector3(),target=new T.Vector3();
let prev=0;
function draw(now){
 requestAnimationFrame(draw);
 if(now-prev<24)return;
 prev=now;
 const t=now/1000,p=shot?(now-shot.time)/1850:0;
 players.forEach(({group,pose},i)=>{
   const facing=i?-1:1;
   const turn=shot&&side===i?Math.min(1,p*3,Math.max(0,(1.22-p)*4)):0;
   group.rotation.y=facing*(.57+turn*2.18);
   pose(t,i!==side?'guard':turn>0?'shoot':'idle',Math.min(1,p));
 });
 if(!shot||p<.4){
   players[side].hand.getWorldPosition(ball.position);
   if(!shot)ball.position.y=.22+Math.abs(Math.cos(t*3.7))*Math.max(.7,ball.position.y-.22);
   start.copy(ball.position);
 }else{
   const u=Math.min(1.46,(p-.4)/.51);
   target.set(shot.hit?0:.62,3.05,-4.5);
   ball.position.lerpVectors(start,target,Math.min(u,1));
   ball.position.y+=5.2*u*(1-u);
   if(u>1&&!shot.hit)ball.position.x+=(u-1)*3;
   if(ball.position.y<.21)ball.position.y=.21;
 }
 ball.rotation.x=t*4;
 renderer.render(scene,camera);
}
requestAnimationFrame(draw);
