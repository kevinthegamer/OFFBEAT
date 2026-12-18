import * as T from 'three';

// OFFBEAT • Seven and Check. The sculpt uses millimetres. Each articulated
// part is batched once, with painted facets and no camera-facing surfaces.
const pi = Math.PI, tau = 2*pi, {cos, sin, hypot} = Math;
const v = (x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mix = (a,b,t)=>a+(b-a)*t;
const clamp = (t,a=0,b=1)=>Math.min(b,Math.max(a,t));
function smooth(a,b,x) {
  const u = clamp((x-a)/(b-a));
  return u*u*(3-2*u);
}
function group(parent,name) {
  const g=new T.Group();
  g.name=name;
  parent.add(g);
  return g;
}
const colorCache=new Map();
function paint(hex) {
  if(typeof hex !== 'number') return hex;
  if(!colorCache.has(hex))colorCache.set(hex,new T.Color(hex));
  return colorCache.get(hex);
}
const tone = (hex,shade)=>paint(hex).clone().multiplyScalar(shade);
const cotton=0xffe5bf, hair=0x251c23, ink=0x160f18;
const skinMat = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const mm = p=>v(...p);
const unitY=v(0,1,0), down=v(0,-1,0);
// Fictional streamer challengers. All reuse Check's rig (id 1); only visuals differ.
export const looks={
  dash:{name:'Dash',skin:0x7a4025,kit:0x1b1d1a,trim:0xb6f23a,
    shoe:{light:0xb6f23a,mid:0x1b1d1a,dark:0x141414,cream:0xe8ffd0},number:'11',hair:'locs',face:[.96,1.04,1],build:[.94,1,.95]},
  mirror:{name:'Mirror',skin:0xd2a07a,kit:0x3d1d6e,trim:0xd9dbe3,
    shoe:{light:0xf5f5fa,mid:0x5a3a9a,dark:0x241540,cream:0xffffff},number:'24',hair:'fade',face:[.97,1.04,.98],build:[.96,1,.97]},
  fuse:{name:'Fuse',skin:0xb5703f,kit:0x1f4fd6,trim:0xff7a1a,
    shoe:{light:0xff7a1a,mid:0x1f4fd6,dark:0x101c40,cream:0xfff2e0},number:'00',hair:'spikes',face:[1.06,.97,1.03],build:[1.06,1,1.05]},
  rewind:{name:'Rewind',skin:0x5a3422,kit:0x5b2650,shorts:0x2f2d33,trim:0xd8a531,
    shoe:{light:0x3a383e,mid:0x2f2d33,dark:0x1a191d,cream:0xd8a531},number:'88',hair:'cap',face:[1.04,.99,1.01],tape:true,build:[1.05,1,1.04]}
};
const scalp=[[-42,87,92,-7],[27,109,122,-6],[91,112,125,-9],[118,76,96,-10]];
const crown=(p,i,j,a)=>{if(!i)p.y+=64*cos(a)};
function styleHair(h,look){
  const style=look.hair;
  if(style==='locs'){
    // Tied-up locs: roots hug the scalp into a lime tie, then fountain out in arcs.
    const root=0x2a1712, tipC=0x8a4a26;
    h.hull(scalp,0x24140f,14,crown);
    const tx=0,ty=150,tz=-30;
    h.rock(tx,ty-4,tz,26,18,26,0xb6f23a);
    h.rock(tx,ty+6,tz,18,12,18,tone(0xb6f23a,.7));
    for(let k=0;k<16;k++){
      const a=k/16*tau+.35, q=((k*5)%7)/7;
      const rx=sin(a)*84, rz=cos(a)*80-10, ry=74+22*cos(a);
      const out=v(sin(a+.4*sin(k*2.3)),0,cos(a)*.6-.8).normalize();
      const reach=70+60*q, rise=22+30*((k*3)%5)/5, drop=60+70*((k*7)%4)/4;
      const r0=11+((k*3)%3)*.7;
      const path=[[rx*.95,ry,rz,r0+2],[rx*.7,ry+34,rz*.72-4,r0+1.5],[rx*.32,ry+60,rz*.3-16,r0+1],[tx+rx*.06,ty-6,tz+rz*.06,r0]];
      for(let i=1;i<=5;i++){
        const u=i/5, arcY=rise*sin(pi*u*.8)-drop*u*u;
        path.push([tx+out.x*reach*u,ty+arcY,tz+out.z*reach*u-18*u,mix(r0,6,u)]);
      }
      h.cord(path,i=>i<3?tone(root,.9+.2*q):tone(root,1).lerp(paint(tipC),clamp((i-2)/6)).multiplyScalar(.9+.2*q),6);
    }
    // Loose locks: two at the temples, one over the brow.
    const loose=i=>tone(0x3a2016,1).lerp(paint(tipC),i/4);
    for(const s of [-1,1])h.cord([[s*80,48,66,9],[s*90,22,66,8],[s*88,-10,62,7.5],[s*82,-36,58,6.5],[s*86,-56,50,5]],loose,6);
    h.cord([[24,64,112,9],[34,40,118,8],[40,16,120,7],[36,4,120,5]],loose,6);
  } else if(style==='fade'){
    // Skin fade at the sides; tapered platinum clumps sweep forward into a lifted quiff.
    h.hull(scalp,(i,j)=>i<1?tone(0x2f2a28,.85):tone(0xd9dbe3,i>2?.95:.7),14,crown);
    for(let k=0;k<12;k++){
      const t=k/11, sx=-70+140*t, ex=sx*.55+22+24*t, crest=10+22*sin(pi*clamp(t*1.25));
      const body=tone(0xd9dbe3,.74+.38*((k*.37)%1)), tip=tone(0xd9dbe3,1.05+.1*t);
      h.cord([[sx*.8,90+10*Math.abs(t-.5),-92+24*t,5],[sx*.9,120,-50+10*t,10],[sx*.85+4,142+crest*.4,-2,15+3*t],
        [mix(sx,ex,.6),146+crest*.8,48,16],[ex*.95,152+crest,92,10],[ex,150+crest*.9,112+6*t,4]],
        i=>i===0?0x6b6670:i<4?body:tip,7);
    }
    // Tinted shades pushed up into the hair as a fashion accent; the eyes stay visible.
    h.cord([[-62,104,96,6],[-50,110,112,6],[-20,112,122,6],[0,112,124,6],[20,112,122,6],[50,110,112,6],[62,104,96,6]],0x3a2a6a,8);
    h.cord([[-46,106,114,6],[-20,108,124,6.5],[0,108,126,6],[20,108,124,6.5],[46,106,114,6]],0x9fe6ff,8);
  } else if(style==='spikes'){
    h.hull(scalp,0x1a1410,14,crown);
    for(let k=0;k<22;k++){
      const a=k/22*tau+.17;
      const bx=sin(a)*76, bz=cos(a)*72-10, by=96+14*cos(a), len=34+24*((k*3)%5)/5;
      h.cord([[bx,by,bz,12],[bx*1.1+4*sin(k),by+len*.5,bz*.9+2,9],[bx*1.3+sin(a)*10,by+len,bz*1.2+cos(a)*6,4]],
        i=>i===0?0x2a2018:i===1?tone(0x2a2018,1).lerp(paint(0xf0c020),.6):0xf0c020,5);
    }
    // Padded over-ear headphones: cushion, shell and cap, with a thick band.
    for(const s of [-1,1]){
      h.rock(s*104,-22,0,14,50,46,0x2b2b2b);
      h.rock(s*122,-22,0,22,56,52,0xff7a1a);
      h.rock(s*140,-22,0,6,34,32,0x1f4fd6);
    }
    h.cord([[-122,24,0,11],[-120,110,-4,12],[-70,172,-6,12],[0,184,-8,12],[70,172,-6,12],[120,110,-4,12],[122,24,0,11]],0x2b2b2b,8);
    h.cord([[-108,120,2,8],[-64,162,-2,8],[0,174,-4,8],[64,162,-2,8],[108,120,2,8]],0x444444,8);
  } else if(style==='cap'){
    const cap=0x1c1a22, gold=0xd8a531;
    h.hull([[30,118,128,-6],[60,122,130,-8],[95,114,122,-9],[122,88,96,-10],[140,46,52,-10],[146,8,10,-10]],
      (i,j)=>tone(cap,j%5===0?.7:1),16);
    h.hull([[48,92,20,-140],[54,94,22,-150],[58,90,18,-160]],cap,12);
    h.rock(0,147,-10,16,12,16,gold);
    h.cord([[-112,40,70,7],[-70,52,112,8],[0,58,128,8],[70,52,112,8],[112,40,70,7]],gold,8);
    // Short hair under the cap, greying at the temples.
    for(let k=0;k<10;k++){
      const a=-pi*.7+k/9*pi*1.4, x=sin(a)*104, z=-cos(a)*100+8, y=22+10*sin(k*1.3);
      h.rock(x,y,z,16,22,16,k<2||k>7?0x7f7a76:0x1e1515);
    }
  }
}

// Rival faces: per-side features (x mirrored by s); centre pieces only when s===1.
function faceFeatures(h,s,skin,look){
  const warm=c=>{const t=tone(skin,c);t.r=Math.min(1,t.r*1.08);t.b*=.84;return t};
  const light=tone(skin,1.13), shadow=warm(.62), white=0xf3e4d2, nostril=0x2a120c;
  const patch=(c,...pts)=>h.patch(c,...pts.map(([x,y,z])=>[x*s,y,z]));
  const lip=warm(.72);
  const eye=(dy,open,iris)=>{
    // dy shifts the eye, open scales lid height; iris colour per rival.
    const Y=y=>y*open+dy;
    patch(shadow,[8,Y(-2),115],[36,Y(10),112],[70,Y(6),92],[63,Y(-17),93],[32,Y(-26),109],[12,Y(-22),115]);
    patch(ink,[10,Y(-9),117],[31,Y(-2),116],[66,Y(-2),97],[53,Y(-19),105],[28,Y(-22),116]);
    patch(white,[15,Y(-11),118],[40,Y(-6),114],[59,Y(-5),103],[49,Y(-17),110],[31,Y(-19),116]);
    patch(iris,[27,Y(-8),119],[45,Y(-7),116],[45,Y(-16),116],[30,Y(-19),119]);
    patch(ink,[31,Y(-9),120],[41,Y(-9),118],[41,Y(-16),118],[33,Y(-17),120]);
    patch(0xfff4e6,[37,Y(-10),121],[40,Y(-10),121],[39,Y(-13),121]);
  };
  const L=look.hair;
  if(L==='locs'){ // Dash: wide alert eyes, eager arched brows, broad nose, open grin.
    eye(0,1.18,0x3b2216);
    patch(ink,[4,8,121],[30,24,117],[52,30,110],[76,18,90],[54,22,108],[16,4,121]);
    patch(0x1a1210,[8,10,122],[32,26,118],[54,30,111],[44,24,116],[14,8,122]);
    patch(light,[38,-30,110],[66,-28,94],[74,-44,86],[56,-54,98],[40,-44,108]);
    patch(light,[2,8,117],[10,-2,117],[24,-44,114],[0,-42,144]);
    patch(shadow,[0,-42,144],[24,-44,114],[30,-54,111],[0,-58,120]);
    patch(nostril,[10,-52,117],[26,-50,114],[28,-56,112],[12,-58,118]);
    // Grin: dark mouth, teeth band, then lips framing it.
    patch(0x3a1a14,[0,-74,119],[24,-74,116],[46,-78,104],[30,-92,110],[0,-94,118]);
    patch(0xf4eadf,[0,-75,120],[24,-75,117],[42,-78,106],[26,-82,114],[0,-82,120]);
    patch(lip,[0,-69,121],[22,-69,118],[48,-76,104],[44,-78,105],[22,-74,119],[0,-74,121]);
    patch(lip,[0,-93,120],[28,-91,112],[44,-80,105],[48,-79,104],[32,-95,110],[0,-98,119]);
    patch(shadow,[46,-74,102],[56,-80,81],[48,-90,85],[44,-82,104]);
  } else if(L==='fade'){ // Mirror: almond heavy-lidded eyes, straight groomed brows, long nose, smirk.
    eye(-2,.8,0x4a3a2a);
    patch(warm(.52),[10,-4,118],[34,2,115],[68,-2,95],[60,-9,98],[34,-7,115],[12,-9,118]);
    patch(ink,[18,-17,117],[36,-18,114],[58,-12,101],[54,-15,103],[36,-21,114],[18,-20,117]);
    patch(ink,[4,6,120],[46,12,113],[66,16,100],[80,12,84],[52,10,109],[16,2,120]);
    patch(0x2a1c18,[6,7,121],[46,13,114],[66,15,102],[48,11,112],[14,4,121]);
    patch(light,[0,8,117],[8,0,117],[12,-50,115],[0,-54,140]);
    patch(shadow,[0,-54,140],[12,-50,115],[14,-58,113],[0,-61,121]);
    patch(nostril,[6,-57,120],[14,-55,116],[15,-59,115],[8,-61,119]);
    const lift=s>0?6:0;
    patch(lip,[0,-72,120],[20,-71,117],[44,-74+lift,104],[20,-77,118],[0,-77,120]);
    patch(ink,[0,-76,121],[20,-76,118],[45,-74+lift,105],[42,-78+lift,106],[20,-79,118],[0,-79,121]);
    patch(warm(.8),[0,-80,120],[18,-80,118],[12,-87,117],[0,-88,119]);
    // Angular jaw: three convex shadow facets from ear to chin.
    patch(warm(.48),[84,-30,62],[78,-56,66],[70,-62,72],[78,-34,66]);
    patch(warm(.48),[78,-56,66],[52,-90,88],[44,-90,94],[70,-62,72]);
    patch(warm(.48),[52,-90,88],[16,-114,106],[12,-108,110],[44,-90,94]);
    if(s>0)h.patch(0x1a1210,[-5,-92,119],[5,-92,119],[4,-104,114],[0,-108,110],[-4,-104,114]);
  } else if(L==='spikes'){ // Fuse: relaxed low lids, thick level brows, short nose, talking mouth, stubble.
    eye(-2,.9,0x2a1a10);
    patch(warm(.5),[8,-2,118],[34,4,115],[68,2,95],[61,-10,98],[33,-10,114],[10,-10,118]);
    patch(ink,[2,2,121],[42,8,115],[66,6,101],[82,0,85],[52,-2,109],[14,-4,121]);
    patch(0x1a1210,[4,4,122],[44,10,116],[66,6,103],[46,2,115],[14,-1,122]);
    patch(tone(skin,1.1),[0,8,117],[12,0,117],[24,-40,114],[0,-38,138]);
    patch(shadow,[0,-38,138],[24,-40,114],[24,-50,112],[0,-54,120]);
    patch(nostril,[10,-48,117],[22,-46,114],[23,-52,113],[11,-54,118]);
    patch(lip,[0,-70,120],[16,-70,118],[26,-76,113],[16,-73,119],[0,-73,121]);
    patch(0x3a1814,[0,-73,121],[16,-73,119],[24,-77,114],[14,-83,118],[0,-84,120]);
    patch(0x9a3a36,[0,-78,122],[10,-78,120],[8,-82,120],[0,-83,121]);
    patch(lip,[0,-84,120],[14,-83,118],[24,-78,114],[18,-87,116],[0,-89,119]);
    // Anchor each fleck in the cheek or jaw plane, including the steep side of the chin.
    for(const [x,y,z] of [[14,-64,113],[30,-64,107],[44,-74,97],[54,-86,79],[34,-98,98],[14,-104,108],[62,-60,83],[48,-50,96]])
      h.rock(x*s,y,z,5,3.5,3.5,warm(.5));
    patch(light,[40,-28,108],[66,-26,94],[72,-44,88],[50,-50,104]);
  } else { // Rewind: squint, stern low brows, wide nose, full trimmed beard.
    eye(-2,.62,0x2a1810);
    patch(warm(.48),[8,-2,118],[34,4,115],[68,2,95],[61,-8,98],[33,-8,114],[10,-8,118]);
    patch(ink,[68,-2,93],[84,4,79],[85,1,79],[69,-5,92]);
    patch(ink,[67,-10,93],[83,-12,79],[84,-15,79],[68,-13,92]);
    patch(ink,[2,-2,121],[36,8,116],[62,10,102],[80,4,86],[50,2,110],[12,-8,121]);
    patch(0x1a1210,[4,-1,122],[38,9,117],[62,9,104],[40,4,116],[12,-6,122]);
    patch(tone(skin,1.12),[0,8,117],[14,0,117],[28,-46,114],[0,-42,143]);
    patch(shadow,[0,-42,143],[28,-46,114],[30,-58,111],[0,-62,120]);
    patch(nostril,[12,-54,117],[28,-52,114],[30,-58,112],[14,-60,118]);
    patch(lip,[0,-76,121],[22,-76,118],[38,-80,108],[22,-81,118],[0,-81,121]);
    const beard=0x1e1515, grey=0x6f6a66;
    const col=i=>i===2?grey:tone(beard,.9+.25*((i*7)%4)/4);
    h.cord([[0,-66,121,7],[16,-65,119,7],[32,-70,112,6],[42,-84,104,5]].map(([x,y,z,r])=>[x*s,y,z,r]),col,6);
    for(const p of [[[72,-24,72,12],[64,-44,78,13],[52,-62,86,13],[38,-82,96,12],[18,-100,106,11],[0,-114,108,12]],
      [[62,-30,76,11],[52,-54,84,12],[34,-78,96,12],[12,-98,108,11],[0,-110,110,10]],
      [[80,-12,64,10],[74,-36,68,11],[60,-60,80,11],[44,-84,90,10],[22,-104,102,9]]])
      h.cord(p.map(([x,y,z,r])=>[x*s,y,z,r]),col,6);
    if(s>0){
      h.rock(0,-118,106,30,20,16,beard);
      h.rock(-14,-122,108,6,6,5,grey);
      h.rock(16,-124,106,5,5,5,grey);
    }
  }
}

// Signature celebrations on a rival's own made shot. Targets are body-local metres.
function celebrate(look,side,beat,wrist,rot,pole){
  const e=smooth(.25,.6,beat)*(1-smooth(1.7,2.05,beat));
  if(e<1e-4)return null;
  let target,palm,open=0,grip=0,bend=null;
  const L=look.hair;
  if(L==='locs'){ // Dash: taps an invisible wrist timer.
    if(side<0){target=v(.02,1.33,.34);palm=orient(v(0,1,.1),v(1,.05,.1));open=.3;bend=v(-.8,-.4,-.2)}
    else{target=v(.15,1.47+.03*Math.max(0,sin(beat*18)),.36);palm=orient(v(.4,.3,.85),v(-.65,-.75,0));grip=.6;bend=v(.8,-.3,-.2)}
  }else if(L==='fade'){ // Mirror: frames the face with both hands at eye level.
    target=v(side*.17,1.68+.01*sin(beat*3),.31);palm=orient(v(-side*.25,0,-1),v(side*.1,1,0));open=1;bend=v(side,-.5,-.3);
  }else if(L==='spikes'){ // Fuse: cups a headphone to hear the crowd, other arm up.
    if(side>0){target=v(.21,1.62,.02);palm=orient(v(1,0,-.1),v(-.1,.9,.35));open=.5;bend=v(1,.2,-.4)}
    else{target=v(-.48+.04*sin(beat*6),1.88,.42);palm=orient(v(0,.2,-.8),v(.1,1,.2));open=1}
  }else{ // Rewind: drags a hand back in a reverse gesture, other hand on the hip.
    if(side>0){target=v(.3,1.5,.6).lerp(v(.45,1.42,-.06),smooth(.4,1.6,beat));palm=orient(v(0,.15,1),v(.1,1,-.1));grip=.3;bend=v(.6,-1,-.2)}
    else{target=v(-.29,1.0,.02);palm=orient(v(-1,0,0),v(0,-1,.2));grip=.5;bend=v(-1,0,.4)}
  }
  wrist.lerp(target,e);
  rot.slerp(palm,e);
  if(bend)pole.lerp(bend.normalize(),e);
  return {open,grip,e};
}

class Part {
  pos=[]; colors=[]; uv=[];
  constructor(seed=23){this.seed=seed}
  rand() {
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  tri(a,b,c,color,grain=.06,project=false) {
    const C=paint(color), k=1+(this.rand()-.5)*grain;
    for(const p of [a,b,c]){
      this.pos.push(.001*p.x,.001*p.y,.001*p.z);
      this.colors.push(C.r*k,C.g*k,C.b*k);
      if(project) {
        const sign=p.z<0?-1:1;
        this.uv.push(.5+sign*p.x/596,.50-(p.y-318)/820);
      }else this.uv.push(.02,.02);
    }
  }
  patch(color,...points) {
    const p=points.map(mm);
    for(let i=1;i<p.length-1;i++)this.tri(p[0],p[i],p[i+1],color);
  }
  // Connect neighbouring contour lines. Reversing the diagonal lets a
  // light-catching ridge end sharply in the middle of a cloth panel.
  seam(r,s,color,wrinkle=0,project=false) {
    for(let j=0;j<r.length;j++){
      const l=(j+1)%r.length;
      const c=typeof color==='function'?color(j):color;
      const a=r[j],b=r[l],d=s[j],e=s[l];
      if(wrinkle && this.rand()<.5) {
        this.tri(a,b,d,c,wrinkle,project);
        this.tri(d,b,e,c,wrinkle,project);
      }else{
        this.tri(a,b,e,c,wrinkle||.06,project);
        this.tri(a,e,d,c,wrinkle||.06,project);
      }
    }
  }
  // Each row gives height, lateral and sagittal radii, then forward and
  // lateral offsets. The seam callback can vary a painted shadow by facet.
  hull(rows,color,n=10,edit,wrinkle=0,project=false) {
    let prev;
    rows.forEach(([y,x,z=x,dz=0,dx=0],i)=>{
      const r=Array.from({length:n},(_,j)=>{
        const a=j*tau/n;
        const p=v(dx+x*sin(a),y,dz+z*cos(a));
        if(edit)edit(p,i,j,a);
        return p;
      });
      const c=j=>typeof color==='function'?color(i,j):color;
      if(i) this.seam(prev,r,c,wrinkle,project);
      if(!i||i===rows.length-1) {
        const center=r.reduce((a,b)=>a.add(b),v()).multiplyScalar(1/n);
        for(let j=0;j<n;j++) this.tri(r[j],r[(j+(i?n-1:1))%n],center,tone(c(j),i?1:.49));
      }
      prev=r;
    });
  }
  // A bent, tapered extrusion. The profile keeps its roll along the path.
  cord(path,color,n=6) {
    let prev,perp;
    for(let i=0;i<path.length;i++){
      const [x,y,z,r]=path[i];
      const c=v(x,y,z),axis=mm(path[Math.min(i+1,path.length-1)]).sub(mm(path[Math.max(i-1,0)])).normalize();
      if(!perp)perp=Math.abs(axis.x)<.9?v(1):v(0,1);
      const a=perp.clone().cross(axis).normalize();
      perp=axis.clone().cross(a).normalize();
      const ring=Array.from({length:n},(_,j)=>c.clone().addScaledVector(perp,r*sin(tau*j/n)).addScaledVector(a,r*cos(tau*j/n)));
      if(prev)this.seam(prev,ring,typeof color==='function'?color(i):color,.19);
      if(!i||i===path.length-1)for(let j=0;j<n;j++)this.tri(c,ring[j],ring[(j+1)%n],typeof color==='function'?color(i):color);
      prev=ring;
    }
  }
  rock(x,y,z,w,h,d,color,tilt=0) {
    const ring=(k,Y,off)=>Array.from({length:5},(_,j)=>{
      const a=j*tau/5+off;
      return v(x+w*sin(a)*k+Y*tilt,y+h*Y,z+d*cos(a)*k);
    });
    const a=ring(.92,-.43,0),b=ring(.92,.43,pi/5);
    this.seam(a,b,color,.28);
    for(let j=0;j<5;j++){
      this.tri(a[j],a[(j+1)%5],v(x-tilt,y-h,z),tone(color,.8));
      this.tri(b[(j+1)%5],b[j],v(x+tilt,y+h,z),tone(color,1.1));
    }
  }
  build(parent,name,mat=skinMat) {
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    if(mat.map)geo.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));
    geo.computeVertexNormals();
    const obj=new T.Mesh(geo,mat);
    obj.name=name;
    obj.castShadow=true;
    obj.receiveShadow=true;
    parent.add(obj);
    return obj;
  }
}

