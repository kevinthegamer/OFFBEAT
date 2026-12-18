import * as T from 'three';
import {batch,mesh,paint,seeded,tau} from './venue-kit.js';

function patina(c,w,h,rand,amount){
  // Blend the fine grit with larger patches where the paint has worn through.
  const image=c.getImageData(0,0,w,h), p=image.data;
  const noise=Float32Array.from({length:65536},()=>rand()-.5);
  for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k+=4){
    const patch=noise[(((y>>4)*256)+(x>>4))&65535]+noise[(((y>>6)*256)+(x>>6))&65535];
    const grit=(rand()-.5)*1.65+noise[(((y>>1)*256)+(x>>1))&65535]+patch*.52;
    const chip=grit>.92?amount*1.45:0;
    p[k]+=amount*grit+chip;
    p[k+1]+=amount*grit*.77-chip*.32;
    p[k+2]+=amount*grit*.68-chip*.72;
  }
  c.putImageData(image,0,0);
}

function pavement(c,w,h,contacts){
  const rand=seeded(42);
  c.save();
  c.scale(w/20,h/20);c.translate(10,5.75);
  c.fillStyle='#514457';c.fillRect(-10,-5.75,20,20);
  c.fillStyle='#4d6d75';c.fillRect(-7.5,-2,15,12.5);
  c.fillStyle='#436776';c.fillRect(-2.45,-2,4.9,5.8);
  c.fillStyle='#d9734c55';c.fillRect(-7.77,-2.27,15.54,.27);
  for(const s of [-1,1])c.fillRect(s*7.5,-2,.27*s,12.5);
  const wash=c.createLinearGradient(-5,13,3,-3);
  wash.addColorStop(0,'#351c4733');wash.addColorStop(.74,'#d6937510');wash.addColorStop(1,'#fcb2685e');
  c.fillStyle=wash;c.fillRect(-10,-5.75,20,20);
  for(let i=0;i<2800;i++){
    c.fillStyle=rand()>.32?'#261c3d11':'#e9997315';
    const x=rand()*20-10,z=rand()*20-5.75;
    for(let j=0;j<18;j++)c.fillRect(x+rand()*.65,z+rand()*.4,rand()*.32,rand()*.057);
  }
  c.strokeStyle='#ffe1c3';
  c.lineWidth=.063;
  c.strokeRect(-7.5,-2,15,12.5);
  c.strokeRect(-2.45,-2,4.9,5.8);
  function arc(z,r,from=0,to=Math.PI){
    c.beginPath();c.arc(0,z,r,from,to);c.stroke();
  }
  const corner=Math.acos(6.6/6.75);
  c.beginPath();c.moveTo(6.6,-2);c.arc(0,0,6.75,corner,Math.PI-corner);c.lineTo(-6.6,-2);c.stroke();
  arc(3.8,1.8);
  c.setLineDash([.29,.21]);arc(3.8,1.8,Math.PI,tau);c.setLineDash([]);
  arc(0,1.25);arc(10.5,1.8,Math.PI,tau);
  for(const s of [-1,1]){
    for(const z of [-.2,.75,1.64,2.52]){
      c.fillStyle='#fbe4ce';c.fillRect(s*2.45,z,.18*s,z<0?.25:.061);
    }
    c.fillRect(s*1.25,0,.064*s,-.39);
  }
  for(let i=0;i<82;i++){
    const x=rand()*14-7,z=rand()*11.5-1.8;
    c.strokeStyle=rand()>.3?'#251a2c26':'#ffb06626';
    c.lineWidth=.012;
    for(let j=0;j<9;j++){
      c.beginPath();
      const a=rand()*tau;
      c.arc(x+rand()*.131,z+rand()*.2,.06+rand()*.23,a,a+rand()*1.6);c.stroke();
    }
  }
  for(let i=0;i<31;i++){
    let x=rand()*19-9.5,z=rand()*18-4.5;
    const a=rand()*tau;
    c.strokeStyle='#24182e55';c.lineWidth=.008+rand()*.011;
    c.beginPath();c.moveTo(x,z);
    const steps=8+rand()*22;
    for(let j=0;j<steps;j++){
      x+=Math.cos(a)*.068+(rand()-.5)*.14;z+=Math.sin(a)*.068+(rand()-.5)*.14;
      c.lineTo(x,z);
      if(rand()<.12){c.lineTo(x+rand()*.18,z-rand()*.1);c.moveTo(x,z)}
    }
    c.stroke();
  }
  for(let i=0;i<66500;i++){
    c.fillStyle=rand()>.4?'#3c243b43':'#e285545e';
    c.fillRect(rand()*20-10,rand()*19-5.5,.005+rand()**2*.084,.005+rand()*.036);
  }
  // Baked contact shadows where the spectators meet the edge of the court.
  const shade=c.createRadialGradient(0,4,6.8,0,4,10.8);
  shade.addColorStop(0,'#22173b00');shade.addColorStop(.8,'#24152960');shade.addColorStop(1,'#1e11289e');
  c.fillStyle=shade;c.fillRect(-10,-6,20,21);
  function contact(x,z,w,d){
    c.save();c.translate(x,z);c.scale(w,d);
    const shade=c.createRadialGradient(0,0,.17,0,0,1);
    shade.addColorStop(0,'#1a0e28ec');shade.addColorStop(.64,'#27153299');shade.addColorStop(1,'#27153200');
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  }
  for(let i=0;i<4;i++) {
    c.save();c.translate(0,4.25);c.rotate(-i*Math.PI/2);
    const edge=i%2?9.4:8.59;
    c.translate(0,-edge);
    contact(0,.84,12,.93);
    for(const [x,z] of contacts[i]){
      contact(x,z,.58,.39);
      for(const s of [-1,1])contact(x+s*.21,z+.08,.236,.257);
    }
    c.restore();
  }
  contact(0,-2.25,.52,.43);
  contact(-1.25,-3.02,.913,.359);
  c.restore();
  patina(c,w,h,rand,14);
}

