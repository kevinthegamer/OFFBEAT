import * as T from 'three';
import {batch,seeded} from './venue-kit.js';

// The hems, knees and necklines are rings of cloth. Vary the cuts, tilt
// and pleats without needing separate meshes or materials per spectator.
function tailoring(){
  const position=[],color=[],cadence=[],lift=[],indices=[];
  const tint=new T.Color();
  let x,z,c,s,size;
  function place(px,pz,yaw,scale){
    x=px;z=pz;size=scale;c=Math.cos(yaw)*scale;s=Math.sin(yaw)*scale;
  }
  function sew(rgb,rings,offset){
    tint.setHex(rgb);
    const n=9;
    const start=position.length/3;
    for(const [cx,y,cz,w,d,hem=0,twist=0,shade=1] of rings){
      for(let k=0;k<n;k++){
        const angle=k*2*Math.PI/n+twist;
        const across=Math.sin(angle),depth=Math.cos(angle);
        const [u,h,v]=offset([cx+w*across,y+hem*(across+.32*Math.sin(3*angle)),cz+d*depth]);
        position.push(x+c*u+s*v,h*size,z+c*v-s*u);
        const f=shade*(k%3===1?.89:1);
        color.push(tint.r*f,tint.g*f,tint.b*f);
      }
      if(start!==position.length/3-n){
        const row=position.length/3-n;
        for(let k=0;k<n;k++){
          const a=row+k,b=row+(k+1)%n;
          indices.push(a-n,b-n,a,b-n,b,a);
        }
      }
    }
  }
  function fill(phase,tempo,energy,base){
    while(cadence.length<position.length){cadence.push(phase,tempo,energy);lift.push(base);}
  }
  function finish(g){
    const first=g.attributes.position.count;
    const cloth=new T.BufferGeometry();
    cloth.setAttribute('position',new T.Float32BufferAttribute(position,3));
    cloth.setIndex(indices);
    cloth.computeVertexNormals();
    const normal=cloth.attributes.normal.array;
    for(const [key,values] of Object.entries({position,color,cadence,lift,normal})){
      const src=g.attributes[key],data=new Float32Array(src.array.length+values.length);
      data.set(src.array);data.set(values,src.array.length);
      g.setAttribute(key,new T.BufferAttribute(data,src.itemSize));
    }
    const ids=new Uint32Array(g.index.count+indices.length);
    ids.set(g.index.array);
    for(let i=0;i<indices.length;i++)ids[i+g.index.count]=indices[i]+first;
    g.setIndex(new T.BufferAttribute(ids,1));
    cloth.dispose();
  }
  return {place,sew,fill,finish};
}

