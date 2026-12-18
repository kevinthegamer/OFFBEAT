import * as T from 'three';
import {batch,mesh,paint,seeded,tau} from './venue-kit.js';

function brick(c,w,h,lettering=true) {
  const rand=seeded(516);
  c.fillStyle='#98504d';c.fillRect(0,0,w,h);
  const brickColors=['#6e333e','#7b3436','#954236','#873832','#722e35','#953d35','#772f3a'];
  for(let y=0;y<h;y+=24)for(let x=y%48?-32:0;x<w;x+=64){
    c.fillStyle=brickColors[Math.floor(rand()*brickColors.length)];
    c.fillRect(x+1,y+1,62,22);
    c.fillStyle='#401e33bb';c.fillRect(x+1,y+2,62,3);
    c.fillStyle='#f79a692d';c.fillRect(x+1,y+20,62,2);
    for(let j=0;j<24;j++){
      c.fillStyle=j%2?'#e78a6936':'#431e395a';
      c.fillRect(x+rand()*56,y+rand()*20,rand()*8,rand()*4);
    }
  }
  // Hand-stroked zigzags and overspray sit behind the two lines of lettering.
  function spray(color,x,y,points) {
    c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();
    for(const [a,b] of points)c.lineTo(a,b);
    c.closePath();c.fill();c.restore();
  }
  const slash=[[-12,106],[121,2],[117,40],[245,-24],[216,12],[324,-42],[181,75],[193,44],[65,110],[68,65]];
  for(let i=0;i<5;i++)spray('#58af93ce',i*280,330+(i%2)*130,slash);
  for(let i=0;i<1100;i++){
    const x=320+rand()*1050,y=115+rand()*532;
    c.fillStyle=rand()>.5?'#12112799':'#d98e5370';
    c.fillRect(x,y,2+rand()*8,2+rand()*8);
  }
  c.save();c.translate(780,344);c.rotate(-.081);c.transform(1,0,-.16,1,0,0);
  c.textAlign='center';c.lineJoin='round';
  function tag(text,size,y,width,ink){
    c.save();
    c.font='900 italic '+size+'px Arial Black, Verdana, sans-serif';
    c.scale(width/c.measureText(text).width,1);
    for(let i=0;i<37;i++){
      const x=(rand()-.5)*c.measureText(text).width;
      c.fillStyle='#291932';c.fillRect(x,y-21,rand()*7+2,rand()*110);
    }
    for(const [weight,style,offset] of [[57,'#61b7a0',14],[48,'#20142c',14],[32,'#261528',0],[4,ink,0]]){
      c.strokeStyle=style;c.lineWidth=weight;
      c.strokeText(text,0,y+offset);
    }
    c.fillStyle=ink;c.fillText(text,0,y);
    c.restore();
  }
  if(lettering)tag('BALL?',316,211,761,'#ffb057');
  if(lettering)tag('DO YOU KNOW',154,-29,854,'#ffdb9b');
  c.restore();
  if(lettering)spray('#ffcb69',1188,124,[[0,21],[17,-48],[43,-4],[84,-66],[76,-3],[128,-33],[92,35]]);
  const wash=c.createLinearGradient(0,0,0,h);
  wash.addColorStop(0,'#170d2688');wash.addColorStop(.22,'#160d2400');
  wash.addColorStop(.58,'#2d142905');wash.addColorStop(1,'#28152dcf');
  c.fillStyle=wash;c.fillRect(0,0,w,h);
  for(let i=0;i<45000;i++){
    c.fillStyle=i%2?'#f5915b18':'#2d172c2f';
    c.fillRect(rand()*w,rand()*h,rand()*9,rand()*5);
  }
}

function weave(c,w,h){
  const step=w/4;
  for(const dir of [-1,1]){
    for(let i=-4;i<9;i++){
      c.beginPath();c.moveTo(i*step,0);c.lineTo(i*step+w*dir,h);
      c.lineWidth=5;c.strokeStyle='#241733ee';c.stroke();
      c.lineWidth=1.5;c.strokeStyle='#ff995988';c.stroke();
    }
  }
}

function boombox(b,x,z){
  const silver=0xbfb1a5, black=0x231a28;
  b.box(silver,x,.224,z,.915,.448,.195);
  b.box(black,x,.221,z+.093,.882,.422,.042);
  b.box(silver,x,.585,z,.58,.033,.034);
  for(const s of [-1,1]){
    b.box(silver,x+s*.275,.5,z,.035,.17,.035);
    for(const [r,d,color] of [[.16,.124,silver],[.144,.135,black],[.095,.142,0x382737],[.053,.151,black]]){
      b.beam(color,[x+s*.264,.185,z+.108],[x+s*.264,.185,z+d],r,r,10);
    }
    b.box(0x6f4b49,x+s*.36,.394,z+.113,.092,.039,.021);
  }
  b.box(silver,x,.178,z+.12,.188,.123,.012);
  b.box(black,x,.189,z+.128,.147,.055,.015);
  b.box(0xffcea0,x,.39,z+.119,.505,.02,.016);
  for(let i=0;i<7;i++)b.box(i?0x8f7873:0xc12c29,x+.026*(i-3),.282,z+.119,.02,.032,.016);
  b.beam(silver,[x+.4,.43,z],[x+.65,1.06,z],.006);
}