function sculptHead(parent,id,skin,look) {
  const g=group(parent,'head');
  const h=new Part(212);
  const shadow=tone(skin,.395), light=tone(skin,1.21), dark=tone(skin,.19);
  // The front of the cheek is planar and the underside of the jaw recedes
  // towards the ears. The crown continues under the braids or headband.
  h.hull([
    [-118,42,42,66],[-102,58,66,43],[-74,79,82,28],
    [-35,92,101,10],[-12,94,98,8],[9,95,104,9],[43,95,108,2],
    [79,83,98,-4],[103,65,78,-8],[120,39,49,-11],[125,14,24,-9]
  ],(i,j)=> {
    const t=Math.min(j,19-j);
    if(i<2)return dark;
    if(i===5&&t<3)return dark;
    if(t>=5&&i<6)return tone(skin,.72);
    return i===3&&t===2?light:skin;
  },20,(p,i,j,a)=>{
    if(i<=7&&cos(a)>.5)p.z+=7*sin(a)**2;
    if(i<3)p.y+=(-cos(a)+1)*[22,19,14][i];
  },.12);
  for(const s of [-1,1]) {
    const patch=(c,...pts)=>h.patch(c,...pts.map(([x,y,z])=>[x*s,y,z]));
    h.rock(s*94,-27,6,19,35,26,skin,3*s);
    if(look){
      patch(shadow,[91,-6,27],[103,-3,25],[112,-16,12],[107,-39,12],[97,-42,24],[104,-22,19]);
      patch(dark,[102,-19,24],[106,-15,21],[107,-23,19],[100,-31,24]);
      faceFeatures(h,s,skin,look);
      continue;
    }
    // The shell and cavity of the ear face outwards, visible in profile.
    patch(light,[100,-6,23],[109,-4,8],[111,-17,-9],[111,-32,-14],[103,-44,1],[104,-17,17]);
    patch(dark,[108,-11,14],[114,-11,4],[114,-22,-6],[113,-38,1],[112,-25,11]);
    patch(shadow,[114,-24,-4],[114,-20,11],[115,-35,9],[113,-36,3]);
    // Strong orbital plane under the brow, with a narrow amber-white lid.
    patch(dark,[7,2,115],[43,17,106],[75,4,84],[72,-9,84],[37,-28,106],[10,-24,111]);
    patch(ink,[9,-9,114],[31,-2,110],[69,1,91],[52,-18,102],[26,-22,111]);
    patch(0xffe8ca,[15,-10,114],[39,-7,109],[60,-6,99],[49,-15,105],[27,-19,112]);
    patch(ink,[25,-8,115],[45,-6,110],[43,-16,111],[32,-20,115]);
    patch(cotton,[33,-10,115],[36,-10,115],[35,-13,115]);
    patch(shadow,[21,-23,111],[52,-20,102],[68,-12,89],[49,-25,103]);
    patch(ink,[5,4,115],[42,id?26:21,110],[50,9,111],[14,-8,116]);
    patch(ink,[42,id?26:21,110],[60,21,101],[79,7,79],[50,9,111]);
    // A solid bridge joins the orbital planes along the profile.
    patch(skin,[0,24,112],[17,17,112],[18,-6,113],[0,2,120]);
    patch(skin,[0,2,120],[18,-6,113],[0,-14,128]);
    patch(s<0?light:skin,[0,-14,128],[18,-6,113],[23,-51,113],[0,-49,145]);
    patch(shadow,[0,-49,145],[23,-51,113],[17,-58,113],[0,-60,119]);
    patch(dark,[6,-56,128],[13,-53,122],[21,-54,118]);
    // Thin moustache and asymmetric smirk on Seven.
    const corner=id?-81:s<0?-62:-68;
    if(id)patch(hair,[0,-64,115],[15,-62,116],[33,-68,109],[46,corner-4,100],[24,-69,114],[0,-68,116]);
    patch(0x6c2e21,[0,-70,118],[18,-70,116],[45,corner,105],[18,-78,116],[0,-78,118]);
    patch(ink,[0,-73,119],[23,-72,117],[51,corner,100],[43,corner-7,105],[19,-78,117],[0,-78,119]);
    patch(light,[0,-79,118],[29,-78,115],[13,-85,115],[0,-86,117]);
    patch(dark,[0,-88,115],[24,-88,113],[10,-92,114],[0,-92,114]);
    // Sideburns and goatee.
    patch(hair,[81,25,58],[99,16,26],[95,-18,32],[84,-19,56]);
    if(id) {
      patch(hair,[84,-6,61],[98,-9,39],[84,-66,46],[73,-76,64],[76,-49,64]);
      patch(hair,[81,-52,53],[75,-70,70],[34,-100,104],[21,-120,104],[54,-105,81],[80,-78,53]);
    }
    patch(hair,[13,-112,113],[23,-91,111],[27,-106,110],[43,-107,98],[29,-123,105]);
    h.rock(s*21,-115,90,23,15,23,hair);
  }
  if(!look){
    // Build the cleft, lower lip and chin into the jaw to prevent
    // a gap under the smile when the face turns to a full profile.
    h.hull([[-116,32,22,91],[-103,41,28,88],[-92,37,26,90],
      [-80,39,29,87],[-65,31,25,91],[-57,26,22,95]],
      (i,j)=>i===1?shadow:i===5?dark:skin,12);
    h.rock(0,-119,93,30,15,24,hair);
    h.rock(0,-98,112,id?16:8,7,4,hair);
  }
  if(look) styleHair(h,look);
  else if(id) {
    h.hull([[-42,87,92,-7],[27,109,122,-6],[91,112,125,-9],[118,76,96,-10]],hair,14,
      (p,i,j,a)=>{if(!i)p.y+=64*cos(a)});
    // Tight white terry band and several irregular tiers of coils.
    h.hull([[15,112,124,0],[20,116,127,0],[53,117,132,-2],[58,111,124,-2]],(i,j)=>i===1?0xdac1a9:0xfff0d8,18,
      (p,i,j,a)=>{p.y+=17*cos(a)-9*sin(a)+(i===2?sin(a*3)*3:0)});
    for(let j=0;j<38;j++) {
      const a=j*2.4, t=(j+.5)/38, r=Math.sqrt(1-t*t);
      const k=1+h.rand()*.39;
      h.rock(100*r*sin(a),80+t*63+14*cos(a),110*r*cos(a)-10,34*k,28*k,37*k,tone(hair,.64+h.rand()*.65),12*sin(a));
    }
  } else {
    for(let j=-4;j<=4;j++){
      const path=[], lat=j*.328, k=cos(lat);
      for(let l=0;l<=32;l++) {
        const u=l/32, a=mix(.425,3.64,u);
        const y=k*126*sin(a)-5+(1-u)*6;
        const x=sin(lat)*(100-42*u**3);
        const z=cos(a)*k*116-6-95*(1-k)*u**2;
        path.push([x,y,z,(l%2?17:13)*(l===0?.52:1)]);
      }
      h.cord(path,i=>tone(hair,i%2?.81:1.2),6);
    }
    const tails=new Part();
    for(let j=-2;j<=2;j++) {
      const path=[];
      for(let i=0;i<=14;i++){
        const t=i/14;
        path.push([j*(24+9*t),-83*t+49*t*t-12*sin(pi*t),-t*(149-13*Math.abs(j)),(i%2?17:12)*(1-t**4)]);
      }
      tails.cord(path,i=>tone(hair,i%2?.9:1.23));
    }
    const braid=tails.build(g,'braids');
    braid.position.set(0,-.043,-.097);
  }
  if(look){
    // Continue the cheek plane under the nose and lips to the chin. The
    // raised features need a solid backing when seen in profile.
    h.hull([[-114,22,16,92],[-103,30,24,89],[-95,35,29,86],[-85,40,42,75],
      [-74,47,39,77],[-60,51,37,79],[-46,53,38,82],[-20,47,36,80],
      [-8,36,31,82],[2,28,18,95],[14,16,10,100]],
      i=>i===1?shadow:skin,16);
  }
  const face=h.build(g,look?look.name:id?'Check':'Seven');
  g.scale.set(1.074,1.078,1.086);
  if(look)face.scale.set(...look.face);
  return g;
}

