import {scriptDesk} from './script-desk.js'
import {signal} from './signal.js'
import * as T from 'three'
import {venue} from './venue.js'
import {athlete,looks} from './athletes.js'
import {clamp,ease,mix} from './run.js'
const {sin,cos,atan2,hypot,max,min,abs,PI,exp}=Math
const vec=(...p)=>new T.Vector3(...p)
function leather(){
 const c=document.createElement('canvas');c.width=768;c.height=384
 const g=c.getContext('2d')
 g.fillStyle='#e9641e';g.fillRect(0,0,768,384)
 for(let y=0;y<384;y+=4)for(let x=0;x<768;x+=4){
  g.fillStyle=(x^y)%3?'#79280955':'#903e2877'
  g.beginPath();g.arc(x+(y%8?2:0),y,1.4,0,7);g.fill()
  g.fillStyle='#ffe47965';g.fillRect(x+(y%8?2:0),y-1,1,1)
 }
 g.fillStyle='#27171a';g.fillRect(0,189,768,6)
 for(let i=0;i<4;i++)g.fillRect(i*192+93,0,6,384)
 g.strokeStyle='#26171a';g.lineWidth=8
 for(let i=-1;i<2;i++)for(const s of [-1,1]){
  g.beginPath();g.ellipse(i*384+96,192+s*200,137,158,0,0,PI*2);g.stroke()
 }
 g.font='italic 900 26px Arial';g.textAlign='center';g.fillText('DO YOU KNOW BALL',192,167,152)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.Mesh(new T.SphereGeometry(.137,30,20),new T.MeshStandardMaterial({map,roughness:.84}))
}
function shadow(scene,r){
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#12061d');grad.addColorStop(.42,'#1d0b27a0');grad.addColorStop(1,'#200b2500')
 g.fillStyle=grad;g.fillRect(0,0,128,128)
 const o=new T.Mesh(new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),depthWrite:false,transparent:true}))
 o.rotation.x=-PI/2;scene.add(o)
 o.renderOrder=1
 // Contact occlusion: tight and dense when planted, widening and fading with lift.
 return (x,z,h,k=1)=>{h=max(0,h);o.position.set(x,.009,z);o.scale.setScalar(1+h*.67);o.material.opacity=min(.92,k*.69/(1+2*h))}
}
export function frame(m){
 const {side,mode,net,time,age}=m
 return {desk:mode==='dead'&&!!m.voice?.desk&&age>=.65,zone:m.zone,blocked:m.result?.block,steal:m.result?.steal,label:m.label,actors:m.actors.map(p=>({...p})),side,mode,net,time,age,ball:{...m.ball}}
}
export function broadcast(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.045,155)
 const court=venue(scene,renderer),present=signal(renderer,scene,camera)
 const ball=leather(),players=[athlete(scene,0),athlete(scene,1)]
 scene.add(ball)
 const soles=players.map(({root})=>[-1,1].map(side=>({
  shoe:root.getObjectByName('shoe'+side),draw:shadow(scene,.57)
 })))
 const foot=vec()
 const shade=[shadow(scene,1.48),shadow(scene,1.48),shadow(scene,.39)]
 let portrait,w,h
 function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight
  portrait=w/h<.96
  renderer.setPixelRatio(min(devicePixelRatio,1920/w,1280/h,2))
  renderer.setSize(w,h,false);camera.aspect=w/h
 }
 resize();new ResizeObserver(resize).observe(canvas)
 // A courtside camera at the scorer's table. Reuse the current scene,
 // both opponents, lighting and grain. The insert is only on a dead ball.
 let desk
 const tableAngle=.82
 function courtsideShot(age){
  if(!desk){
   desk=scriptDesk(scene)
   desk.root.position.set(4.9,0,8.7)
   desk.root.rotation.y=tableAngle
  }
  const t=Math.floor(Math.max(0,age-.65)*40)/40
  desk.root.visible=true
  desk.pose(t)
  const r=2.25-.024*t
  const {x,z}=desk.root.position
  camera.position.set(x+Math.sin(tableAngle)*r,1.39,z+Math.cos(tableAngle)*r)
  camera.lookAt(x,1.345,z)
  camera.fov=Math.max(35,Math.atan(1.15/(camera.aspect*r))*360/PI)
  camera.setViewOffset(w,h,0,portrait?h*.018:0,w,h)
  camera.updateMatrixWorld()
 }
 const desired=vec(),focus=vec(),aim=vec()
 let lens=40,kind,offset=0,up=0,shotSide=1
 function director(f,dt,replay){
  const {actors,ball:b,time:t,mode}=f
  const a=actors[f.side],d=actors[1-f.side]
  const wide=1/max(.35,camera.aspect)
  const title=mode==='title',q=mode==='quiz'
  const live=mode==='live'||q||f.steal||f.label==='Clock'
  const pov=!!f.side
  const dist=hypot(a.x-d.x,a.z-d.z)
  const post=(mode==='dead'||mode==='over')&&!live&&!pov
  const zone=f.zone||0
  const cut=title?'title':pov?'eyes':post?'portrait':live?('court'+zone):replay?'replay':'rim'
  let shift=0,lift=0
  if(title){
   // Open on a low two-shot. Leave the weak side of the frame for the title.
   const az=.43+.10*sin(t*.21)
   // Match the stacked menu at 1:1. Keep both torsos in the two-shot on tablets.
   const stacked=w<=h
   const r=stacked?5.75:4.33
   desired.set(sin(az)*r,1.04+sin(t*.34)*.14,5.64+cos(az)*r)
   focus.set(-.16,.95,5.72)
   lens=stacked?max(50,Math.atan(.28*wide)*115):max(36,Math.atan(.57*wide)*360/PI)
   shift=stacked?0:mix(-.12,-.143,clamp((camera.aspect-1.33)/.4))
   lift=stacked?.11:.02
  }else if(post){
   // Use a close reaction cut once the rebound has cleared the rim.
   const star=f.label==='Bucket'?a:d
   const other=star===a?d:a
   const line=atan2(other.x-star.x,other.z-star.z)
   const rel=atan2(sin(line-star.yaw),cos(line-star.yaw))
   const az=star.yaw+(rel>0?-1:1)*(max(.38,1.14-abs(rel))+.095*f.age)
   const r=portrait?4.6:3.14
   focus.set(star.x,1.26,star.z)
   desired.set(star.x+r*sin(az),.93+.14*f.age,star.z+r*cos(az))
   lens=39
  }else if(pov){
   // First person lasts the entire defensive possession, including its replay.
   // Once released, the ball may pass behind us. Keep the shooter in front.
   const dx=(a.x-d.x)/max(.1,dist),dz=(a.z-d.z)/max(.1,dist)
   const bob=.026*sin(d.travel*5)
   desired.set(d.x-.14*dx,1.59+bob+d.jump,d.z-.14*dz)
   focus.set(a.x,1.09+a.jump+.30*ease(a.shot/.42)*(1-ease((a.shot-.52)/.38)),a.z)
   lens=clamp(2*atan2(1.08,dist+.12)*180/PI+2,42,89)
   if(portrait)lens=max(lens,min(114,atan2(.98*wide,dist)*115))
  }else if(live){
   // Three tracking positions with fixed orientation within each zone.
   // A wing crossing cuts directly to the sideline, never orbits through the defender.
   const wing=zone!==0
   const az=wing?zone*1.36:-.56
   const range=wing?6.31:5.64
   const x=mix(a.x,d.x,.28),z=mix(a.z,d.z,.28)
   const lead=portrait?.08:wing?.75:.35
   focus.set(x-lead*sin(az),1.23,z-lead*cos(az))
   desired.set(x+(range-lead)*sin(az),wing?2.64:2.38,z+(range-lead)*cos(az))
   lens=wing?46:42
   if(wide>1)lens=max(lens,min(84,atan2((1.46+dist*.4)*wide,range-.8)*115))
  }else{
   // A lateral tracking camera frames both the gather and the descending ball.
   const range=f.blocked?1.18:hypot(a.x,a.z),dir=atan2(a.x,a.z)
   const follow=ease((a.shot-.43)*1.71)
   const close=ease((3-range)/1.7)
   // Stay on the painted side of the glass for the live call.
   if(kind!==cut){
    // Choose the sideline looking past the shooter toward the trailing
    // defender. A camera behind the defender hides the takeoff.
    const flank=(d.x-a.x)*cos(dir)-(d.z-a.z)*sin(dir)
    shotSide=abs(flank)>.18?(flank<0?1:-1):a.x>.04?-1:1
   }
   const sign=shotSide
   let az=dir+sign*(replay?-1:1)*(portrait?.42+.22*follow:1.05+.24*follow)
   if(!portrait && close>.4 && !replay && cos(az)<.13){
    // Stay just on the court side of the glass on a close finish.
    az=Math.sign(sin(az))*1.38
   }
   const x=f.blocked?mix(a.x,d.x,.48):a.x*(.48-.31*follow),z=f.blocked?mix(a.z,d.z,.48):a.z*(.48-.31*follow)
   const r=(4.25+range*(portrait?.63:.39))*(1-(.22-.25*close)*follow)
   desired.set(x+sin(az)*r,portrait?3.7+follow:replay?1.03+2.56*follow:1.36+(2.1-.86*close)*follow,z+cos(az)*r)
   focus.set(x,1.79+(.61-.73*close)*follow+max(0,b.y-3)*.46,z)
   lens=clamp(atan2(max(2.21,(range*(portrait?.44:.68)+1.08)*wide),r)*115,34,105)
  }
  if(q){
   if(portrait)lift=.14
   else shift=.195
  }
  const k=kind===cut?1-exp(-dt*(pov?32:10)):1
  kind=cut
  camera.position.lerp(desired,k);aim.lerp(focus,k)
  camera.fov=mix(camera.fov,lens,k)
  offset=mix(offset,shift,k);up=mix(up,lift,k)
  camera.lookAt(aim);camera.updateMatrixWorld()
  camera.setViewOffset(w,h,w*offset,h*up,w,h)
  return pov
 }
 let lastPosed=-10,lastView,spin=0
 function draw(f,dt,replay=false){
  const pov=director(f,dt,replay)
  if(f.desk&&!replay)courtsideShot(f.age)
  else if(desk)desk.root.visible=false
  if(f.time!==lastPosed||pov!==lastView){
   const b=f.ball
   for(let i=0;i<2;i++){
    const p=f.actors[i]
    players[i].pose({...p,ball:b,camera,pov:pov&&i===0,rival:f.actors[1-i],rim:{x:0,y:3.05,z:0}})
    shade[i](p.x,p.z,p.jump+.2)
    for(const {shoe,draw} of soles[i]){
     shoe.localToWorld(foot.set(0,0,.06))
     draw(foot.x,foot.z,(foot.y-.045)*6,1.3)
    }
   }
   shade[2](b.x,b.z,(b.y-.137)*1.6,1.3)
   spin+=clamp(f.time-lastPosed,0,.05)*(f.mode==='quiz'||f.mode==='dead'?0:6)
   ball.position.copy(b);ball.position.y+=.014*(1-ease((b.y-.123)/.48));ball.rotation.set(-spin,.3,spin*.48)
   lastPosed=f.time;lastView=pov
  }else if(pov){
   // The lens follows at display cadence. Reproject the last 40 Hz arm pose
   // in the current lens so held poses cannot drift during a pan or zoom.
   players[0].pose({...f.actors[0],ball:f.ball,camera,pov:true,rival:f.actors[1],rim:{x:0,y:3.05,z:0}})
  }
  court(f.time,camera,f.net,f.mode==='title')
  present()
 }
 // Challengers are built lazily once, then hidden while inactive.
 const cast={check:players[1]}
 let rivalId='check'
 function setRival(id){
  if(typeof id!=='string')return players[1]
  id=id.toLowerCase()
  if(!cast[id]){
   if(!looks[id])throw new Error('Unknown rival '+id)
   cast[id]=athlete(scene,1,looks[id])
  }
  const active=cast[id]
  for(const k in cast)cast[k].root.visible=cast[k]===active
  players[1]=active
  ;[-1,1].forEach((side,i)=>{soles[1][i].shoe=active.root.getObjectByName('shoe'+side)})
  lastPosed=-10;lastView=undefined;rivalId=id
  return active
 }
 return {draw,present,camera,renderer,scene,players,setRival,get rival(){return rivalId}}
}