function gear(b,x,z){
  const ink=0x271a2b, canvas=0x344452;
  b.beam(canvas,[x-.35,.152,z],[x+.35,.152,z],.169,.169,8);
  for(const s of [-1,1]){
    b.box(ink,x+.163*s,.19,z+.156,.053,.271,.03);
    b.box(ink,x+.163*s,.31,z,.053,.037,.34);
    b.box(0x876256,x+.163*s,.229,z+.176,.059,.04,.027);
    b.beam(ink,[x+.16*s,.306,z+.159],[x+.07*s,.414,z+.059],.024);
  }
  b.box(ink,x,.412,z+.059,.151,.047,.053);
  b.box(0xe6be96,x,.162,z+.168,.082,.026,.011,0,0,.26);
  for(const s of [-1,1]){
    const pos=x+.45*s;
    b.beam(0xddc2aa,[pos,0,z],[pos,.213,z],.054);
    b.beam(0xbd4c2b,[pos,.076,z],[pos,.116,z],.056);
    b.beam(ink,[pos,.213,z],[pos,.248,z],.043,.023);
  }
}

export function outskirts(scene) {
  const mural=paint(1536,864,brick);
  mural.anisotropy=4;
  const graffiti=new T.MeshLambertMaterial({map:mural,emissiveMap:mural,emissive:0x835869});
  const chain=paint(256,256,weave);
  chain.wrapS=chain.wrapT=T.RepeatWrapping;
  chain.repeat.set(29,5);
  const fabric=new T.MeshBasicMaterial({map:chain,transparent:true,depthWrite:false,side:T.DoubleSide,
    forceSinglePass:true,opacity:.76});
  return [
    [0,-4.34,0,18.8],[-9.4,4.25,Math.PI/2,17.18],
    [0,12.84,Math.PI,18.8],[9.4,4.25,-Math.PI/2,17.18]
  ].map(([x,z,angle,width],index)=>{
    const side=new T.Group();
    side.position.set(x,0,z);side.rotation.y=angle;scene.add(side);
    const structure=batch();
    const {box,beam}=structure;
    const iron=0x392235;
    const start=index===3?0:-width/2;
    const rail=index===2?width/6:width/2;
    const span=rail-start,center=(rail+start)/2;
    box(0x4c3346,0,.093,0,width,.186,.25);
    for(const y of [.21,2.81]){
      beam(iron,[start,y,0],[rail,y,0],.04);
      box(0xf47c48,center,y+.038,0,span,.01,.028);
    }
    for(let j=0;j<=6;j++){
      const pos=(j/6-.5)*width;
      if(pos>rail+.01||pos<start-.01)continue;
      beam(iron,[pos,0,0],[pos,2.87,0],.051);
      beam(iron,[pos,2.79,0],[pos,2.9,0],.064);
      box(0xeb7642,pos,2.898,0,.08,.008,.08);
      for(const y of [.34,1.58,2.69])beam(0x6d4849,[pos,y,0],[pos,y+.055,0],.06);
    }
    if(index===0) {
      // Painted end of a warehouse just past the baseline, behind the glass.
      // Align the warehouse edge with the corner of the
      // fence, keeping the mural behind the end line.
      const wallX=1.12;
      box(0x542532,wallX,3.18,-1.5,9.64,6.36,1.9);
      const paintWall=paint(1536,864,(c,w,h)=>brick(c,w,h,false));
      paintWall.anisotropy=4;
      const wall=new T.MeshLambertMaterial({map:paintWall,emissiveMap:paintWall,emissive:0x723744});
      mesh(side,new T.PlaneGeometry(9.64,6.36),wall,wallX,3.18,-.535);
      box(0x351d2e,wallX,6.34,-1.5,9.81,.14,2.04);
      for(const a of [-4.72,4.72])box(0x522431,wallX+a,3.09,-.53,.14,6.18,.18);
    }
    if(index===3||index===2) {
      const signX=index===3?-4.82:rail+4.82;
      const wallWidth=9.64;
      const height=wallWidth*864/1536;
      box(0x612830,signX,height/2,-.82,wallWidth,height,1.78);
      mesh(side,new T.PlaneGeometry(wallWidth,height),graffiti,signX,height/2,.079);
      for(const y of [height-.2,height+.012]){
        box(0x59232a,signX,y,-.82,wallWidth+.16,.118,2.04);
        box(0x361b2d,signX,y-.076,-.82,wallWidth+.13,.053,2.01);
      }
    }
    const links=new T.PlaneGeometry(span,2.59);
    const uv=links.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*span/width);
    mesh(side,links,fabric,center,1.51,.003);
    if(index===0)boombox(structure,-1.25,1.32);
    if(index===1)gear(structure,1.77,1.28);
    for(let j=0;j<4;j++){
      const a=(j-1.5)*width/4;
      for(const z of [.66,.81,.96])box(0x6b3e39,a,.473,z,width/4-.64,.064,.136);
      for(const dx of [-1.38,1.38]){
        box(iron,a+dx,.26,.806,.088,.477,.08);
        box(iron,a+dx,.042,.806,.108,.08,.62);
        box(iron,a+dx,.42,.806,.108,.08,.62);
      }
    }
    // Raised spectator apron. The concrete edge runs clear of the paint.
    box(0x513541,0,-.117,.819,width,.232,1.87);
    box(0x9a6052,0,-.023,1.757,width,.032,.055);
    side.position.y=.222;
    structure.build(side);
    return side;
  });
}