// Thread mottling and varsity numerals share a tiny, generated fabric atlas.
// The chest UVs follow the folds, with a second reading direction on the back.
function jerseyFabric(id,base,look) {
  let mask=null;
  if(look){
    const cv=document.createElement('canvas');cv.width=400;cv.height=270;
    const cx=cv.getContext('2d');
    cx.font='italic 900 300px Arial';cx.textAlign='center';cx.textBaseline='alphabetic';
    cx.lineJoin='round';cx.lineWidth=24;cx.strokeStyle='#f00';cx.strokeText(look.number,200,252);
    cx.fillStyle='#0f0';cx.fillText(look.number,200,252);
    mask=cx.getImageData(0,0,400,270).data;
  }
  const emblem=id?
    [[-47,0],[47,0],[75,28],[75,99],[54,121],[75,143],[75,216],[47,244],[-47,244],[-75,216],[-75,169],[-25,169],[-25,191],[23,191],[23,145],[-14,145],[-14,96],[23,96],[23,52],[-25,52],[-25,75],[-75,75],[-75,28]]:
    [[-82,0],[82,0],[82,50],[-4,244],[-81,244],[21,54],[-30,54],[-30,73],[-82,73]];
  const n=384, data=new Uint8Array(n*n*4);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=(i+.5-n/2)*596/n, y=(j+.5-n/2)*820/n+162;
    let inside=false;
    if(y>=0&&y<=244&&Math.abs(x)<83) {
      for(let k=0;k<emblem.length;k++) {
        const [x1,y1]=emblem[k], [x2,y2]=emblem[(k+1)%emblem.length];
        if((y1>y)!==(y2>y)&&x<x1+(x2-x1)*(y-y1)/(y2-y1))inside=!inside;
      }
    }
    let rgb=(i<15&&j<15)?0xffffff:inside?cotton:base;
    if(mask){
      rgb=(i<15&&j<15)?0xffffff:base;
      const px=Math.round(x+200), py=Math.round(y+20);
      if(px>=0&&px<400&&py>=0&&py<270){
        const o=(py*400+px)*4;
        if(mask[o+1]>128)rgb=0xfff3e0;else if(mask[o]>128)rgb=look.trim;
      }
    }
    const m=1+sin(i*7.23+j*1.5)*.024+sin(i*j*121.89)*.041+sin(j*pi/2)*.021;
    const o=(j*n+i)*4;
    for(let c=0;c<3;c++)data[o+c]=Math.min(255,((rgb>>(16-8*c))&255)*m);
    data[o+3]=255;
  }
  const map=new T.DataTexture(data,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.anisotropy=4;
  map.needsUpdate=true;
  return new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
}

