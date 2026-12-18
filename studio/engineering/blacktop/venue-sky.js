import * as T from 'three';
import {batch,mesh,paint,seeded,tau} from './venue-kit.js';

// Painted skyline at infinity. The nearer blocks, tanks and utility poles have parallax.
function horizon(rand) {
  const texture=paint(4096,384,(c,w,h)=>{
    for(let layer=0;layer<3;layer++){
      const step=[6,9,14][layer];
      for(let x=-20;x<w;){
        const width=step*(1+Math.floor(rand()*5));
        const roof=h-123+layer*34-rand()**3*66+15*Math.sin(x*.045);
        const color=['#8a3f62','#5a2a50','#33193d'][layer];
        c.fillStyle=color;
        c.fillRect(x,roof,width,h);
        if(rand()<.75)c.fillRect(x+3,roof-7,width*.63,10);
        if(rand()<.35)c.fillRect(x+7,roof-24,1,24);
        c.fillStyle='#ff735438';
        c.fillRect(x,roof,Math.max(1,width*.15),h);
        c.fillStyle='#1a092842';
        c.fillRect(x+width*.68,roof,width*.32,h);
        for(let y=roof+5;y<h-35;y+=step*.74){
          for(let i=x+3;i<x+width-4;i+=step*.58){
            c.fillStyle=rand()<.07?'#ffaf6288':'#34193733';
            c.fillRect(i,y,step*.27,step*.39);
          }
        }
        x+=width-1;
      }
    }
  });
  texture.wrapS=T.RepeatWrapping;
  return texture;
}

function reservoir(city,x,y,z,r) {
  const {box,beam}=city, iron=0x311e33;
  box(0x402036,x,.14,z,4.1*r,.45,4.1*r);
  const leg=(i,m,h)=>[x+m*r*Math.cos(i*tau/4+.58),y+h,z+m*r*Math.sin(i*tau/4+.58)];
  for(let i=0;i<4;i++){
    beam(iron,leg(i,1.54,-y),leg(i,.96,0),r*.095,r*.064,5);
    for(let j=0;j<2;j++){
      const low=-(j+1)*1.8*r, l=1.24+j*.27, u=l-.27;
      beam(iron,leg(i,l,low),leg(i+1,l,low),r*.056);
      beam(iron,leg(i,l,low),leg(i+1,u,low+1.8*r),r*.026);
      beam(iron,leg(i+1,l,low),leg(i,u,low+1.8*r),r*.026);
    }
  }
  function tank(h,H,w,W,color){beam(color,[x,y+h*r,z],[x,y+H*r,z],r*w,r*W,20)}
  tank(-.16,0,1.19,1.19,iron);
  tank(0,1.6,1,1,0x5c3545);
  for(let j=0;j<6;j++)tank(.08+.3*j,.11+.3*j,1.02,1.02,iron);
  for(let i=0;i<20;i++){
    const angle=tau*i/20;
    box(0x422639,x+r*Math.cos(angle),y+.8*r,z+r*Math.sin(angle),.025*r,1.6*r,.024*r,0,-angle,0);
  }
  tank(1.58,1.68,1.09,1.09,iron);
  tank(1.68,2.08,1.12,.05,0x402036);
  tank(2.07,2.16,.06,.06,iron);
}

function wires(city,z,offset) {
  const {beam,box}=city;
  const pole=0x42263d;
  for(let i=0;i<4;i++){
    const x=offset+14*i, h=6.8+Math.sin(i*2);
    beam(pole,[x,-2,z],[x,h,z],.14,.083);
    box(pole,x,h-.4,z,.15,.125,2.5);
    if(i===3)continue;
    for(let k=-1;k<2;k++){
      const depth=z+k*1.09;
      box(pole,x,h-.25,depth,.087,.35,.1);
      const point=t=>[x+14*t,h-.12+(6.8+Math.sin((i+1)*2)-h)*t-(3.8+k)*t*(1-t),depth];
      for(let j=0;j<10;j++)beam(pole,point(j/10),point((j+1)/10),.018,.018,4);
    }
  }
}