function backboard(c,w,h){
  const rand=seeded(41);
  c.fillStyle='#ffeabe';c.fillRect(0,0,w,h);
  c.strokeStyle='#421d24';c.lineWidth=15;c.strokeRect(0,0,w,h);
  c.strokeStyle='#9b3521';c.lineWidth=12;c.strokeRect(w*.336,h*.42,w*.328,h*.4);
  for(let i=0;i<870;i++){
    const edge=rand()>.58;
    const x=rand()*w,y=edge?(rand()>.5?h:0)+(rand()-.5)*60:rand()*h;
    c.fillStyle=rand()>.52?'#733d2caf':'#fff6d5aa';
    for(let j=0;j<20;j++)c.fillRect(x+rand()*20,y+rand()*11,rand()*5,rand()*6);
  }
  patina(c,w,h,rand,28);
  for(const x of [23,w-23])for(const y of [21,h-21]){
    c.fillStyle='#3a2024';c.beginPath();c.arc(x,y,6,0,tau);c.fill();
  }
}

function hoop(scene){
  const support=new T.Group();
  scene.add(support);
  const iron=batch(),coal=0x322334, edge=0x563745;
  iron.box(coal,0,1.71,-2.25,.175,3.42,.175);
  iron.box(edge,0,.067,-2.25,.4,.134,.4);
  iron.box(edge,0,3.33,-1.37,.15,.16,1.88);
  iron.beam(coal,[0,2.32,-2.25],[0,3.34,-.6],.086,.086,6);
  for(const s of [-1,1])iron.beam(edge,[0,3.33,-1.85],[.65*s,3.28,-.45],.051,.051,5);
  iron.box(coal,0,3.47,-.452,1.65,1.031,.113);
  iron.box(0xa5311f,0,3.026,-.306,.19,.049,.206);
  iron.box(0x88251c,0,3.03,-.38,.227,.186,.042);
  const frame=iron.build(support);
  frame.castShadow=true;
  const framePaint=frame.material;
  const ghost=framePaint.clone();
  ghost.transparent=true;ghost.opacity=.16;ghost.depthWrite=false;
  // A contour remains visible through the reverse angle to locate the rim.
  const outline=new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(1.65,1.031,.05)),
    new T.LineBasicMaterial({color:0xffdbb2,opacity:.36,transparent:true,depthWrite:false}));
  outline.position.set(0,3.47,-.432);
  support.add(outline);
  const boardMap=paint(512,308,backboard);
  boardMap.anisotropy=4;
  const face=mesh(support,new T.PlaneGeometry(1.63,1.01),new T.MeshLambertMaterial({map:boardMap,
    emissiveMap:boardMap,emissive:0x8e6946}),0,3.47,-.39);
  const rim=mesh(scene,new T.TorusGeometry(.235,.022,8,40),
    new T.MeshPhongMaterial({color:0xde3610,emissive:0x9e2204,shininess:30}),0,3.05,0);
  rim.rotation.x=-Math.PI/2;
  const string=batch();
  const node=(i,j)=>{
    const a=tau*(i+.5*(j%2))/12,r=[.232,.216,.187,.153,.132,.125,.13][j];
    return [r*Math.cos(a),-j*.077,r*Math.sin(a)];
  };
  for(let j=0;j<6;j++)for(let i=0;i<12;i++)for(const k of [0,1]){
    string.beam(0xffe9c4,node(i,j),node(i+(j%2?1:-1)*k,j+1),.0054,.0054,4);
  }
  const net=string.build(scene,new T.MeshLambertMaterial({vertexColors:true,emissive:0x915933}));
  net.position.y=3.041;
  const cords=net.geometry.attributes.position, bind=cords.array.slice();
  let prior=0;
  return (time,camera,swish=0)=>{
    const behind=camera.position.z<-.38;
    frame.material=behind?ghost:framePaint;
    outline.visible=behind;face.visible=!behind;
    if(!swish&&!prior)return;
    prior=swish;
    for(let i=0;i<bind.length;i+=3){
      const f=-bind[i+1]*2.16;
      const bulge=swish*f;
      cords.array[i]=bind[i]*(1+bulge*.39)+bulge*.076*Math.sin(time*23);
      cords.array[i+1]=bind[i+1]-.138*bulge;
      cords.array[i+2]=bind[i+2]*(1+bulge*.39)-bulge*.095;
    }
    cords.needsUpdate=true;
  };
}

export function court(scene,contacts){
  const floor=paint(2048,2048,(c,w,h)=>pavement(c,w,h,contacts));
  floor.anisotropy=8;
  const asphalt=mesh(scene,new T.PlaneGeometry(20,20),
    new T.MeshPhongMaterial({map:floor,shininess:6,specular:0x6c4342}),0,0,4.25);
  asphalt.rotation.x=-Math.PI/2;
  asphalt.receiveShadow=true;
  // Sample the real skinned silhouettes just once, after lighting. This lets
  // the ambient fill keep faces readable without washing out the indigo shade.
  asphalt.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',`
        #include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>
        #undef USE_SHADOWMAP
      `)
      .replace('#include <opaque_fragment>',`
        vec3 shade=outgoingLight*vec3(.091,.046,.196)+vec3(.007,.005,.019);
        outgoingLight=mix(shade,outgoingLight,getShadowMask());
        #include <opaque_fragment>
      `);
  };
  mesh(scene,new T.PlaneGeometry(126,126),new T.MeshBasicMaterial({color:0x44273c}),0,-.03,4).rotation.x=-Math.PI/2;
  return hoop(scene);
}