function jersey(parent,id,skin,kit,look) {
  const t=new Part();
  const levels=[
    [4,364,283,26],[30,357,272,23],[71,309,228,16],[110,335,251,8],
    [133,225,162,-8],[164,235,166,-6],[245,229,170,0],[365,243,168,5],
    [482,266,170,6],[572,268,131,-1],[618,246,105,0],[640,159,94,0]
  ];
  const rings=[];
  const n=20;
  // The folded hem sits over the shorts. The upper panels meet at the neck.
  for(const [i,[y,w,d,z]] of levels.entries()) {
    const ring=[];
    for(let j=0;j<n;j++){
      const a=tau*j/n, u=sin(a), k=cos(a), l=Math.abs(u);
      const bias=[-29,-28,-31,-39,18,11,8,4,0,0,0,0][i];
      const fold=(i<5?17:5)*sin(a*5+.65*i);
      const p=v((w+fold)*u,y-bias*u,(d+fold)*k+z);
      if(i<5) {
        // Cut higher at the hips to clear the wide stance. The front point
        // is dropped, with two long chevrons folded back over the waistband.
        p.y+=[128,126,93,88,54][i]*k;
        p.y+=[78,77,48,34,18][i]*l;
        p.z+=[45,43,32,22,10][i]*k;
        if(i===3)p.y+=sin(a*3)*12;
        // Tuck the back of the hem against the shorts on the low crossover.
        // The loose front stays free of the lead knee.
        if(k<0) {
          const back=-k*[1,.98,.76,.63,.11][i];
          p.z+=back*71;
          p.y-=back*34;
          p.x*=1-back*.09;
        }
      }
      if(i>7&&k>0) p.z-=52*k**6*(i===8?.48:1);
      if(i>=9)p.y-=(i-8)*17*l**3;
      if(i>=9)p.z+=k>0?11:0;
      ring.push(p);
    }
    rings.push(ring);
    if(i) {
      for(let j=0;j<n;j++){
        const k=(j+1)%n;
        const edge=Math.min(Math.abs(j-4.5),Math.abs(j-14.5));
        const a=rings[i-1][j], b=rings[i-1][k], c=ring[j], d=ring[k];
        const hem=i===1&&!id;
        const panel=Math.min(j,n-1-j);
        const shade=edge<1.8?.52:1;
        const base=hem?cotton:0xffffff;
        if(i<=5) {
          // A nearly black return underneath each bright ridge.
          const fold=[1,1,1.11,.135,1.28,.39][i];
          const deep=i===2||i===4;
          const dir=(j<n/2) !== (i===4);
          const bright=tone(base,shade*fold);
          const lower=deep?tone(base,shade*fold*(panel%2?.38:.7)):bright;
          t.tri(a,b,dir?d:c,lower,.16,!hem);
          t.tri(dir?a:b,d,c,bright,.09,!hem);
        } else {
          const underarm=panel===2||panel===7;
          const notch=i===7||i===8;
          const bright=tone(base,underarm ? .58 : shade);
          const shadow=tone(base,underarm&&notch?.078:shade);
          const flip=panel===2?j<n/2:j>=n/2;
          t.tri(a,b,flip?d:c,shadow,.09,true);
          t.tri(flip?a:b,d,c,bright,.08,true);
        }
      }
    }
  }
  const last=rings.at(-1);
  const neckline=last.map((p,i)=>{
    const a=i*tau/n, f=Math.max(cos(a),0);
    return v(138*sin(a),646-132*f**7-20*f,103*cos(a)+f*85);
  });
  const inner=neckline.map((p,i)=>v(p.x*.81,p.y+13+Math.max(0,cos(i*tau/n))*21,p.z*.9));
  t.seam(last,neckline,kit,.09);
  t.seam(neckline,inner,cotton,.11);
  const throat=inner.map(p=>v(p.x*.68,p.y+85,p.z*.56));
  t.seam(inner,throat,tone(skin,.54),.16);
  for(let i=0;i<n;i++)t.tri(throat[i],throat[(i+1)%n],v(0,642,21),tone(skin,.29));
  // Woven trim passes around the sleeve hole from chest, over shoulder, to back.
  for(const s of [-1,1]) {
    const path=[];
    for(let q=0;q<2;q++) {
      const direction=q?-1:1;
      for(const index of [6,7,8,9,10,11]) {
        const a=[0,0,0,0,0,0,4.7,2.84,2.04,2.04,2.14,3.37][index];
        const j0=Math.floor(a), u=a-j0;
        const at=j=>rings[index][(n+(q?n/2:0)+direction*s*j)%n];
        const p=at(j0).clone().lerp(at(j0+1),u);
        p.x+=s*4;
        p.z+=direction*11;
        path[q?'unshift':'push']([p.x,p.y,p.z,index===6?8:13]);
      }
    }
    path.push([s*155,642,0,12],path[0]);
    t.cord(path,look?look.trim:cotton,5);
  }
  // Dark lining at the loose hem.
  t.seam(rings[0].map(p=>v(.72*p.x,p.y+42,.71*p.z)),rings[0],tone(kit,.23));
  const shirt=t.build(parent,'jersey',jerseyFabric(id,kit,look));
  // Draw in the lower panels as the hips extend, while keeping each folded
  // edge continuous. The numeral's texture coordinates stay on the cloth.
  const relaxed=t.pos.slice();
  for(let i=0;i<relaxed.length;i+=3){
    const k=1-smooth(.106,.252,relaxed[i+1]);
    relaxed[i]*=1-.245*k;
    relaxed[i+1]-=(.064+.31*relaxed[i+2])*k;
    relaxed[i+2]*=1-.24*k;
  }
  morphs(shirt,t.pos,[relaxed]);
  return shirt;
}

// Hand sculpt for a given finger pose. Every pose emits identical topology,
// so open, grip and release shapes become precomputed relative morphs.
function handShape(h,s,skin,p){
  const curl=p.curl||0, spread=p.spread||0, grip=p.grip||0, flick=p.flick||0;
  const palmStart=h.pos.length;
  h.cord([[0,0,-32,45],[0,0,17,53],[0,0,75,61],[0,-2,111,53]],skin,10);
  for(let i=palmStart+1;i<h.pos.length;i+=3)h.pos[i]*=.69;
  const len=[104,116,108,84], cascade=[.85,1,1.08,1.2], vary=[.02,-.01,.015,.03];
  const crease=tone(skin,.8), knuckle=tone(skin,.9), nail=tone(skin,1.12);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*s, c=curl*cascade[j];
    let mcp=c, pip=1.25*c, dip=.8*c;
    if(flick){mcp=-.25;pip=.18*c+.12;dip=.35;}
    if(grip){mcp=.42;pip=.37;dip=.31;}
    const L=len[j], seg=[L*.45,L*.3,L*.25];
    const base=[x*23,0,84];
    const chain=[[x*29,0,115-2*j]];
    let a=0, dir=[0,0,1];
    for(const [k,bend] of [[0,mcp],[1,pip],[2,dip]]){
      a+=bend;
      dir=[0,-sin(a),cos(a)];
      const q=chain[chain.length-1];
      const e=[q[0],q[1]+dir[1]*seg[k],q[2]+dir[2]*seg[k]];
      if(k<2)chain.push([q[0],(q[1]+e[1])/2,(q[2]+e[2])/2]);
      chain.push(e);
    }
    const end=chain[chain.length-1];
    chain.push([end[0],end[1]+dir[1]*4,end[2]+dir[2]*4],[end[0],end[1]+dir[1]*8,end[2]+dir[2]*8]);
    const ang=x*spread*.223+vary[j]*s, sa=sin(ang), ca=cos(ang);
    const turn=q=>[base[0]+(q[0]-base[0])*ca+(q[2]-base[2])*sa,q[1],base[2]-(q[0]-base[0])*sa+(q[2]-base[2])*ca];
    const pad=grip?1.12:1, padY=grip?8:0;
    const radii=[18,16.5,14,14.5,12.5,12,10.7*pad,9*pad,5*pad];
    const path=[base,...chain].map((q,i)=>{const r=turn(q);return [r[0],r[1]+(i>=6?padY*(i-5)/3:0),r[2],radii[i]];});
    h.cord(path,i=>i>=7?nail:i===3||i===5?crease:i===1?knuckle:skin,8);
    // Shape the four knuckles across the back of the hand, with a staggered
    // arc at the little finger. Each pose uses the same vertex order.
    h.rock(x*28,16+grip*2,103-j*2,13,9,15,tone(skin,1.05));
  }
  // Extensor tendons on the back of the hand, rising slightly in a grip.
  for(let j=0;j<4;j++){
    const x=(j-1.5)*s;
    h.cord([[x*8,13+3*grip,0,4],[x*18,15+3*grip,55,4.5],[x*27,12+3*grip,106,4]],tone(skin,1.06));
  }
  h.cord([[-s*14,-9,8,23],[-s*37,-13,40,25],[-s*43,-15,66,16]],tone(skin,.93),8);
  const t=curl*.6+.3*grip, o=1+.21*spread;
  h.cord([[-s*26,-1,29,23],[-s*55*o,-8+t*8,55,21],[-s*79*o,-35+t*12,85+t*4,18],[-s*90*o,-57+t*11,109,14],
    [-s*92*o,-59+t*12,113,9],[-s*93*o,-60+t*13,116,5]],i=>i>=4?nail:i===2?crease:skin);
}
function handParts(parent,skin,s){
  const poses=[{curl:.38,spread:.29},{curl:.115,spread:1},{curl:.35,spread:1,grip:1},{curl:.1,spread:.4,flick:1}];
  const parts=poses.map(p=>{const h=new Part();handShape(h,s,skin,p);return h;});
  const hand=parts[0].build(parent,'hand'+s);
  morphs(hand,parts[0].pos,parts.slice(1).map(p=>p.pos));
  hand.userData.m=[0,0,0];
  return hand;
}

