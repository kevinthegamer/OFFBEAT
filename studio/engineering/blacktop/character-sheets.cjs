// Run with node character-sheets.cjs. The sheets are rendered directly from
// the playable rigs, their material definitions and the broadcast basketball.
const {chromium}=require('playwright')
const esbuild=require('esbuild'),path=require('node:path'),fs=require('node:fs')
const vendor=path.resolve(__dirname,'../../../court/vendor')
const destination=path.join(__dirname,'proof/sheets')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')

async function main(){
 // Extend the broadcast module only in memory so the private leather()
 // factory remains shared with the game. No dev server or game build needed.
 const bundle=esbuild.buildSync({
  stdin:{contents:read('broadcast.js')+"\nimport {roster} from './roster.js'\nwindow.drawSheet=("+studio.toString()+")(T,athlete,looks,roster,leather)",
   resolveDir:__dirname,sourcefile:'sheet-studio.js'},
  alias:{three:path.join(vendor,'three.module.min.js')},bundle:true,write:false,format:'iife',target:'es2020'
 }).outputFiles[0].text
 const fonts=[['Poster','anton',400],['Cond','barlow-condensed',800],['Body','barlow',600]].map(([family,font,weight])=>{
  const b64=fs.readFileSync(path.join(vendor,font+'-latin-'+weight+'-normal.woff2')).toString('base64')
  return '@font-face{font-family:'+family+';src:url(data:font/woff2;base64,'+b64+') format("woff2")}'
 }).join('')
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const page=await browser.newPage({offline:true})
  page.on('pageerror',err=>{throw err})
  await page.setContent('<style>'+fonts+'</style>')
  await page.evaluate(()=>Promise.all(['Poster','Cond','Body'].map(f=>document.fonts.load('24px '+f))))
  await page.addScriptTag({content:bundle})
  fs.mkdirSync(destination,{recursive:true})
  const ids=await page.evaluate(()=>drawSheet.ids)
  for(const id of ids){
   const jpeg=await page.evaluate(id=>window.drawSheet(id),id)
   const out=path.join(destination,id+'.jpg')
   fs.writeFileSync(out,Buffer.from(jpeg,'base64'))
   console.log(out)
  }
 }finally{await browser.close()}
}