// One batched mesh per side, including the tailored clothing.
export function stands(sides){
  const rand=seeded(705),contacts=sides.map(()=>[]);
  const railTop=1.44,benchTop=.5; // a raised bench along the perimeter
  const clock={value:0},reaction={value:0};
  const cloth=new T.MeshLambertMaterial({flatShading:true,vertexColors:true,color:0xe2c7ca,emissive:0x100914});
  // cadence = (phase, tempo, energy); lift shifts each body's motion frame so
  // seated, crouched and rail-perched fans flex at their own hips.
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.venueTime=clock;shader.uniforms.reaction=reaction;
    shader.vertexShader='uniform float venueTime,reaction; attribute vec3 cadence; attribute float lift;\n'+shader.vertexShader;
    // A narrow wash of sunset along upward-facing silhouette edges.
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
      float rim=pow(1.0-clamp(normal.z,0.0,1.0),3.0)*smoothstep(-.13,.46,normal.y);
      outgoingLight=outgoingLight*.91+vec3(.36,.087,.019)*rim;
      #include <opaque_fragment>
    `);
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float py=position.y-lift;
      float rest=fract(cadence.x*.1591);
      float beat=venueTime*cadence.y+cadence.x;
      float idle=sin(beat)*.02;
      float arms=max(py-1.46,0.);
      float weight=smoothstep(.74,1.51,py);
      transformed.x+=sin(beat*.41+rest*6.28)*.032*weight+arms*.21*sin(beat*1.55+rest*2.);
      transformed.z+=weight*(idle*.7+sin(beat*.63+rest*1.7)*.012+reaction*.057);
      transformed.y+=weight*(idle+cadence.z*(.037*sin(beat*1.79)+reaction*.085));
      transformed.y+=arms*.17*sin(beat*2.6+rest*1.3);
    `);
  };
  sides.forEach((side,index)=>{
    const people=batch(),clothParts=tailoring(),cadence=[],lifts=[];
    const fill=(phase,tempo,energy,lift)=>{
      clothParts.fill(phase,tempo,energy,lift);
      while(cadence.length<people.vertices()*3){cadence.push(phase,tempo,energy);lifts.push(lift);}
    };
    const width=index%2?17.18:18.8;
    // Lock a few silhouettes to the sight lines of the wide shot. X runs along
    // the bench, local +Z is inbounds. Keep prop and corner footprints clear.
    function fan(x,role,pose,look='',yaw,scale=1,depth){
      const seated=role==='seat',onRail=role==='perch',back=role==='back';
      const z=depth??(onRail?.02:seated?.9:back?.32:1.49+rand()*.11);
      const ang=yaw??(-Math.atan(x/9)+(rand()-.5)*.47);
      if(!onRail)contacts[index].push([x,z+(seated?.43:role==='crouch'?.13:0)]);
      people.place(x,z,ang,scale);
      clothParts.place(x,z,ang,scale);
      const hip=(onRail?railTop:seated?benchTop:0)/scale+(onRail||seated?.098:role==='crouch'?.64:.93);
      spectator(people,rand,role,pose,look,hip,clothParts.sew);
      const energy=['fist','roar','pump','both','clap','cup','call','point'].includes(people.lastPose)?1:.27;
      fill(rand()*6.28,1.95+rand()*2.3,energy,hip*scale-.72);
    }
    if(index===1){
      const x=1.26;
      // Raised seat with a braced footboard for the two perched spectators.
      people.place(x,.02,.19,1);
      const wood=0x6b4a32,dark=0x4a3224;
      people.box(wood,0,railTop-.035,0,1.5,.07,.26);
      people.box(dark,0,railTop-.6,.16,1.5,.05,.16);
      for(const px of [-.7,0,.7])people.box(dark,px,railTop/2,-.04,.07,railTop,.07);
      fan(x-.415,'perch',index?'call':'rest',index?'indigo':'olive',index?.23:.48,1.04);
      fan(x+.415,'perch','fist',index?'maroon':'scarlet',index?.15:.29,1.065);
    }
    // A few pockets of friends, interspersed with spectators leaning into
    // play. Stagger behind the benches instead of stacking at the same depth.
    const row=index===0?[
      [-7.86,'seat','chin'],[-7.15,'stand','hang','cream'],
      [-6.41,'stand','roar','white',.39,1.1],[-5.85,'back','hang','ink',.43,1.04],
      [-5.52,'crouch','knees','redcap',.28,1.155],[-4.76,'seat','elbows','black'],
      [-4.03,'stand','clap'],[-3.48,'back','phone'],[-3.15,'seat','chin'],
      [-2.39,'stand','point','indigo',.22,1.08],[-1.69,'back','point'],
      [-1.03,'back','cross','bone',.19,1.08],[-.43,'seat','elbows','big',.15,1.12],
      [.46,'seat','chin','old'],[1.22,'seat','knees','black'],[1.62,'back','phone'],
      [1.97,'seat','elbows'],[2.76,'stand','pump'],[3.54,'stand','cross'],
      [4.02,'back','cup'],[4.41,'crouch','knees'],[5.14,'seat','leanback'],
      [5.86,'seat','chin'],[6.58,'stand','clap'],[7.33,'stand','hang'],[8.02,'seat','elbows']
    ]:index===1?[
      [-7.27,'seat','leanback'],[-6.52,'stand','hang'],
      [-5.54,'stand','roar','bone',.36,1.14],[-4.92,'back','hang','ink',.26,1.05],
      [-4.57,'crouch','knees','bluecap',.34,1.16],[-3.91,'back','cross'],
      [-3.52,'seat','elbows','black',.31,1.07],[-2.79,'seat','knees','gold',.13,1.02],
      [-2.34,'back','hang','ink'],[-2.05,'stand','hips','yellow',.14,1.095],[-1.33,'seat','elbows','old'],
      [-.55,'seat','elbows','black',-.05,1.08],[.01,'back','clap','scarlet',-.05,1.05],[.38,'stand','hang','cream',-.12,1.11],
      [2.18,'back','pump','ink',-.16,1.05],
      [2.61,'seat','elbows','big',-.22,1.12],[3.45,'stand','fist','cream',-.2,1.05],
      [4.05,'back','cup'],[4.3,'crouch','knees','yellow'],[5,'seat','leanback'],
      [5.71,'seat','elbows'],[6.47,'stand','clap'],[7.24,'stand','clap','ink',undefined,1.07],[7.86,'stand','both','',undefined,1.03]
    ]:null;
    if(row){
      for(const [x,role,pose,look,angle,scale,depth] of row){
        fan(x,role,pose,look,angle,scale??(1.03+rand()*.11),depth);
      }
      // Close the ring: a grounded standing rank against the fence fills every
      // open gap so the crowd reads as one continuous band, not islands.
      const taken=row.map(r=>r[0]).concat(index===1?[.85,1.68]:[]).sort((a,b)=>a-b);
      const rest=['hang','hang','cross','hips','phone','clap','hang','cross'];
      for(let i=0;i<taken.length-1;i++){
        const gap=taken[i+1]-taken[i];
        const n=Math.floor(gap/.5);
        for(let k=1;k<=n&&gap>.6;k++){
          const x=taken[i]+gap*k/(n+1)+(rand()-.5)*.06;
          fan(x,'back',rest[Math.floor(rand()*rest.length)],'',undefined,1.0+rand()*.1,.12+rand()*.08);
        }
      }
    }else{
      const n=index===2?23:21;
      for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*.71+(rand()-.5)*.066;
        const bench=Math.abs(x)>.38&&Math.abs(Math.abs(x)-width/4)>.38;
        const role=bench&&rand()<.53?'seat':rand()<.24?'crouch':'stand';
        fan(x,role,null,'',undefined,1.02+rand()*.1);
        if(role!=='stand'&&j<n-1&&rand()<.53)fan(x+.32,'back');
      }
    }
    const crowd=people.build(side,cloth);
    crowd.geometry.setAttribute('cadence',new T.Float32BufferAttribute(cadence,3));
    crowd.geometry.setAttribute('lift',new T.Float32BufferAttribute(lifts,1));
    clothParts.finish(crowd.geometry);
  });
  return {contacts,animate(time,swish=0){clock.value=time;reaction.value=swish}};
}