function morphs(mesh,base,targets){
  const g=mesh.geometry;
  const normals=g.getAttribute('normal').array;
  g.morphAttributes.position=[];g.morphAttributes.normal=[];
  for(const positions of targets){
    if(positions.length!==base.length)throw new Error('morph topology mismatch');
    const tmp=new T.BufferGeometry();
    tmp.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    tmp.computeVertexNormals();
    const nrm=tmp.getAttribute('normal').array;
    g.morphAttributes.position.push(new T.Float32BufferAttribute(positions.map((x,i)=>x-base[i]),3));
    g.morphAttributes.normal.push(new T.Float32BufferAttribute(Array.from(nrm,(x,i)=>x-normals[i]),3));
    tmp.dispose();
  }
  g.morphTargetsRelative=true;
  mesh.updateMorphTargets();
}
// Ease toward the open, grip and flick weights. Total stays within one.
const flickAxis=v(1,0,0), flickTurn=new T.Quaternion();
function poseHand(hand,time,open,grip,flick){
  const u=hand.userData, m=u.m, dt=time-(u.t??time);
  if(u.t===time)return; // Held 40 Hz pose on a faster display.
  u.t=time;
  const k=dt<=0||dt>.2?1:clamp(dt*22);
  m[0]+=(clamp(open)-m[0])*k;m[1]+=(clamp(grip)-m[1])*k;m[2]+=(clamp(flick)-m[2])*k;
  const sum=m[0]+m[1]+m[2], scale=sum>1?1/sum:1;
  const w=hand.morphTargetInfluences;
  for(let i=0;i<3;i++)w[i]=clamp(m[i]*scale);
}

// Sew the sleeve and shorts as angular panels, with a painted return
// beneath the cuff and long valleys running towards its inner corners.
// Each row records height, radii, and the height of a knife-fold at this row.
function drape(part,rows,base,lining,trim,side,shorts) {
  const n=12, phase=shorts ? .29 : -.19;
  let prev;
  rows.forEach(([y,w,d,ridge],i)=>{
    const ring=Array.from({length:n},(_,j)=>{
      const a=side*(j*tau/n+phase), u=sin(a), k=cos(a);
      const corrugation=cos(3*a+side*.53*i);
      const r=ridge*(j%2?1:-.7);
      const cut=i<3?(shorts?-22:18)*side*u:0;
      const ripple=i<3?20:shorts?31:10;
      // Shorts: let the hem hang longer over the kneecap and hamstring so a deep
      // bend toward camera reads as cloth, not a knee through the panel.
      const drop=shorts&&i<3?15*k*k:0;
      return v((w+r)*u,y+cut+ripple*corrugation-drop,(d+r)*k);
    });
    if(prev)for(let j=0;j<n;j++) {
      const k=(j+1)%n, a=prev[j], b=prev[k], c=ring[j], d=ring[k];
      if(i===1 || (i===2 && trim)) {
        const dye=i===1?lining:trim;
        part.tri(a,b,c,dye);part.tri(c,b,d,dye);
        continue;
      }
      const inner=j>=7&&j<11;
      const peak=(j+i*2)%4===0;
      const fade=inner?.72:1;
      const broad=[1.04,1.17,.92,1.09,.82,1.15][j%6];
      const deep=i===rows.length-1?.74:peak?.55:j%2?.81:.94;
      const bright=tone(base,broad*fade);
      const shade=tone(base,deep*fade);
      const flip=(j%2===0)!==(i===4);
      part.tri(a,b,flip?d:c,flip?bright:shade,.14);
      part.tri(flip?a:b,d,c,flip?shade:bright,.13);
    }
    if(!i || i===rows.length-1) {
      for(let j=0;j<n;j++)part.tri(ring[j],ring[(j+1)%n],v(0,y,0),i?base:lining);
    }
    prev=ring;
  });
}

function armParts(parent,id,skin,kit,s,look) {
  const a=new Part(45+s), f=new Part();
  // Deltoid, triceps, biceps, elbow, then the extensor ridge on the forearm.
  if(id)a.hull([[-397,24,29],[-372,60,61],[-327,67,69],[-259,77,82,-1],[-192,82,89,7],
    [-142,79,86],[-82,94,102],[-20,102,106],[34,90,97],[71,55,69],[89,19,33]],
    (i,j)=>tone(skin,([1.15,1,.67,.55,.5,.54,.61,.71,.86,1][(10+j*s)%10])*(i===6?.82:1)),10,
    (p,i,j)=>{if(i===4)p.y+=j===5?27:j===0?-26:0},.17);
  if(!id) {
    a.hull([[-398,29,33],[-366,60,61],[-327,67,69],[-259,77,82],[-191,82,86,3]],
      i=>tone(skin,[1,1,.87,.58,.34][i]));
    drape(a,[[-242,88,90,2],[-289,145,152,9],[-263,142,148,9],
      [-146,126,130,11],[3,108,116,6],[62,75,83,1]],kit,tone(kit,.34),cotton,s,false);
  }
  f.hull([[-381,23,23],[-363,41,41],[-289,48,50],[-201,59,61],[-103,73,77],[-58,71,73,1],[0,60,57],[36,29,31]],
    (i,j)=>tone(skin,[1.04,1.13,.86,.65,.48,.43,.54,.68,.9,1][(10+j*s)%10]),10,
    (p,i,j,q)=>{if(i===4)p.y+=cos(q)*31},.18);
  if(look&&look.tape)for(let b=0;b<3;b++)f.hull([[-334+b*30,53+b*3],[-326+b*30,58+b*3],[-312+b*30,59+b*3],[-306+b*30,55+b*3]],
    b%2?look.trim:0xf4ecd8,10,(p,i,j,q)=>{p.y+=sin(q)*5},.1);
  else if(id||s<0)f.hull([[-326,52],[-317,60],[-291,63],[-278,64],[-245,65],[-239,58]],
    look?i=>tone(look.trim,i===1?.7:i===3?1.1:1):i=>i===1?0xc8a995:i===3?0xf2d2b9:0xffecd5,10,(p,i,j,q)=>{p.y+=sin(q)*7+cos(q*2+i)*3},.12);
  // Local +Z is the fingertips, -Y the contact side. The thumb is medial.
  return {
    upper:a.build(parent,'shoulder'+s),
    lower:f.build(parent,'forearm'+s),
    hand:handParts(parent,skin,s)
  };
}

function sneakers(parent,id,s,look) {
  const m=new Part(354);
  const {light,mid,dark,cream}=look?look.shoe:{light:id?0x4c4148:0xfff0dc,mid:id?0x342f38:0xbda39f,
    dark:id?0x201d26:0x766775,cream:id?0x3d3539:0xffe8ce};
  // Broad toe box, stacked sole, side panels and padded heel counter.
  m.hull([[3,98,183,64],[18,101,184,64],[59,98,179,62],[87,91,164,57],[115,89,118,23],
    [154,86,98,-4],[192,85,91,-5],[211,78,85,-8],[214,62,68,-9]],
    (i,j)=>[dark,j%4===0?dark:mid,j===5||j===10?mid:cream,light,j===3||j===12?mid:light,mid,j>5&&j<10?light:mid,dark,dark][i],
    16,(p,i,j,a)=>{
      const k=cos(a);
      p.x*=1+.085*k;
      if(k>.64)p.z+=k>.94?-4:12;
      if(i>1)p.y-=Math.max(0,k)*(i===3?10:6);
    },.11);
  for(const j of [-1,1]) {
    m.patch(dark,[j*98,60,20],[j*88,149,49],[j*66,159,86],[j*87,71,135]);
    m.patch(mid,[j*91,107,-23],[j*100,105,16],[j*92,88,87],[j*97,69,73]);
    m.patch(cream,[j*94,113,-36],[j*94,126,38],[j*86,114,83],[j*99,99,39]);
  }
  m.patch(mid,[-52,73,221],[52,73,221],[53,220,65],[-53,220,65]);
  m.patch(mid,[-43,92,197],[43,92,197],[44,202,77],[-44,202,77]);
  for(let j=0;j<4;j++){
    const z=192-21*j, y=108+18*j;
    m.cord([[-56,y-9,z-14,7],[-36,y,z,8],[36,y,z,8],[56,y-9,z-14,7]],cream,4);
  }
  // Padded strap arches over the laces, with a visible return under the tongue.
  m.hull([[143,96,122,15],[150,98,124,15],[182,95,122,12],[186,90,115,10]],
    i=>i===1?dark:cream,12,(p,i,j,a)=>{p.y+=9*sin(a)*s});
  m.patch(mid,[-43,189,96],[43,189,96],[36,220,64],[-36,220,64]);
  m.patch(dark,[-32,195,93],[-12,195,93],[-6,213,76],[-25,213,76]);
  const shoe=m.build(parent,'shoe'+s);
  shoe.scale.set(1.16,1.07,1.16);
  return shoe;
}