export function neighborhood(scene) {
  const rand=seeded(1927);
  const noise=paint(256,256,c=>{
    const n=c.createImageData(256,256);
    for(let i=0;i<n.data.length;i+=4){n.data[i]=rand()*256;n.data[i+3]=255}
    c.putImageData(n,0,0);
  });
  noise.wrapS=noise.wrapT=T.RepeatWrapping;
  noise.colorSpace=T.NoColorSpace;
  const sun={value:new T.Vector3(.507,.123,-1)};
  const sky=mesh(scene,new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
    uniforms:{sun,noiseTex:{value:noise},city:{value:horizon(rand)}},
    side:T.BackSide,depthWrite:false,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray=position;
        vec4 projected=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=projected.xyww;
      }`,
    fragmentShader:`
      uniform sampler2D noiseTex,city;
      uniform vec3 sun;
      varying vec3 ray;
      float noiseAt(vec2 p){return texture2D(noiseTex,p/256.).r;}
      vec2 turn(vec2 p){return vec2(p.x*.8-p.y*.6,p.x*.6+p.y*.8);}
      float fbm(vec2 p){
        float a=.53*noiseAt(p);
        p=turn(p*2.03+vec2(13.7,7.1)); a+=.26*noiseAt(p);
        p=turn(p*2.11+vec2(5.3,11.9)); a+=.13*noiseAt(p);
        p=turn(p*2.17+vec2(9.1,3.7)); a+=.08*noiseAt(p);
        return a/.92;
      }
      void main(){
        vec3 dir=normalize(ray);
        float altitude=max(0.,dir.y);
        float azimuth=atan(dir.x,-dir.z)/6.2831853+.5;
        float d=distance(dir,normalize(sun));
        float near=1.-smoothstep(0.,.75,d);
        // Gold horizon, coral, dusty magenta, violet zenith.
        vec3 color=mix(vec3(1.,.40,.23),vec3(.886,.208,.23),smoothstep(0.,.16,altitude));
        color=mix(color,vec3(.56,.15,.45),smoothstep(.10,.38,altitude));
        color=mix(color,vec3(.24,.13,.36),smoothstep(.28,.78,altitude));
        color+=vec3(.187,.093,.041)*exp(-2.4*d)+vec3(.101,.046,.026)*near*exp(-2.2*altitude);
        // Horizontal streaks bent by a coarse warp, lit from below.
        vec2 p=dir.xz/(altitude+.085)*vec2(3.0,5.9)+vec2(31.,17.);
        vec2 q=p+(vec2(fbm(p*.5+vec2(3.1,8.7)),fbm(p*.5+vec2(19.3,2.4)))-.5)*2.2;
        float body=fbm(q);
        body=body*.78+fbm(q*2.7+vec2(11.3,4.1))*.22;
        float thick=body-fbm(q+vec2(0.,.35))*.85;
        float cover=smoothstep(.47,.62,body)*smoothstep(.03,.1,altitude)*(1.-.7*smoothstep(.55,.95,altitude));
        cover*=.88-.67*(1.-smoothstep(.02,.18,d));
        vec3 under=mix(vec3(1.,.44,.30),vec3(1.,.65,.36),near);
        vec3 shade=mix(vec3(.48,.22,.39),vec3(.76,.34,.44),near);
        vec3 cloud=mix(shade,under,clamp(smoothstep(-.02,.16,thick)*(.55+.45*near),0.,1.));
        float rim=smoothstep(-.02,.06,thick)*(1.-smoothstep(.06,.18,thick));
        cloud=mix(cloud,vec3(1.,.61,.34),clamp(rim*(.5+.5*near),0.,1.)*.75);
        cloud=mix(cloud,vec3(.30,.15,.32),smoothstep(.12,.3,thick)*.55*(1.-.6*near));
        color=mix(color,cloud,cover*.60);
        color=min(color,vec3(1.,.78,.6))+vec3(.5,.26,.08)*exp(-9.*d)*.3;
        color+=vec3(1.,.62,.26)*exp(-d*14.)*.32+vec3(1.,.70,.36)*exp(-d*32.)*.12;
        vec3 disc=mix(vec3(1.,.69,.28),vec3(1.,.794,.45),1.-smoothstep(0.,.035,d));
        color=mix(color,disc,1.-smoothstep(.045,.046,d));
        vec3 haze=vec3(1.,.50,.30);
        color=mix(color,haze,(1.-smoothstep(0.,.16,altitude))*.25);
        vec4 blocks=texture2D(city,vec2(azimuth,(dir.y+.042)*2.56));
        vec3 urban=pow(blocks.rgb,vec3(.4545))+vec3(.22,.06,.01)*exp(-4.9*d);
        urban=mix(urban,haze,.16*(1.-smoothstep(.02,.14,dir.y)));
        gl_FragColor=sRGBTransferEOTF(vec4(mix(color,urban,blocks.a),1.));
      }`
  }));
  sky.frustumCulled=false;
  sky.renderOrder=10;
  const blocks=batch();
  for(let i=0;i<31;i++) {
    const angle=tau*i/31;
    const r=30+rand()*12, width=r*.23;
    const top=2.32+rand()**2*2.5;
    const x=r*Math.sin(angle),z=4-r*Math.cos(angle);
    const wall=[0x45273e,0x5e344a,0x613649,0x793948][Math.floor(rand()*4)];
    const box=(color,dx,y,dz,w,h,d)=>blocks.box(color,x+dx*Math.cos(angle)-dz*Math.sin(angle),y,z+dx*Math.sin(angle)+dz*Math.cos(angle),w,h,d,0,-angle);
    box(wall,0,top-5,0,width,10,6);
    box(0x45273e,0,top,0,width+.2,.21,6.18);
    box(wall,1.7,top+.62,1.3,1.2,1.3,1.2);
    if(i%3===0){
      box(0x382137,-width*.31,top+.457,.26,1.74,.92,1.4);
      for(let j=0;j<4;j++)box(0x713744,-width*.31,top+.214+j*.16,.985,1.57,.06,.065);
    }
    for(let a=-width/2+.72;a<width/2-.4;a+=1.32){
      for(let y=top-1.2;y>-.8;y-=1.95){
        box(rand()>.89?0xd56945:0x301f35,a,y,3,.62,1.02,.052);
        box(0x522b41,a,y+.078,3.024,.62,.082,.082);
        box(0x492339,a,y-.521,3.07,.74,.102,.21);
      }
    }
  }
  reservoir(blocks,-8.85,7.44,-22,1.65);
  reservoir(blocks,-23.4,7.49,-2.04,1.15);
  reservoir(blocks,19.6,7.5,11.4,1.86);
  reservoir(blocks,-12.4,6.25,24,1.63);
  wires(blocks,-24,8);wires(blocks,22,-16);
  blocks.build(scene);
  // The title is a separate camera cut. The light disc sits between the
  // players in the opener, then remains fixed in world space during play.
  return title=>title?sun.value.set(-.484,.224,-1):sun.value.set(-.615,.137,-.787);
}