const shade=(c,f)=>new T.Color(c).multiplyScalar(f).getHex();

function spectator(p,rand,role,forcedPose,look,hipY,sew){
  let {box,beam}=p;
  const pick=a=>a[Math.floor(rand()*a.length)];
  const heroWoman=['white','bone','yellow'].includes(look),heroBig=look==='big',heroOld=look==='old';
  const female=heroWoman||(!look&&rand()<.31);
  const skins=[0x5e3226,0x6a3a2a,0x77432f,0x8f5134,0xa85e3c,0xbb7048,0xc98457,0xd9966a,0xe0a27a];
  const skin=heroOld?0xcfa27e:heroWoman?0xc47747:look?pick(skins.slice(2,7)):pick(skins);
  const ws=heroBig?1.32:female?.92+rand()*.08:1.01+rand()*.18;
  const w=.2*ws;                       // chest radius
  const waist=female?w*.74:w*(.82+rand()*.1);
  const hipR=female?w*.98:w*.88;

  // ---------- pose skeleton ----------
  const seat=role==='seat',crouch=role==='crouch',perch=role==='perch';
  const standing=role==='stand'||role==='back';
  const posesStand=['pump','both','cross','hips','cup','clap','point','hang','phone','hang'];
  const pose=forcedPose||(seat?pick(['elbows','elbows','chin','knees','leanback','both','clap','cross']):
    crouch?pick(['knees','knees','pump','cup']):pick(posesStand));
  p.lastPose=pose;

  // Relaxed, upright posture at rest; only elbow-on-knee sitters hunch.
  const lean=['elbows','chin'].includes(pose)?.2+rand()*.05:['rest','call'].includes(pose)?.15:pose==='leanback'?-.11:
    crouch?.25:seat?.07+rand()*.07:perch?.12:pose==='roar'?-.064:.02+rand()*.06;
  const torsoLen=female?.477:.518;
  const sY=hipY+Math.sqrt(torsoLen*torsoLen-lean*lean*.96);
  const sx=w+.035;
  const headY=sY+.162,headZ=lean*1.29+.027;
  // Weight shifts laterally from pelvis to shoulder. Rotate the arms and
  // neckline with the shoulders, then pitch the head back toward the court.
  const roll=pose==='roar'?-.19:pose==='fist'?-.12:crouch?-.24:(rand()-.5)*.28;
  const twist=(rand()-.5)*.39;
  const offset=([x,y,z])=>{
    const t=Math.min(1,Math.max(0,(y-hipY)/.32));
    return [x+(hipY-y)*roll*t+z*twist*t,y+roll*x*t,z-x*twist*t];
  };
  beam=(c,a,b,...args)=>p.beam(c,offset(a),offset(b),...args);
  box=(c,x,y,z,bw,bh,bd,rx=0,ry=0,rz=0)=>{
    const t=Math.min(1,Math.max(0,(y-hipY)/.32));
    p.box(c,...offset([x,y,z]),bw,bh,bd,rx,ry+twist*t,rz+roll*t);
  };
  const ext=(a,b,e)=>{const d=b.map((n,i)=>n-a[i]),l=Math.hypot(...d)||1;
    return [a.map((n,i)=>n-d[i]/l*e),b.map((n,i)=>n+d[i]/l*e)];};
  const limb=(c,a,b,r,R,n=6)=>{const [A,B]=ext(a,b,Math.min(r,R)*.6);beam(c,A,B,r,R,n);};

  // ---------- wardrobe ----------
  const outfit=heroWoman?'crop':heroBig||['black','ink','olive','indigo'].includes(look)?'tank':look?'tee':
    female?pick(['crop','crop','tank','tee','hoodie']):pick(['tee','tee','tee','tank','jersey','hoodie','flannel']);
  const topC=({white:0xffe8ca,yellow:0xffbd1c,ink:0x29212c,big:0x211d2a,olive:0x725733,
    indigo:0x494754,maroon:0xb03d34,bone:0xf6ecdd,gold:0xef9c20,bluecap:0xddd3cf,scarlet:0xad2433,redcap:0xe2d8d3,cream:0xeadfcd,black:0x393544,old:0xe4dac6})[look]??pick(female?[0xe9e2d2,0xd8b44a,0x8a3a5a,0xc95a4a,0x2e3440,0x6a4a7a,0xe6dccb]:
    [0xe6e1d6,0xcfc9be,0xf0ece2,0x2e3440,0x3b3f4a,0x6b2f2f,0x2f4a35,0x8a6d2f,0x4a3358,0x4a5c66,0xb04a3a,0x2a5a6a]);
  const bottom=heroBig||look==='redcap'||look==='bluecap'?'cargo':look?'jeans':pick(['jeans','jeans','jeans','cargo','shorts','track']);
  const bottomC=look==='white'?0x645b80:look==='olive'?0x4b535b:bottom==='jeans'?pick([0x3a4f78,0x4a5f8a,0x2c3a5c,0x5b6f96,0x46527a]):
    bottom==='cargo'?pick([0x6e6448,0x5a5a48,0x7a6a50]):bottom==='track'?pick([0x1e2028,0x2a2a4a,0x5a2020]):
    pick([0x3a4157,0x6a5a60,0x4c4458,0x2f4a35,0x8a8070]);
  const shoeC=look?0xf0e8d4:pick([0xeae6dc,0xe4e0d6,0xd8d2c4,0x2f3138,0x8a3a34,0xb08a4a,0xeae6dc]);
  const sockC=0xece8de;

  // ---------- legs ----------
  const wl=rand()<.5?-1:1;            // weight leg
  const hipShift=standing?wl*.035:0;
  const lw=Math.min(ws,1.15);
  const baggy=bottom==='jeans'||bottom==='cargo'?1.42:1.12;
  for(const sign of [-1,1]){
    const free=perch?(look==='scarlet'||look==='indigo'?sign===1:sign===-1):sign!==wl;
    const inside=perch&&sign===(pose==='fist'?-1:1);
    const hip=[sign*hipR*.55+hipShift,hipY+(standing&&free?-.02:0),0];
    let knee,ankle;
    if(seat){
      const spread=pose==='elbows'||pose==='chin'?.235:.13+rand()*.09;
      knee=[sign*(spread+.02),.53+rand()*.04,.42+(free?.05:0)];
      ankle=[sign*(spread*.84+.074),.1,.315+(free?.235:rand()*.07)];
    } else if(crouch){
      knee=[sign*(.22+rand()*.05),free?.5:.43,free?.36:.31];
      ankle=[sign*.245,.1,free?.14:-.06];
    } else if(perch){
      knee=[sign*(inside?.166:free?.237:.212),hipY-(free?.085:.22),free?.38:.35];
      ankle=[sign*(inside?.1:free?.21:.245),knee[1]-(free?.42:.455),knee[2]+(free?.15:-.17)];
    } else {
      knee=free?[sign*.175+hipShift*.5,.5,.17]:[sign*.133+hipShift,.5,.025];
      ankle=free?[sign*(.21+rand()*.07),.1,.1+rand()*.12]:[sign*.163+hipShift*.4,.1,-.075];
    }
    const thR=(female?.088:.085)*lw*baggy,shR=.062*lw*baggy;
    if(bottom==='shorts'){
      limb(bottomC,hip,knee,thR*1.05,.075*lw);
      const mid=knee.map((n,i)=>n+(ankle[i]-n)*.12);
      beam(bottomC,knee,mid,.075*lw,.07*lw,6);
      limb(skin,knee,ankle,.05,.036,6);
      const sk=knee.map((n,i)=>n+(ankle[i]-n)*.55);
      beam(sockC,sk,ankle,.042,.04,6);
    } else {
      const mix=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t);
      if(!standing)limb(bottomC,hip,knee,thR*1.08,thR,7);
      const [ax,ay,az]=ankle;
      const folds=[
        [ax,ay-.031,az,shR*1.47,shR*1.37,sign*.02,0,.43],
        [ax,ay+.034,az,shR*1.56,shR*1.58,-sign*.038,.11,.88],
        [...mix(ankle,knee,.29),shR*1.31,shR*1.24,sign*.047,-.06,.65],
        [...mix(ankle,knee,.81),thR*.94,thR*.94,sign*.036,.23,.92],
        [knee[0],knee[1]+.026,knee[2],thR,thR,sign*.026,-.13,1.06]
      ];
      if(standing)folds.push(
        [...mix(knee,hip,.46),thR*1.075,thR*1.07,-sign*.046,.17,.96],
        [hip[0],hipY+.054,hip[2],thR*.87,thR*.89,0,0,.52]
      );
      sew(bottomC,folds,offset);
      if(bottom==='track')limb(0xe6e2d8,[hip[0]+sign*thR*.95,hip[1],hip[2]],[ankle[0]+sign*shR*1.2,ankle[1]+.05,ankle[2]],.012,.012,4);
      if(bottom==='cargo'){
        const pk=hip.map((n,i)=>n+(knee[i]-n)*.6);
        box(shade(bottomC,.82),pk[0]+sign*thR*.9,pk[1],pk[2],.03,.12,.11);
      }
    }
    // Slim, tapered sneaker: heel-to-toe beam on a thin sole. Not a crate.
    const yaw=sign*(.16+rand()*.4)*(inside?.21:1);
    const fy=perch?ankle[1]-.10:0;
    const tz=Math.cos(yaw),tx=Math.sin(yaw);
    const L=.25*Math.min(lw,1.05),hx=ankle[0],hz=ankle[2]-.05;
    const toe=[hx+tx*L,fy+.045,hz+tz*L],heel=[hx-tx*.02,fy+.07,hz-tz*.02];
    beam(shoeC,heel,toe,.079,.052,6);
    beam(shoeC,[hx,fy+.06,hz],[hx,fy+.13,hz+.01],.065,.067,6);
    box(shade(shoeC,.7),hx+tx*.139,fy+.097,hz+tz*.139,.109,.019,.053,.28,yaw);
    box(shoeC===0xeae6dc?0xc9c2b4:0xf2eee4,hx+tx*L*.45,fy+.018,hz+tz*L*.45,.136*lw,.036,L+.05,0,yaw);
  }
  // Pelvis + belt bridge both thighs into the shirt.
  beam(bottomC,[hipShift,hipY-.1,0],[hipShift*.5,hipY+.06,lean*.12],hipR,waist*1.02,6);
  if(bottom!=='shorts'&&bottom!=='track'){
    beam(0x241a18,[hipShift*.5,hipY+.03,lean*.1],[hipShift*.5,hipY+.065,lean*.12],waist*1.05,waist*1.05,6);
    box(0xc8b070,hipShift*.5,hipY+.048,lean*.12+waist*1.04,.04,.03,.012);
  }

  // ---------- torso: tapered V, angular facets ----------
  const chestY=hipY+torsoLen*.62,chestZ=lean*.62;

  if(outfit==='crop'){
    beam(skin,[hipShift*.5,hipY+.04,lean*.1],[0,chestY-.035,chestZ],waist,.126,8);
    beam(skin,[0,chestY-.043,chestZ],[0,sY+.015,lean],.127,.114,8);
    sew(topC,[
      [0,chestY-.091,chestZ,w*.93,w*.89,-.012,-.12,.61],
      [0,chestY-.038,chestZ,w*1.03,w*1.04,.008,.18,.84],
      [0,chestY+.042,chestZ,w*1.04,w*1.02,.007,-.08,1],
      [0,sY-.073,lean,w*.83,w*.745,.004,.19,1.09]
    ],offset);
    for(const sign of [-1,1]){
      beam(topC,[sign*.108,sY+.047,lean],[sign*.097,chestY,chestZ+w*.8],.036,.05,5);
    }
  } else {
    const loose=['tee','hoodie','flannel'].includes(outfit);
    const r0=loose?w*1.14:waist;
    // Narrow collar, broad sloped shoulders, creases at the waist.
    const rings=[
      [hipShift,hipY-(loose?.087:0),0,r0,r0*.79,-.032,.15,.48],
      [hipShift,hipY+.02,lean*.1,r0*1.025,r0*.81,-.052,-.11,.88],
      [hipShift*.5,hipY+.112,lean*.29,r0*.921,r0*.76,.035,.16,.82],
      [0,hipY+(sY-hipY)*.59,lean*.64,w*1.09,w*.91,.016,-.16,1],
      [0,sY-.08,lean,w*(loose?1.157:1.02),w*.72,0,.065,1],
      [0,sY+.019,lean,w*.55,w*.43,0,.1,1.09],
      [0,sY+.019,lean,.054,.054,0,0,.48]
    ];
    sew(topC,rings,offset);
    if(loose)beam(shade(topC,.75),[0,sY+.011,lean],[0,sY+.027,lean],.096,.092,8);
    if(look==='scarlet'||look==='maroon'){
      const ink=0x762130;
      for(const sign of [-1,1])beam(ink,[sign*.068,sY-.077,lean+.162],[0,sY-.175,lean+.176],.019,.024,4);
    }
    if(outfit==='tank'||outfit==='jersey'){
      // Bare shoulders read through the armholes.
      for(const s of [-1,1]){
        beam(skin,[s*w*.6,sY-.04,lean],[s*sx,sY-.073,lean],.062,.074,6);
        beam(topC,[s*w*.59,sY+.023,lean],[s*w*.55,sY-.134,lean+w*.66],.044,.049,5);
      }
      if(outfit==='jersey'){
        const trim=0xe8e2d6;
        box(trim,0,sY-.05,lean+w*.7,.13,.02,.02,-.3);
        box(trim,0,chestY,chestZ+w*1.03,.1,.12,.012);
        box(topC,0,chestY,chestZ+w*1.04,.06,.08,.012);
      }
    }
    if(outfit==='hoodie'){
      box(topC,0,sY+.03,lean-.13,.24*ws,.14,.12,.3);
      box(shade(topC,.72),0,hipY+.15,lean*.3+w*.98,.2*ws,.09,.02);
      for(const s of [-1,1])beam(0xe6e0d4,[s*.04,sY-.02,lean+w*.7],[s*.045,sY-.16,lean*.8+w],.008,.008,4);
    }
    if(outfit==='flannel'){
      // Open overshirt over a light tee.
      box(0xe6e1d6,0,chestY,chestZ+w*.95,.12,.26,.03);
      for(const s of [-1,1])box(shade(topC,.75),s*.07,chestY-.04,chestZ+w*.98,.018,.34,.02);
    }
  }

  // Neck & traps
  beam(shade(skin,.83),[0,sY-.04,lean],[0,sY+.128,headZ],female?.059:.082,female?.049:.066,6);
  for(const s of [-1,1])beam(outfit==='tank'||outfit==='jersey'||outfit==='crop'?skin:topC,
    [s*.051,sY-.027,lean],[s*sx,sY-.087,lean],.059,.077,7);

  // ---------- arms ----------
  const sleeve=outfit==='hoodie'||outfit==='flannel'?1:outfit==='tee'?.77:0;
  for(const sign of [-1,1]){
    const S=[sign*sx,sY-.077,lean];
    const lead=sign===1;
    const at=(dx,dy,dz)=>[S[0]+sign*dx,S[1]+dy,S[2]+dz];
    let elbow,hand,prop=null;
    const hang=()=>{elbow=at(.055,-.275,-.047);hand=at(.032,-.566,.088);};
    switch(pose){
      case 'fist': case 'roar':
        if(!lead){elbow=at(.098,.264,.064);hand=at(-.045,.5,.14);}
        else if(pose==='roar'){elbow=at(.174,.124,.115);hand=at(.285,.337,.22);}
        else if(perch){elbow=at(.119,-.208,.095);hand=[.195,hipY+.015,.36];}
        else hang();
        break;
      case 'rest': case 'call':
        elbow=[sign*.242,hipY+.042,.392];
        hand=pose==='call'&&lead?[.121,headY-.11,headZ+.13]:[-sign*.048,hipY+.026+(lead?.051:0),.543];
        break;
      case 'pump': if(lead){elbow=at(.13,.2,.04);hand=at(.05,.45,.1);}else{elbow=at(.1,-.24,.06);hand=at(.02,-.36,.28);} break;
      case 'both': elbow=at(.17,.2,.03);hand=at(.24+rand()*.06,.44+rand()*.06,.07); break;
      case 'cross': elbow=at(.03,-.25,.13);hand=[-sign*w*.55,sY-.17+(lead?.03:0),lean+w+.07]; break;
      case 'hips': elbow=at(.2,-.18,-.05);hand=[sign*(waist+.04),hipY+.1,.02]; break;
      case 'cup': elbow=at(.16,-.2,.16);hand=[sign*.085,headY-.13,headZ+.2]; break;
      case 'clap': elbow=at(.1,-.2,.16);hand=[sign*.035,sY-.06,lean+.34]; break;
      case 'point': if(lead){elbow=at(.06,-.03,.26);hand=at(.03,.06,.52);}else hang(); break;
      case 'phone': if(lead){elbow=at(.08,-.14,.18);hand=[sign*.08,sY+.12,lean+.38];prop='phone';}else hang(); break;
      case 'elbows': elbow=[sign*.21,.66,.4];hand=lead&&rand()<.5?[sign*.05,headY-.13,headZ+.08]:[sign*.03,.74,.58]; break;
      case 'chin': elbow=[sign*.2,.66,.38];hand=lead?[sign*.03,headY-.12,headZ+.08]:[sign*.05,.72,.56]; break;
      case 'knees': if(crouch){elbow=at(.024,-.175,.112);hand=[sign*.16,.585,.51];}else{elbow=at(.08,-.26,.1);hand=[sign*.18,.62,.38];} break;
      case 'leanback': elbow=at(.12,-.22,-.12);hand=[sign*(sx+.1),.52,-.2]; break;

      default: hang();
    }
    if(pose==='hang'&&lead&&rand()<.35){elbow=at(.06,-.26,-.06);hand=[sign*(waist+.05),hipY-.02,.06];}

    const uR=(female?.056:.068)*ws,fR=(female?.046:.054)*ws;
    if(sleeve>0){
      const cuff=S.map((n,i)=>n+(elbow[i]-n)*sleeve);
      limb(topC,[sign*.088,sY-.065,lean],S,uR*1.21,uR*1.27,7);
      limb(topC,S,cuff,uR*1.235,uR*1.41,7);
      if(sleeve<1){
        const lip=cuff.map((v,i)=>v+(elbow[i]-v)*.94);
        beam(shade(topC,.55),cuff,lip,uR*1.41,uR*1.47,7);
        limb(skin,cuff,elbow,uR*.97,fR*1.13);
      }
    } else limb(skin,S,elbow,uR,fR*1.05);
    limb(sleeve===1?topC:skin,elbow,hand,sleeve===1?fR*1.25:fR,fR*.82);
    if(sleeve===1)beam(skin,hand.map((n,i)=>n+(elbow[i]-n)*.08),hand,fR*.85,fR*.8,5);

    if(rand()<.18)beam(pick([0xe6e0d4,0xd8c070,0x1a1a22]),elbow.map((n,i)=>n+(hand[i]-n)*.78),elbow.map((n,i)=>n+(hand[i]-n)*.9),fR*1.15,fR*1.1,5);
    // Hand: tapered mitt pointing along the forearm, thumb splayed.
    const d=hand.map((n,i)=>n-elbow[i]),dl=Math.hypot(...d)||1,u=d.map(n=>n/dl);
    const tip=hand.map((n,i)=>n+u[i]*.085);
    if(hand[1]>sY+.25){
      beam(skin,hand,tip,.048*ws,.057*ws,6);
      box(skin,...tip,.105,.072,.10,-.25);
      if(look)for(let k=-1;k<=1;k++)box(shade(skin,.82),tip[0]+k*.029,tip[1],tip[2]+.05,.024,.049,.024,-.3);
    }else if((pose==='knees'||pose==='rest'||(perch&&pose==='fist'))&&hand[1]<hipY+.12){
      const palm=[hand[0]-sign*.026,hand[1]-.042,hand[2]+.039];
      beam(skin,hand,palm,.043,.051,6);
      for(let k=-1;k<=1;k++)beam(skin,[palm[0]+k*.029,palm[1]+.018,palm[2]],
        [palm[0]+k*.027,palm[1]-.06,palm[2]+.025],.016,.011,4);
    }else beam(skin,hand,tip,.042*ws,.034*ws,5);
    beam(skin,hand,[hand[0]-sign*.03,hand[1]+.03,hand[2]+.02],.013,.011,4);
    if(prop==='phone')box(0x15171c,tip[0],tip[1]+.03,tip[2],.055,.1,.012,-.3);
  }

  // ---------- accessories ----------
  if(!look&&rand()<.2&&standing){
    // Crossbody bag: strap from shoulder to opposite hip, pouch at the hip.
    const bc=pick([0x1e1e24,0x6a4a2a,0x8a3a34,0x3a4a3a]);
    beam(bc,[sx*.8,sY,lean+w*.55],[-w*.9,hipY+.05,lean*.2+w*.55],.012,.012,4);
    box(bc,-w*.95,hipY+.02,w*.55,.08,.13,.18,0,0,.1);
  } else if(!look&&rand()<.16&&!perch&&!seat){
    const bc=pick([0x2a2a30,0x5a2a2a,0x2a3a5a,0x4a5a3a]);
    box(bc,0,chestY,chestZ-w*1.05,w*1.4,.32,.14,-.08);
    for(const s of [-1,1])beam(bc,[s*w*.6,sY,lean+w*.2],[s*w*.7,chestY-.1,chestZ+w*.8],.012,.012,4);
  } else if(!look&&seat&&rand()<.35){
    // Bag or duffel at the sitter's feet.
    box(pick([0x2a2a30,0x6a4a2a,0x2f4a35,0x8a3a34]),(rand()<.5?-1:1)*.34,.09,.32,.26,.18,.16,0,rand()*.6);
  }
  if((rand()<.28&&!female)||heroOld||heroBig){
    const chainC=rand()<.6?0xd8c070:0xc0c4c8;
    beam(chainC,[-.07,sY+.02,lean+.06],[0,sY-.1,lean+w*.85],.009,.009,4);
    beam(chainC,[.07,sY+.02,lean+.06],[0,sY-.1,lean+w*.85],.009,.009,4);
    box(chainC,0,sY-.12,lean+w*.88,.035,.045,.015);
  }
  if(heroBig||(!female&&rand()<.08)){
    for(const s of [-1,1])beam(0xe8e4da,[s*w*.55,sY+.02,lean+w*.55],[s*w*.35,chestY-.12,chestZ+w*1.02],.04,.035,4);
  }

  // ---------- head ----------
  const hy=headY,hz=headZ+.015,shout=['call','fist','roar','pump','both','cup','point'].includes(pose);
  {
    const hs=1.325,cy=hy-.1,cz=hz,b0=beam,x0=box;
    const pitch=perch?.08:pose==='roar'?-.21:crouch?-.105:.03;
    const a=Math.cos(pitch),b=Math.sin(pitch);
    const sp=([x,y,z])=>[x*hs,cy+hs*(a*(y-cy)-b*(z-cz)),cz+hs*(a*(z-cz)+b*(y-cy))];
    beam=(c,A,B,r,R=r,n=8)=>b0(c,sp(A),sp(B),r*hs,R*hs,n);
    box=(c,x,y,z,bw,bh,bd,rx=0,ry,rz)=>x0(c,...sp([x,y,z]),bw*hs,bh*hs,bd*hs,rx+pitch,ry,rz);
  }
  const darkSkin=shade(skin,.78),lipC=female?shade(skin,.55)+0x100404:shade(skin,.62);
  // Faceted skull, jaw wedge and cheek planes.
  beam(skin,[0,hy-.03,hz-.005],[0,hy+.085,hz-.01],female?.07:.074,.06,7);
  beam(skin,[0,hy-.02,hz+.005],[0,hy-.1,hz+.022],female?.064:.07,female?.034:.044,6);
  beam(skin,[0,hy-.02,hz-.062],[0,hy+.06,hz-.06],.05,.036,6);
  for(const s of [-1,1])beam(skin,[s*.052,hy+.01,hz+.02],[s*.042,hy-.055,hz+.03],.026,.02,5);
  box(darkSkin,0,hy+.024,hz+.064,.118,.016,.022);
  for(const s of [-1,1]){
    box(0x1e1412,s*.032,hy-.004,hz+.071,.03,.011,.013,0,0,s*.14);
    box(0x341912,s*.032,hy+.014,hz+.07,.04,.009,.015,0,0,s*.25);
    if(female)box(0x1e1412,s*.045,hy+.002,hz+.066,.01,.006,.01,0,0,s*.5);
    beam(skin,[s*.07,hy+.005,hz-.005],[s*.074,hy-.03,hz-.005],.017,.011,5);
    if(heroWoman){
      const ring=t=>[s*(.083+.022*Math.sin(t)),hy-.061+.029*Math.cos(t),hz];
      for(let i=0;i<6;i++)beam(0xf1b959,ring(i*Math.PI/3),ring((i+1)*Math.PI/3),.005,.005,4);
    }else if(female||rand()<.12)box(0xd8c070,s*.075,hy-.055,hz-.002,.006,female?.04:.016,.03);
  }
  box(skin,0,hy-.014,hz+.08,.03,.042,.034,.18,0,.08);
  if(shout){
    box(0x2a1614,0,hy-.058,hz+.076,.054,.043,.023);
    box(0xffead9,0,hy-.042,hz+.088,.05,.009,.005);
  }
  else box(lipC,0,hy-.05,hz+.078,.05,.01,.012);
  if(!female&&(heroOld||rand()<.32)&&!shout){
    const bc=heroOld?0xb8b4ac:pick([0x2a1a18,0x3a2418,0x1a1210]);
    beam(bc,[0,hy-.088,hz+.03],[0,hy-.03,hz+.06],.046,.058,6);
    for(const s of [-1,1])beam(bc,[s*.058,hy-.02,hz+.03],[s*.058,hy-.07,hz+.02],.02,.015,5);
    if(!shout)box(bc,0,hy-.038,hz+.08,.055,.01,.014);
  }
  const hairC=pick([0x1a1210,0x2a1a18,0x3a2418,0x1a1210,0x5a3a20]);
  const headwear=heroOld?'flat':heroWoman?'long':heroBig||look==='olive'?'bucket':
    look==='redcap'||look==='ink'||look==='bluecap'||look==='maroon'?'capBack':look?'capFwd':female?
    pick(['long','long','ponytail','braids','bun','band','afro']):
    pick(['none','none','capFwd','capBack','capBack','band','durag','beanie','cornrow','afro','fitted']);
  const hatC=()=>look==='redcap'?0xe13f29:look==='bluecap'?0x264466:look==='cream'||look==='indigo'?0xffe0ac:look==='scarlet'?0x21233d:pick([0x2a2a30,0x5a2a2a,0x2a3a5a,0x3a4a3a,0x8a6a30,0xd8d2c4,0xb04a3a]);
  const cap=(hc,brim)=>{
    beam(hc,[0,hy+.036,hz-.008],[0,hy+.092,hz-.012],.086,.077,8);
    beam(hc,[0,hy+.092,hz-.012],[0,hy+.108,hz-.012],.077,.042,8);
    box(shade(hc,.82),0,hy+.064,hz+.072,.042,.031,.013);
    box(hc,0,hy+.058,hz+brim*.09,.11,.014,.1,brim*-.14);
    if(brim<0)box(shade(hc,.7),0,hy+.04,hz-.075,.05,.03,.02);
  };
  const hairCap=()=>beam(hairC,[0,hy+.045,hz-.006],[0,hy+.095,hz-.006],.077,.056,7);
  switch(headwear){
    case 'bucket':
      beam(0xd6ba95,[0,hy+.042,hz-.011],[0,hy+.106,hz-.013],.088,.069,8);
      beam(0xc8aa88,[0,hy+.03,hz-.006],[0,hy+.052,hz-.011],.122,.081,8);break;
    case 'capFwd':cap(hatC(),1);break;
    case 'capBack':cap(hatC(),-1);break;
    case 'fitted':{const hc=hatC();cap(hc,1);box(0xd8c070,0,hy+.07,hz+.074,.02,.02,.008);break;}
    case 'flat':{const hc=pick([0x4a3a2a,0x2a2a30,0x5a4a3a]);
      beam(hc,[0,hy+.055,hz-.008],[0,hy+.105,hz-.008],.086,.078,7);box(hc,0,hy+.062,hz+.055,.14,.016,.1,.1);break;}
    case 'band':beam(pick([0xd8d2c4,0x8a3a34,0x3a4a5a,0x2a2a30]),[0,hy+.03,hz],[0,hy+.055,hz],.078,.076,7);
      hairCap();if(female)beam(hairC,[0,hy+.02,hz-.06],[0,hy-.18,hz-.08],.07,.04,6);break;
    case 'durag':{const hc=pick([0x2a2a30,0x3a2a4a,0x1a1a22,0x6b2f2f]);
      beam(hc,[0,hy+.015,hz-.01],[0,hy+.105,hz-.02],.08,.068,7);
      beam(hc,[0,hy+.03,hz-.062],[0,hy-.16,hz-.1],.026,.012,4);break;}
    case 'beanie':{const hc=pick([0x2f4a35,0x6b2f2f,0x4a3358,0x3a3a44]);
      beam(hc,[0,hy+.02,hz-.01],[0,hy+.135,hz-.025],.084,.056,7);
      beam(shade(hc,.8),[0,hy+.02,hz-.01],[0,hy+.05,hz-.01],.088,.087,7);break;}
    case 'afro':
      beam(hairC,[0,hy-.01,hz-.025],[0,hy+.07,hz-.025],.09,.135,7);
      beam(hairC,[0,hy+.07,hz-.025],[0,hy+.17,hz-.025],.135,.07,7);break;
    case 'cornrow':case 'braids':
      for(let q=-2;q<=2;q++){
        beam(hairC,[q*.026,hy+.08,hz+.045],[q*.03,hy+.06,hz-.05],.012,.011,4);
        beam(hairC,[q*.03,hy+.06,hz-.05],[q*.031,hy+.015,hz-.075],.011,.009,4);
        if(headwear==='braids')beam(hairC,[q*.031,hy+.02,hz-.075],[q*.034,hy-.2,hz-.09],.01,.007,4);
      }
      beam(hairC,[0,hy+.045,hz-.005],[0,hy+.085,hz-.005],.075,.056,7);break;
    case 'ponytail':hairCap();
      beam(hairC,[0,hy+.07,hz-.055],[0,hy+.01,hz-.11],.032,.026,5);
      beam(hairC,[0,hy+.01,hz-.11],[0,hy-.2,hz-.12],.026,.012,5);break;
    case 'bun':hairCap();beam(hairC,[0,hy+.09,hz-.05],[0,hy+.15,hz-.06],.045,.04,6);break;
    case 'long':
      beam(hairC,[0,hy+.02,hz-.045],[0,hy+.098,hz-.02],.088,.064,7);
      beam(hairC,[0,hy+.02,hz-.06],[0,hy-.2,hz-.08],.075,.05,6);
      for(const s of [-1,1]){
        beam(hairC,[s*.06,hy+.04,hz-.016],[s*.083,hy-.14,hz-.074],.042,.041,5);
        beam(hairC,[s*.083,hy-.14,hz-.074],[s*.104-.043,hy-.254,hz-.111],.043,.019,5);
      }break;
    default:hairCap();
  }
  if(!female&&headwear==='none'&&rand()<.15){
    box(0x1a1a22,0,hy-.004,hz+.072,.12,.024,.014);
    for(const s of [-1,1])box(0x1a1a22,s*.066,hy-.004,hz+.038,.01,.016,.065);
  }
}