const identity=new T.Quaternion();
function legParts(parent,id,skin,kit,s,look) {
  const t=new Part(71+s), c=new Part();
  t.hull([[-531,72,76],[-487,93,94],[-336,116,113],[-124,104,110],[-15,82,84]],skin,10);
  const shorts=look?.shorts?tone(look.shorts,1):look?tone(kit,1.12):tone(kit,id?1.11:1.39);
  const fabricStart=t.pos.length/3;
  drape(t,[[-470,104,112,3],[-553,202,216,10],[-512,199,208,10],
    [-346,188,190,19],[-125,174,166,14],[4,138,132,5],[67,74,87,3]],
    shorts,tone(shorts,.78),look?.trim,s,true);
  // Calf: a slim knee tucked under the hem (no round cap), then the gastrocnemius swell.
  c.hull([[-469,56,54],[-366,59,61,-7],[-275,67,73,-12],[-184,78,80,-8],[-104,80,84,-4],
    [-41,84,76,1],[17,84,66,6],[46,58,52,3],[64,22,24]],(i,j)=>tone(skin,(i<5?1:i===5?.78:.5)*[1.12,1,.92,.7,.6,.66,.76,.8,.84,.98][(10+j*s)%10]),10,(p,i,j,a)=>{
      if(i===3||i===4)p.y+=cos(a*2)*9;
    },.17);
  c.hull([[-458,61,60],[-362,63,65,-7],[-304,69,71,-9],[-243,78,81,-11],[-236,77,81,-11]],
    i=>i===4?0xf2d0bc:0xffecd8,10);
  const thigh=t.build(parent,'shorts'+s), calf=c.build(parent,'calf'+s);
  // Fold the hem around a flexed knee. Keep the upper leg and skin rigid,
  // rotate the lower rings partway towards the shin about the knee pivot.
  const geometry=thigh.geometry, pos=geometry.attributes.position;
  const rest=pos.array.slice(), bend=new T.Quaternion(), dir=v(), pt=v();
  const cuff=[];
  for(let i=fabricStart;i<pos.count;i++)if(pos.getY(i)<-.415)cuff.push(i);
  pos.setUsage(T.DynamicDrawUsage);
  function fold(){
    dir.copy(down).applyQuaternion(calf.quaternion).applyQuaternion(bend.copy(thigh.quaternion).invert());
    bend.setFromUnitVectors(down,dir).slerp(identity,.57);
    for(const i of cuff){
      pt.fromArray(rest,i*3);
      pt.y+=.485;
      pt.applyQuaternion(bend);
      pos.setXYZ(i,pt.x,pt.y-.485,pt.z);
    }
    pos.needsUpdate=true;
    geometry.computeVertexNormals();
  }
  return {thigh,calf,shoe:sneakers(parent,id,s,look),fold};
}

// Two-link IK. Project the bend hint onto the plane perpendicular to the
// shoulder–wrist (or hip–ankle) axis to keep elbows and knees on their side.
function solve(start,end,bend,a,b){
  const axis=end.clone().sub(start);
  const d=clamp(axis.length(),Math.abs(a-b)+.001,a+b-.001);
  axis.normalize();
  const m=.5*(d+(a*a-b*b)/d);
  const pole=bend.addScaledVector(axis,-bend.dot(axis)).normalize();
  end.copy(start).addScaledVector(axis,d);
  return start.clone().addScaledVector(axis,m).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-m*m)));
}
function link(obj,a,b){
  obj.position.copy(a);
  obj.quaternion.setFromUnitVectors(down,b.clone().sub(a).normalize());
}
function orient(normal,along){
  const y=normal.normalize(),x=y.clone().cross(along);
  // Fingers nearly parallel to the palm normal: pick a stable lateral axis
  // instead of letting a zero-length cross product spin the hand.
  if(x.lengthSq()<1e-6)x.set(1,0,0).cross(y);
  if(x.lengthSq()<1e-6)x.set(0,0,1).cross(y);
  x.normalize();
  const z=x.clone().cross(y);
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
}
const rotate=(p,a)=>p.applyAxisAngle(unitY,a);
const wrap=a=>Math.atan2(sin(a),cos(a));
const forward=v(0,0,1);

// Each planted foot has a world-space contact. During flight the shoe
// approaches the next contact, with a separate heel lift and toe roll.
function stepFoot(f,s,body,rel,reset){
  const {side}=f;
  const {yaw}=s;
  const {speed,dir,sprint,stride,phase,dt,takeoff,clock}=body;
  const goal=rotate(rel.clone(),yaw).add(body.p);
  const angle=yaw+side*mix(.49,.09,sprint)*(1-takeoff)+dir.x*.11;
  const u=(phase+(side===1?.5:0))%1;
  // A lateral shuffle stays low and keeps a foot in contact for longer
  // than an open-court sprint. Drive the rear heel up only on a forward run.
  const shuffle=Math.max(Math.abs(dir.x),s.guard ? .63 : 0);
  const contact=.49-.135*sprint*(1-shuffle);
  const walking=speed>.24&&takeoff<.32;
  let lift=0,roll=0;
  if(reset){
    f.p=goal.clone();
    f.yaw=angle;
    f.swing=null;
    f.wasMoving=false;
    f.settle=null;
  }
  const strideAhead=contact*stride*.5;
  const reach=goal.clone().addScaledVector(body.direction,strideAhead);
  if(walking){
    if(reset){
      f.p.copy(goal).addScaledVector(body.direction,(contact*.5-Math.min(u,contact))*stride);
    }
    if(u>=contact) {
      const t=(u-contact)/(1-contact);
      if(!f.swing||!f.wasMoving) {
        f.swing={from:f.p.clone(), yaw:f.yaw};
      }
      const travel=smooth(0,1,t);
      // Predict touchdown over the last half of a step. As the body
      // advances, this offset decays by the same distance.
      reach.addScaledVector(body.direction,(1-u)*stride*travel);
      f.p.copy(f.swing.from).lerp(reach,travel);
      f.yaw=f.swing.yaw+wrap(angle-f.swing.yaw)*travel;
      const swing=Math.sin(pi*t);
      lift=swing*(.11+.21*sprint)*(1.28-.56*t)*(1-.58*shuffle);
      roll=swing*(.32+(.86-1.43*t)*sprint*dir.z)*(1-.69*shuffle);
    }else{
      f.swing=null;
    }
    f.settle=null;
  }else{
    const gap=goal.distanceTo(f.p);
    if(!f.settle&&(f.wasMoving||gap>.136||Math.abs(wrap(f.yaw-angle))>.37||takeoff>.02)){
      f.settle={from:f.p.clone(),yaw:f.yaw,t:clock};
    }
    if(f.settle){
      const t=clamp((clock-f.settle.t)/.145);
      f.p.copy(f.settle.from).lerp(goal,smooth(0,1,t));
      f.yaw=f.settle.yaw+wrap(angle-f.settle.yaw)*smooth(0,1,t);
      lift=.082*Math.sin(pi*t)*Math.min(1,gap*5);
      if(t>=1)f.settle=null;
    }
    if(s.jump>.02) {
      f.p.lerp(goal,clamp(dt*22));
      f.yaw+=wrap(angle-f.yaw)*clamp(dt*22);
    }
  }
  f.wasMoving=walking;
  const local=rotate(f.p.clone().sub(body.p),-yaw);
  const uncorrected=local.clone();
  // The inside leg can never cross through the outside shoe during a cut.
  local.x=side*Math.max(.075,side*local.x);
  const hip=body.hips[side];
  const gap=hypot(local.x-hip.x,local.z-hip.z);
  const maxReach=mix(.829,.734,sprint);
  if(gap>maxReach) {
    const weight=1-maxReach/gap;
    local.x=mix(local.x,hip.x,weight);
    local.z=mix(local.z,hip.z,weight);
  }
  // A rapid pivot can exhaust the support leg before the regular swing.
  // Roll onto the toe, make a short recovery step, then settle back down.
  const correction=local.distanceTo(uncorrected);
  if(reset) f.recovery=0;
  if(dt>0)f.recovery=Math.max(f.recovery*Math.exp(-dt*22),smooth(.001,.088,correction));
  lift+=.038*f.recovery;
  roll+=.12*f.recovery;
  // Keep the next contact anchored at the corrected shoe, particularly
  // when the player brakes to gather on the same frame as a pivot.
  f.p.copy(rotate(local.clone(),yaw)).add(body.p);
  const air=smooth(.01,.28,s.jump||0);
  lift+=air*(.093+(s.dunk&&side===1?.225:0));
  roll=mix(roll,.46+(s.dunk?.21:0),air);
  const shoe=f.shoe;
  shoe.rotation.set(roll,f.yaw-yaw,0,'YXZ');
  const toeLift=Math.max(0,sin(roll)*.28,-sin(roll)*.138);
  shoe.position.copy(local);
  shoe.position.y=lift+toeLift;
  return v(0,.125,0).applyQuaternion(shoe.quaternion).add(shoe.position);
}

// First-person arms are placed relative to the actual broadcast lens. Keep
// the back of each hand visible near the edge of frame even in portrait,
// then extend the nearest one in the direction of the projected ball.
function defendView({side,lower,hand},s,ball) {
  const {camera}=s;
  const view=camera.projectionMatrix.elements;
  const toLocal=p=>rotate(p.applyQuaternion(camera.quaternion).add(camera.position)
    .sub(v(s.x,s.jump,s.z)),-s.yaw);
  // Guard the projection: a ball beside or behind the lens projects through
  // infinity and flips sign. Fade the reach target toward straight ahead first.
  const lens=v(s.ball.x,s.ball.y,s.ball.z).applyMatrix4(camera.matrixWorldInverse);
  const facing=smooth(.3,1.05,-lens.z);
  const ndc=facing>0?lens.clone().applyMatrix4(camera.projectionMatrix):v();
  const aimX=mix(0,clamp(ndc.x,-.81,.81),facing), aimY=mix(-.12,clamp(ndc.y,-.58,.34),facing);
  // Contest, reach and the projected ball eased per hand: quick lift, calmer
  // recovery, and no single-tick swap of the reaching hand as the ball crosses
  // centre. Offline seeks (dt<0 or a long gap) snap straight to the target.
  const u=hand.userData, now=s.time, dt=now-(u.pt??now);
  u.pt=now;
  const snap=!u.pv||dt<0||dt>.2; // Keep the filter on held poses during lens interpolation.
  const p=u.pv||(u.pv={});
  const ease=(key,goal,up,down)=>{
    if(snap)return p[key]=goal;
    const rate=goal>p[key]?up:down;
    return p[key]+=(goal-p[key])*(1-Math.exp(-rate*dt));
  };
  const contest=ease('contest',clamp(s.contest||0),13,7);
  const steal=ease('steal',clamp(s.steal||0),15,7);
  const reach=ease('reach',(s.steal||0)*smooth(-.34,.38,side*ball.x)*facing,14,6);
  const tx=ease('tx',aimX,16,16), ty=ease('ty',aimY,16,16);
  const bob=.028*sin(now*3.6+side*1.6)*(1-.6*contest);
  const depth=.59+.06*contest+.178*reach;
  const x=-side*(.795+.012*sin(now*2.9+side)+.016*contest);
  const y=-.91+.91*contest+bob;
  const wrist=v(depth*(mix(x,tx,.79*reach)+view[8])/view[0],
    depth*(mix(y,ty,.81*reach)+view[9])/view[5],-depth);
  // Slerp between whole hand poses rather than lerping basis vectors, which
  // can pass near-parallel normals and twist the wrist through a flip.
  const hold=orient(v(side*.31,1,.87),v(side*.33,.52,-1));
  const raise=orient(v(side*.32,-.16,1),v(side*.15,1,-.11));
  const grab=orient(v(side*.21,1,.72),v(side*.51,-.12,-1));
  const rotation=hold.slerp(raise,contest).slerp(grab,reach);
  // The forearm continues from the back of the hand so the wrist never kinks
  // or separates, while still running out beneath the bottom of frame.
  const back=v(0,0,-1).applyQuaternion(rotation);
  const direction=v(-side*.24,-.81+.15*reach,.77).normalize().lerp(back,.3);
  direction.y=Math.min(direction.y,-.45);
  direction.normalize();
  const extent=clamp((wrist.y+depth/view[5]+.102)/Math.max(.3,-direction.y+direction.z/view[5]),.343,.6);
  const elbow=wrist.clone().addScaledVector(direction,extent);
  lower.scale.y=extent/.343;
  rotation.premultiply(camera.quaternion).premultiply(new T.Quaternion().setFromAxisAngle(unitY,-s.yaw));
  // toLocal converts in place; the hand shares the forearm's exact wrist point.
  const local=toLocal(wrist);
  link(lower,toLocal(elbow),local);
  hand.position.copy(local);
  hand.quaternion.copy(rotation);
  // Anticipation: a relaxed half-open idle, a varied wide spread in the contest.
  const ready=.2+.04*sin(now*1.6+side);
  const open=Math.max(ready,contest*(.88+.1*sin(now*1.9+side*1.7)),.45*steal);
  poseHand(hand,now,open,0,0);
}