function studio(T,athlete,looks,roster,leather){
 const models=[{id:'seven',name:'Seven',number:'7',tag:'Player'},...roster]
 const W=1600,H=1120,S=2
 const ink='#1d1a20', honey='#ffcf31', muted='#726657',paper='#f4ecda'
 const canvas=document.createElement('canvas')
 canvas.width=W*S;canvas.height=H*S
 const g=canvas.getContext('2d',{alpha:false})
 g.scale(S,S);g.imageSmoothingQuality='high'
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
 renderer.setClearColor(0,0)
 const scene=new T.Scene(),lights=new T.Group(),vec=(...p)=>new T.Vector3(...p)
 const ball=leather()
 ball.rotation.set(.35,-.46,-.42)
 scene.add(lights,ball,new T.HemisphereLight(0xfff8ed,0xbda7b4,1.78))
 function light(x,y,z,color,power){
  const sun=new T.DirectionalLight(color,power)
  sun.position.set(x,y,z);lights.add(sun)
 }
 light(-3,4,3,0xfff0db,2.78)
 light(4,1,3,0xd8edff,1)
 light(2,3,-3,0xffdda7,3.1)
 const deg=Math.PI/180
 const hex=n=>'#'+n.toString(16).padStart(6,'0').toUpperCase()
 const text=(s,x,y,size,font='Cond',color=ink,align='left',spacing=0,skew=0)=>{
  g.save();g.translate(x,y);g.transform(1,0,skew,1,0,0)
  g.fillStyle=color;g.textAlign=align;g.font=size+'px '+font;g.letterSpacing=spacing+'px'
  g.fillText(s,0,0)
  const w=g.measureText(s).width
  g.restore();return w
 }
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 function slash(x,y,w,h,color,slant=.17){
  g.save();g.translate(x,y);g.transform(1,0,-slant,1,h*slant,0);rect(0,0,w,h,color);g.restore()
 }
 function rule(x,y,w,h=1,c='#1d1a2035'){rect(x,y,w,h,c)}
 function shadow(x,y,w,h,a=.43){
  g.save();g.translate(x,y);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,'rgba(55,34,27,'+a+')')
  grad.addColorStop(1,'rgba(55,34,27,0)')
  rect(-1,-1,2,2,grad);g.restore()
 }
 // One continuous strip of warm uncoated paper. Keep the texture subtle at print size.
 const paperTile=document.createElement('canvas')
 paperTile.width=paperTile.height=432
 const p=paperTile.getContext('2d'),pixels=p.createImageData(432,432)
 let seed=48313
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<pixels.data.length;i+=4){
  const n=128+65*(random()+random()-1)
  pixels.data.set([n,n,n,255],i)
 }
 p.putImageData(pixels,0,0)
 function grain(){
  g.save();g.scale(1/S,1/S);g.globalCompositeOperation='overlay';g.globalAlpha=.21
  rect(0,0,W*S,H*S,g.createPattern(paperTile,'repeat'));g.restore()
 }
 function view({x,y,w,h,focus,scale,angle=0,pitch=0}){
  const rw=w/scale/2,rh=h/scale/2
  const c=new T.OrthographicCamera(-rw,rw,rh,-rh,.1,15)
  c.position.set(0,0,6).applyAxisAngle(vec(1,0,0),-pitch*deg).applyAxisAngle(vec(0,1,0),angle*deg).add(focus)
  c.lookAt(focus);c.updateMatrixWorld()
  lights.rotation.y=angle*deg
  renderer.setSize(w*S,h*S,false)
  renderer.render(scene,c)
  g.drawImage(renderer.domElement,x-w/2,y-h/2,w,h)
 }
 // Start with the game's raised-arm key for the relaxed shirt and level soles.
 // Use the same bone lengths in a symmetric standing pose, with the elbows
 // away from the silhouette. Only joint transforms change, never geometry.
 function neutral(rig){
  const {root}=rig
  rig.pose({x:0,z:0,yaw:0,time:0,hasBall:false,contest:1,hand:-1,ball:{x:0,y:0,z:0}})
  const part=n=>root.getObjectByName(n)
  const torso=part('torso'),head=part('head')
  torso.rotation.x=.028
  head.rotation.set(-torso.rotation.x,0,0)
  head.position.set(0,.794,.024)
  torso.position.set(0,.125+.485+.516*Math.cos(.183),0)
  part('waist').position.copy(torso.position)
  for(const s of [-1,1]){
   const thigh=part('shorts'+s),calf=part('calf'+s),shoe=part('shoe'+s)
   thigh.position.copy(torso.position).x+=s*.121
   thigh.rotation.set(0,0,s*.183)
   calf.position.set(0,-.516,0).applyQuaternion(thigh.quaternion).add(thigh.position)
   calf.rotation.set(0,0,0);calf.scale.y=.485/.457
   shoe.position.set(calf.position.x,0,0);shoe.rotation.y=s*.155
   const arm=part('shoulder'+s),fore=part('forearm'+s),hand=part('hand'+s)
   arm.position.set(.246*s,.558,.017).applyQuaternion(torso.quaternion).add(torso.position)
   arm.rotation.set(.013,0,.33*s);arm.scale.y=1
   fore.position.set(0,-.361,0).applyQuaternion(arm.quaternion).add(arm.position)
   fore.rotation.set(-.22,0,.24*s);fore.scale.y=.378/.343
   hand.position.set(0,-.378,0).applyQuaternion(fore.quaternion).add(fore.position)
   hand.rotation.set(Math.PI/2-.19,.09*s,.17*s,'ZXY')
   hand.morphTargetInfluences.fill(0)
  }
  root.updateMatrixWorld(true)
  root.traverse(n=>{if(!n.matrixWorld.elements.every(Number.isFinite))throw Error("Invalid rig transform "+n.name)})
 }
 const studies={
  seven:['LOW DRIBBLE',-7,{x:-.78,y:.515,z:.39}],
  check:['DEFENSIVE STANCE',23,{x:-1.6,y:1.21,z:1.38}],
  dash:['FIRST STEP',-50,{x:-.65,y:.73,z:.82}],
  mirror:['STEPBACK',24,{x:-.205,y:2.55,z:.76}],
  fuse:['DRIVE',-51,{x:-.65,y:.74,z:.77}],
  rewind:['PULL-UP',46,{x:-.235,y:2.51,z:.61}]
 }
 function action(rig,id){
  const [,angle,b]=studies[id]
  const guard=id==='check',run=id==='dash'||id==='fuse',shot=id==='rewind'||id==='mirror'
  const jump=shot?.24:0
  rig.pose({x:0,z:0,yaw:0,time:1.67,ball:b,hand:-1,guard,hasBall:!guard,
   shot:shot?.481:0,jump,vz:run?4.7:0,travel:run?(id==='dash'?1.12:.73):0,
   rival:{x:guard?-1.7:1.9,z:2.25},rim:{x:0,y:3.05,z:5}})
  ball.visible=!guard
  ball.position.set(b.x,b.y,b.z)
  const scale=shot?87:run?129:149
  const x=265,base=1082
  shadow(x,base,shot?105:176,12,.24)
  if(!shot)for(const s of [-1,1]){
   const f=rig.root.getObjectByName('shoe'+s).position
   const dx=f.x*Math.cos(angle*deg)-f.z*Math.sin(angle*deg)
   const dz=f.x*Math.sin(angle*deg)+f.z*Math.cos(angle*deg)
   shadow(x+scale*dx,base+scale*dz*Math.sin(3*deg),55,6,.46/(1+12*f.y))
  }
  view({x,y:base-134,w:440,h:290,focus:vec(0,134/scale,0),scale,angle,pitch:3})
  ball.visible=false
 }
 function palette(model){
  const look=looks[model.id],rival=model.id!=='seven'
  const kit=look?.kit??(rival?0xbd4019:0x2b514d)
  const trim=look?.trim??0xffe5bf
  const shoe=look?.shoe.light??(rival?0x4c4148:0xfff0dc)
  const skin=look?.skin??(rival?0x98502b:0xb45d2e)
  return [['JERSEY',kit],['TRIM',trim],['SHOE',shoe],['SKIN',skin]]
 }
 function draw(id){
  const index=models.findIndex(m=>m.id===id),model=models[index]
  const rig=athlete(scene,index?1:0,looks[id])
  if(looks[id]&&looks[id].number!==model.number)throw Error('Jersey mismatch '+id)
  ball.visible=false
  neutral(rig)
  const colors=palette(model)
  rect(0,0,W,H,paper)
  // Header
  slash(47,33,94,74,ink)
  text(model.number,99,94,58,'Poster',honey,'center',0,-.15)
  const nameWidth=text(model.name.toUpperCase(),167,106,83,'Poster',ink,'left',-.7,-.13)
  text(model.tag.toUpperCase(),197+nameWidth,104,21,'Cond',muted,'left',1.8)
  text('CHARACTER MODEL SHEET',1193,65,19,'Cond',ink,'right',2)
  text(String(index+1).padStart(2,'0')+'   /   06',1193,99,23,'Cond',muted,'right',2)
  slash(1230,36,303,70,ink)
  text('OFFBEAT',1381,91,48,'Poster',honey,'center',-.9,-.17)
  rule(46,131,1508,3,ink)
  // Shared metric scale and consistent orthographic turn.
  const scale=251,base=699
  for(let i=0;i<=20;i++){
   const y=base-scale*i/10,major=i%5===0
   rule(81,y,major?23:10,major?1.3:1,major?'#48352588':'#48352550')
   if(major){
    rule(105,y,1449,1,i?'#48352526':'#48352555')
    text((i/10).toFixed(1),68,y+5,16,'Cond',muted,'right')
   }
  }
  text('M',68,base+30,14,'Cond',muted,'right')
  for(const [x,angle,label] of [[286,0,'FRONT'],[677,-45,'THREE-QUARTER'],[994,-90,'PROFILE'],[1340,-180,'BACK']]){
   const mid=base-273
   shadow(x,base,146,12,.3)
   for(const sign of [-1,1]){
    const f=rig.root.getObjectByName('shoe'+sign).position
    const offset=f.x*Math.cos(angle*deg)-(f.z+.06)*Math.sin(angle*deg)
    shadow(x+scale*offset,base,61,6,.56)
   }
   view({x,y:mid,w:394,h:576,focus:vec(0,273/scale,0),scale,angle})
   const width=text(label,x,742,21,'Cond',ink,'center',1.6)
   text(Math.abs(angle)+'°',x+width/2+12,741,18,'Cond',muted)
  }
  // Inset studies
  rect(0,770,W,H-770,'#e6dbc4')
  rule(46,769,1508,2,ink)
  for(const x of [483,876,1209])rule(x,797,1,289)
  const caption=(label,x)=>text(label,x,816,19,'Cond',ink,'center',1.75)
  caption(studies[id][0],266)
  caption('HEAD STUDY',680)
  caption('FOOTWEAR',1042)
  caption('BASE COLORS',1384)
  const face=rig.root.getObjectByName('head').getWorldPosition(vec())
  view({x:680,y:961,w:344,h:258,focus:face.add(vec(0,-.017,0)),scale:535,angle:-29,pitch:3})
  rule(508,1090,344,2,ink)
  const shoe=rig.root.getObjectByName('shoe-1').clone()
  rig.root.visible=false;scene.add(shoe)
  shoe.position.set(0,0,0);shoe.rotation.set(0,0,0)
  shadow(1042,1033,132,15,.45)
  view({x:1042,y:962,w:308,h:246,focus:vec(0,.114,.066),scale:602,angle:-59,pitch:12})
  scene.remove(shoe);rig.root.visible=true
  action(rig,id)
  colors.forEach(([label,n],i)=>{
   const color=hex(n),y=846+i*62
   rect(1249,y,87,43,color)
   g.strokeStyle='#1d1a202b';g.lineWidth=1;g.strokeRect(1249,y,87,43)
   text(label,1356,y+28,19,'Cond',ink,'left',.6)
   text(color,1532,y+28,18,'Body',muted,'right',.3)
  })
  grain()
  scene.remove(rig.root)
  return canvas.toDataURL('image/jpeg',.962).split(',')[1]
 }
 draw.ids=models.map(m=>m.id)
 return draw
}

main().catch(error=>{console.error(error);process.exitCode=1})