function armPose(arm,s,body,ball,shoulder) {
  const {upper,lower,hand,side}=arm;
  upper.visible=!s.pov;
  lower.scale.y=1;
  if(s.pov&&s.camera) {
    defendView(arm,s,ball);
    return;
  }
  const {dribbling,sprint,phase,cross,contest,steal,shot,dunk}=body;
  const onBall=side===s.hand;
  const cycle=side*sin(tau*phase+.45);
  const guard=s.guard?1:0;
  const idle=sin(s.time*4.6+side);
  const swing=sprint*(1-guard*.72);
  const sideSpace=mix(.53+.196*guard,.443,swing);
  const wrist=v(side*(sideSpace+.05*guard),.777-.105*guard+idle*.022,.299+.17*guard+idle*.035);
  // With the lead hand applying pressure, the other hand guards the passing lane.
  if(side===1)wrist.z-=guard*.289*(1-swing);
  wrist.y+=swing*(.29+.135*cycle);
  wrist.z+=swing*(.334*cycle-.255);
  const rot=orient(v(side*.052,.67,1),v(side*.54,-1,.24+Math.max(0,cycle)*swing));
  // Defensive arms: elbows flare out and back, forearms hang long and open.
  const pole=v(side*(.28+.36*swing+.62*guard),-.12-.7*swing+.1*guard,-1+.35*guard);
  const reach=steal*clamp(.74+side*ball.x*1.6,.38,1);
  let open=clamp(.66+.3*guard-.52*swing+.42*reach+contest), grip=0, flick=0, snapWrist=0;
  if(reach>0) {
    const target=ball.clone();
    target.y=clamp(target.y+.081,.85,1.39);
    target.x=clamp(target.x-.05*side,-.42,.42);
    target.z=clamp(target.z,.73,1.12);
    wrist.lerp(target,reach);
    rot.slerp(orient(v(side*.69,.91,.34),v(-side*.46,-.37,1)),reach);
  }
  if(contest>0) {
    wrist.lerp(v(side*.354,2.24+.059*side,.416),contest);
    rot.slerp(orient(v(side*.28,.21,-1),v(side*.25,1,.2)),contest);
    pole.lerp(v(side*.59,-1,-.38),contest);
  }
  if(dribbling||shot>0) {
    // Fingers ride the top of the ball, then break contact through the
    // downward stroke. Both hands converge before the crossover changes side.
    const release=1-smooth(.25,.53,ball.y);
    const normal=v(side*.17,1,.29);
    const palm=orient(normal,v(side*.74,-.25,.72));
    const contact=ball.clone().addScaledVector(normal,.164).addScaledVector(forward.clone().applyQuaternion(palm),-.1);
    contact.y=Math.max(.603+.082*sprint,contact.y);
    contact.x+=side*(.024*release);
    palm.slerp(orient(v(side*.51,.67,.71),v(side*.38,-.78,.59)),release*.88);
    const ease=smooth(.61,.995,cross);
    const carry=onBall?1-.5*ease:.5*ease;
    // Fade the dribble contact into the gather instead of popping at a threshold.
    const held=carry*(1-smooth(.02,.16,shot));
    wrist.lerp(contact,held);
    rot.slerp(palm,held);
    pole.lerp(v(side*.36,-.58,-1),held);
    // Pads compress on contact, then the fingers soften through the push.
    open=mix(open,.41*release,held);
    grip=held*(1-release);
    flick=held*release*.45;
  }
  if(shot>0) {
    const gather=smooth(.015,.17,shot);
    const pre=1-smooth(.48,.59,shot);
    const fade=onBall?1-smooth(.74,.98,shot):1-smooth(.6,.9,shot);
    const finish=smooth(.39,.48,shot);
    const aim=smooth(.13,.44,shot);
    // Palm beneath the ball, guiding hand to its side. Follow the simulated
    // ball through release, then keep a bent wrist while the guide drops.
    const normal=onBall?v(side*.22,-.19-aim*.8,-1+aim*.59):v(side*.97,-.15,-.19);
    const fingers=onBall?v(-side*.12,1-aim*.42,.08+aim*.9):v(-side*.14,1,.22);
    if(s.runner&&onBall)normal.lerp(v(side*.1,-1,-.15),aim);
    if(dunk&&onBall)normal.lerp(v(side*.43,.27,-1),finish);
    const aligned=orient(normal,fingers);
    const target=ball.clone().addScaledVector(normal,.162).addScaledVector(forward.clone().applyQuaternion(aligned),-.085);
    const follow=onBall?v(side*.158,2.208,dunk?.441:.486):v(side*.39,1.836,.546);
    const snap=onBall?orient(v(side*.16,.93,.67),v(-side*.16,-.72,.71)):orient(v(side*.9,.13,-.2),v(-side*.11,.99,.14));
    if(s.runner&&onBall){
      follow.set(side*.33,2.01,.68);
      snap.copy(orient(v(0,-1,-.16),v(side*.17,.88,1)));
    }
    const blend=onBall?pre:1-(s.runner?smooth(.20,.32,shot):smooth(.34,.47,shot));
    follow.lerp(target,blend);
    snap.slerp(aligned,blend);
    wrist.lerp(follow,gather*fade);
    rot.slerp(snap,gather*fade);
    pole.lerp(v(side*.34,-1,.53),gather*fade);
    if(onBall){
      open*=1-gather*fade;
      grip=Math.max(grip,gather*(1-smooth(.4,.47,shot)));
      flick=Math.max(flick*(1-gather),smooth(.42,.5,shot)*fade);
      if(!dunk)snapWrist=smooth(.43,.52,shot)*(1-smooth(.7,.85,shot));
    }else open=Math.max(open,.6*gather*fade);
  }
  // During the score cut, the winner brushes the jersey, then points to the crowd.
  if(s.reaction) {
    const win=s.reaction>0;
    const point=smooth(.35,.79,s.beat)*(1-smooth(1.21,1.89,s.beat));
    const resting=v(side*.39,.965,.19);
    const target=win&&side===-1
      ? v(-.006,1.441,.32).lerp(v(-.52,1.78,.51),point):resting;
    wrist.lerp(target,Math.abs(s.reaction));
    const palm=win&&side===-1
      ? orient(v(-.26,.26,1),v(1,.26,.15).lerp(v(-.42,.38,1),point))
      : orient(v(side,.12,.34),v(-side*.1,-1,.15));
    rot.slerp(palm,Math.abs(s.reaction));
    if(win&&side===-1)grip=mix(grip,.5,point);
    // A rival who just scored their own shot holds a signature celebration.
    if(win&&body.look&&!s.guard&&!s.hasBall){
      const c=celebrate(body.look,side,s.beat||0,wrist,rot,pole);
      if(c){open=mix(open,c.open,c.e);grip=mix(grip,c.grip,c.e)}
    }
  }
  // A slight stretch at full extension keeps the pads against a low dribble.
  const reachScale=clamp(shoulder.distanceTo(wrist)/.739,1,1.12);
  // Long forearms: the lower IK link outgrows the mesh's .343 rest length.
  const elbow=solve(shoulder,wrist,pole,.361*reachScale,.378*reachScale);
  upper.scale.y=reachScale;
  lower.scale.y=reachScale*.378/.343;
  link(upper,shoulder,elbow);
  link(lower,elbow,wrist);
  hand.position.copy(wrist);
  hand.quaternion.copy(rot);
  // Soft wrist flexion carries the fingertips down through the release.
  if(snapWrist>0)hand.quaternion.multiply(flickTurn.setFromAxisAngle(flickAxis,.55*snapWrist));
  poseHand(hand,s.time,open,grip,flick);
}

export function athlete(scene,id,look) {
  const root=group(scene,look?look.name:id?'Check':'Seven');
  const skin=look?look.skin:id?0x98502b:0xb45d2e;
  const kit=look?look.kit:id?0xbd4019:0x2b514d;
  const torso=group(root,'torso');
  const head=sculptHead(torso,id,skin,look);
  const tails=head.getObjectByName('braids');
  const shirt=jersey(torso,id,skin,kit,look);
  const neck=new Part();
  neck.hull([[529,75,81,17],[605,86,78,19],[673,87,86,42],[744,82,81,60],[795,66,65,60]],
    (i,j)=>tone(skin,i===1?.32:j===3||j===8?.36:i>2?.41:.72),12);
  neck.build(torso,'neck');
  const shorts=new Part();
  shorts.hull([[-154,48,68],[-112,172,141],[-48,226,168],[40,213,153],[83,177,139]],
    tone(look?.shorts??kit,.28),12,(p,i,j,a)=>{if(i<3)p.y+=34*Math.abs(sin(a))},.19);
  const waist=shorts.build(root,'waist');
  const arms=[],feet=[];
  for(const side of [-1,1]) {
    arms.push({side,...armParts(root,id,skin,kit,side,look)});
    feet.push({side,...legParts(root,id,skin,kit,side,look)});
  }
  // Slight athletic build differences: thicken or slim torso and limbs only.
  if(look?.build){
    const [bx,,bz]=look.build;
    for(const m of [torso.getObjectByName('jersey'),waist,...arms.flatMap(a=>[a.upper,a.lower]),...feet.flatMap(f=>[f.thigh,f.calf])])
      if(m){m.scale.x=bx;m.scale.z=bz}
  }
  const eye=root.userData.eye=v();
  const body={phase:0,p:v(),direction:v(),dir:v(),hips:{}};
  let last=null;
  function pose(s) {
    const {time,x,z,yaw,vx=0,vz=0,travel=0,shot=0,jump=0,dunk=false}=s;
    const guard=s.guard?1:0, contest=s.contest||0, steal=s.steal||0;
    const dribbling=s.hasBall&&!guard;
    const cross=s.cross||0;
    const control=(s.hand||-1)*(1-smooth(.65,.997,cross));
    const speed=hypot(vx,vz);
    const sprint=smooth(.5,4.4,speed)*(1-guard*.38);
    const direction=body.direction.set(vx,0,vz).normalize();
    const dir=rotate(body.dir.copy(direction),-yaw);
    const lateral=Math.abs(dir.x);
    const stride=1.05+(1.55-.69*lateral)*sprint+.11*guard;
    const dt=last?time-last.time:0;
    const reset=!last||dt<0||dt>.2||(dt===0&&Math.abs(yaw-last.yaw)>.25)||hypot(last.x-x,last.z-z)>.98||travel<last.travel-.003||Math.abs(wrap(yaw-last.yaw))>.96;
    if(reset) body.phase=travel/stride%1;
    else body.phase=(body.phase+Math.max(0,travel-last.travel)/stride)%1;
    last={x,z,time,travel,yaw};
    root.position.set(x,jump,z);
    root.rotation.y=yaw;
    torso.visible=waist.visible=!s.pov;
    const ball=rotate(v(s.ball.x-x,s.ball.y-jump,s.ball.z-z),-yaw);
    body.p.set(x,0,z);
    const move=smooth(.12,2.8,speed);
    const beat=sin(tau*body.phase);
    const charge=smooth(0,.13,shot)*(1-smooth(.13,.31,shot));
    const land=smooth(.73,.84,shot)*(1-smooth(.84,1,shot));
    const takeoff=Math.max(smooth(.15,.39,shot)*(1-smooth(.74,.96,shot)),smooth(.002,.22,jump),contest*(1-smooth(.12,.74,speed)));
    Object.assign(body,{speed,sprint,stride,dt,takeoff,clock:time,dribbling,control,cross,contest,steal,shot,dunk});

    const pound=dribbling&&!shot?1-smooth(.21,.98,ball.y):0;
    const pulse=sin(time*4.1+id*2)*.012;
    const wide=mix(.69+.018*guard,.184+.197*lateral,sprint)+.052*dribbling*(1-sprint);
    const width=mix(wide+.032*cross,.163,takeoff);
    // Load the knees when braking hard into a plant (deceleration only).
    const brake=dt>1e-3&&!reset?smooth(0,.6,Math.max(0,(body.prevSpeed??speed)-speed)/dt/12):0;
    body.brake=reset?0:Math.max(brake,(body.brake||0)*Math.exp(-Math.max(0,dt)*9));
    body.prevSpeed=speed;
    // Touchdown impulse after any airborne frame; weight settles over one foot.
    if(reset)body.impact=0;
    else if((body.prevJump||0)>.02&&jump<=.005)body.impact=1;
    else body.impact=(body.impact||0)*Math.exp(-Math.max(0,dt)*7);
    body.prevJump=jump;
    const absorb=Math.max(land,body.impact);
    const planted=shot>0?(s.hand||1):id?1:-1;
    const dip=.067*cross+.048*pound+.117*charge+.08*land+.062*steal+.05*body.brake+.035*absorb;
    const shift=dribbling?control*(.041+.033*pound+.053*sprint)*(1-smooth(0,.23,shot)):0;
    const sway=.022*sin(time*3.05+id)*(1-move)+.044*beat*move;
    const pelvis=v(shift+sway+planted*.028*absorb,.835-.035*dribbling-.056*guard+speed*.014+pulse-dip,-.153+.114*sprint);
    // Shift the hips over each planted leg. A lateral step loads the
    // leading leg and keeps the hips down at full speed.
    pelvis.y+=move*(.048-.056*lateral-.034*cos(tau*2*body.phase-.57));
    pelvis.x+=.035*dir.x*move;
    pelvis.lerp(v(.021*control,1.024,-.03),takeoff);
    if(s.reaction)pelvis.y=mix(pelvis.y,.925+.04*s.reaction,Math.abs(s.reaction));
    for(const f of feet){
      const {side}=f;
      f.thigh.visible=f.calf.visible=f.shoe.visible=!s.pov;
      body.hips[side]=pelvis.clone().add(v(side*.121,0,side*beat*move*.052));
      // Keep the dribble foot behind the bounce. Ease it across on the exchange.
      const stagger=.176*(1-sprint)*(1-takeoff);
      const rel=v(side*width,0,side*stagger*(dribbling?-control:id?-1:1));
      // At rest, support the lean on the dribble side. Let the load transfer
      // disappear into the first running step and into a two-foot gather.
      if(dribbling){
        const load=control*(1-sprint)*(1-takeoff);
        rel.x+=.072*load;
        rel.z+=side*.041*load;
      }
      if(dunk)rel.z+=takeoff*side*.185;
      if(s.runner)rel.z+=takeoff*side*s.hand*.24;
      f.end=stepFoot(f,s,body,rel,reset);
      const hip=body.hips[side];
      if(s.runner&&side===s.hand) {
        const raise=smooth(.08,.46,jump);
        f.end.y+=.25*raise;f.shoe.position.y+=.25*raise;
      }
      const reach=Math.max(.27,.996**2-(f.end.x-hip.x)**2-(f.end.z-hip.z)**2);
      pelvis.y=Math.min(pelvis.y,Math.sqrt(reach)+f.end.y);
    }
    waist.position.copy(pelvis);
    for(const f of feet) {
      const {side,thigh,calf,end}=f;
      const hip=body.hips[side];
      hip.y=pelvis.y-(side===planted?.022:-.008)*absorb;
      const pole=v(side*mix(.63,.18,Math.max(sprint,takeoff))+.14*dir.x,0,1);
      const knee=solve(hip,end.clone(),pole,.516,.485);
      link(thigh,hip,knee);
      thigh.scale.y=.516/.485;
      link(calf,knee,end);
      calf.scale.y=end.distanceTo(knee)/.457;
      f.fold();
    }
    // Straighten the spine as the ball rises through the shooting pocket.
    // This leaves the ball in front of the face during a held gather.
    const gather=smooth(.015,.116,shot)*(1-smooth(.195,.35,shot));
    // Guard lean stays upright enough to open the chest and show the numeral.
    const lean=(.438+.203*guard+.087*pound+.109*cross+.127*steal+.078*charge-.123*sprint+.129*dir.z*move+.06*dribbling-.162*gather)*(1-takeoff)+.079*takeoff+.07*absorb;
    const ready=(1-takeoff)*(1-sprint)*(1-Math.abs(s.reaction||0));
    shirt.morphTargetInfluences[0]=1-ready;
    // The shoulders counterbalance the weight over the dribble foot.
    const tilt=(.178*dir.x*move+sway*.59)*(1-takeoff)+planted*.06*absorb
      +ready*(guard?-.101:-.087*control*dribbling);
    const twist=(control*(dribbling?.275:.03)+beat*.215*move)*(1-takeoff);
    // Active gaze: rim on the shot, rival/ball on defense, rival easing to rim on offense.
    let yawTurn=0,pitchTurn=0;
    if(s.rival){
      const r=s.rival,rim=s.rim||{x:0,y:3.05,z:0},b=s.ball;
      const headY=1.6+jump;
      const rivalV=v(r.x,1.6+(r.jump||0),r.z),rimV=v(rim.x,rim.y,rim.z);
      let t;
      if((shot>0&&shot<.75)||dunk)t=rimV;
      else if(guard)t=rivalV.lerp(v(b.x,b.y,b.z),hypot(b.x-x,b.z-z)<2.5?.6:.15);
      else t=rivalV.lerp(rimV,.7*smooth(4,1.5,hypot(x-rim.x,z-rim.z)));
      const local=rotate(v(t.x-x,t.y-headY,t.z-z),-yaw);
      const want=Math.atan2(local.x,local.z);
      const back=smooth(1.75,2.9,Math.abs(want));
      const yawGoal=clamp(want,-1.05,1.05)*(1-back);
      const pitchGoal=clamp(-Math.atan2(local.y,hypot(local.x,local.z)),-.45,.4)*(1-back);
      const g=body.gaze||(body.gaze={y:yawGoal,x:pitchGoal});
      const k=reset?1:1-Math.exp(-Math.max(0,dt)*8);
      g.y+=(yawGoal-g.y)*k;g.x+=(pitchGoal-g.x)*k;
      yawTurn=g.y;pitchTurn=g.x;
    }
    const extraTwist=.23*yawTurn*((1-takeoff)*.6+.4);
    torso.position.copy(pelvis);
    torso.rotation.set(lean,twist+extraTwist,-tilt,'ZXY');
    head.position.set(0,.805-.025*guard*ready,.046+(.064+.022*guard)*ready*(1-gather));
    // Aim in root space so torso pitch and shoulder roll cannot lift the chin.
    const gazeYaw=s.rival?yawTurn*(guard?.9:.642):.12*(guard?clamp(ball.x,-1,1):control);
    const gazePitch=(.055+.015*pound)*ready-.246*takeoff+pitchTurn*(guard?.24:.66);
    head.rotation.set(gazePitch,gazeYaw,-tilt*.18,'YXZ');
    head.quaternion.premultiply(torso.quaternion.clone().invert());
    // Signature celebration weight: rival shooter after a make, ball out of hand.
    const sig=look&&s.reaction>0&&!guard&&!s.hasBall?s.reaction*smooth(.25,.6,s.beat||0)*(1-smooth(1.7,2.05,s.beat||0)):0;
    if(s.reaction){
      const proud=s.reaction>0;
      torso.rotation.x*=1-Math.abs(s.reaction)*(proud?.89:.52);
      head.rotation.x=-torso.rotation.x*.87-.16*s.reaction+.064*sin(s.beat*8)*(1-sig);
      head.rotation.y+=s.reaction*.42*sin(s.beat*2.1)*(1-.85*sig);
    }
    eye.set(0,-.013,.117).multiply(head.scale).applyQuaternion(head.quaternion).add(head.position).applyQuaternion(torso.quaternion).add(pelvis);
    if(tails)tails.rotation.set(.066*sin(time*7)+move*.27*cos(tau*2*body.phase),.099*sin(time*4.5)-.26*dir.x*move,0);
    body.look=look;
    for(const arm of arms){
      // Shoulder girdle elevates and protracts with overhead or reaching arms.
      const cheer=s.reaction>0&&arm.side===-1?smooth(.35,.79,s.beat||0)*(1-smooth(1.21,1.89,s.beat||0))*s.reaction:0;
      const lift=s.pov?0:Math.max(contest,smooth(.12,.44,shot)*(1-smooth(.7,.95,shot)),cheer,sig*.6);
      const protract=steal*.5+(dribbling&&arm.side===s.hand?.25:0);
      // Settle the guard's shoulders down off the ears in the ready stance.
      const settle=guard*ready*(1-lift);
      const shoulder=v(arm.side*(.245-.033*lift+.008*settle),.562+.045*lift-.022*settle,.028*protract+.012*lift).applyQuaternion(torso.quaternion).add(pelvis);
      armPose(arm,s,body,ball,shoulder);
    }
  }
  return {root,pose};
}
