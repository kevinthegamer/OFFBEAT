import {courtside} from './courtside.js'
import {deck,grade} from './trivia.js'
import {rival} from './roster.js'
const {sin,cos,PI,hypot,atan2,exp,min,max,abs}=Math
export const clamp=(v,l=0,h=1)=>min(max(v,l),h)
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=t=>clamp(t)**2*(3-2*clamp(t))
const len=p=>hypot(p.x,p.z), dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const angle=(a,b)=>atan2(sin(b-a),cos(b-a))
const squareUp=o=>ease((o.z-3.4)/2.4)*(1-ease(abs(o.x)/2.55))
function face(p,yaw,k){p.yaw+=angle(p.yaw,yaw)*k}
export function world(p,x,y,z){
 return {x:p.x+x*cos(p.yaw)+z*sin(p.yaw),y,z:p.z+z*cos(p.yaw)-x*sin(p.yaw)}
}
function man(x,z,guard,yaw){
 return {x,z,yaw,vx:0,vz:0,time:0,travel:0,hand:-1,cross:0,hasBall:!guard,
 guard,steal:0,contest:0,shot:0,jump:0,dunk:false}
}
function confine(p){
 const x=clamp(p.x,-7.16,7.16), z=clamp(p.z,-1.63,10.12)
 if(p.x!==x)p.vx=0
 if(p.z!==z)p.vz=0
 p.x=x;p.z=z
 // protect the basket support
 if(hypot(x,z+2.25)<.62)p.x=(Math.sign(x)||1)*Math.sqrt(.62**2-(z+2.25)**2)
}
function run(p,x,z,dt,acc){
 const k=min(1,dt*acc/max(.001,hypot(x-p.vx,z-p.vz)))
 p.vx=mix(p.vx,x,k);p.vz=mix(p.vz,z,k)
 p.x+=p.vx*dt;p.z+=p.vz*dt
 confine(p)
}
function moveTo(p,x,z,dt,maxSpeed,acc){
 const v=min(4.6,maxSpeed/max(.02,hypot(x-p.x,z-p.z)))
 run(p,(x-p.x)*v,(z-p.z)*v,dt,acc)
}
const bounce=t=>.123+.89*(1-4*(t-.5)**2)
const lerpBall=(a,b,k)=>({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),z:mix(a.z,b.z,k)})
const SHOT=1.26, RELEASE=SHOT*.48
export const arc=p=>len(p)>=6.75 || abs(p.x)>=6.6
export class Match{
 constructor(random=Math.random,emit=()=>{}){
  this.random=random;this.emit=emit;this.rivalId='check'
  this.newGame()
  this.mode='title';this.o.hand=-1
  this.o.x=-.94;this.d.x=.94;this.o.z=5.85;this.d.z=5.30
  this.o.yaw=1.96;this.d.yaw=-1.19
  this.ball=world(this.o,-.74,.92,.39)
 }
 newGame(target=11){
  this.target=target;this.time=0;this.score=[0,0];this.style=0
  this.cards=deck(this.random);this.log=[];this.prompts=0;this.streak=0
  this.quip='';this.lineCount=0
  this.reset(0)
 }
 get rival(){return rival(this.rivalId)}
 reset(side){
  this.side=side;this.label=null;this.zone=0
  this.mode='live';this.clock=14;this.elapsed=0
  this.o=man(0,6.95,false,PI)
  const last=this.log.filter(p=>!p.side).at(-1)
  this.pressUp=last?.points===3
  this.readLane=last?.points?last.lane:0
  // Start half a step closer to the open lane if it paid off last time.
  this.checkAngle=this.readLane<0?-.05:.10
  this.lane=0
  this.d=man(0,side?5.15:this.pressUp?5.9:5.62,true,0)
  // Show the ball outside the lead knee as the two players square up.
  if(!side){
   const gap=this.o.z-this.d.z
   this.d.x=gap*sin(this.checkAngle);this.d.z=this.o.z-gap*cos(this.checkAngle)
   this.o.hand=1;this.o.yaw=PI-.12;this.d.yaw=-this.checkAngle
  }
  this.ball=world(this.o,this.o.hand*(side?.74:.801),side?1:.90,side?.39:.265)
  this.phase=.5;this.swipe=0;this.dazed=0;this.cool=0;this.lock=0
  this.crossStart=null;this.lastCross=-10;this.surge=0
  this.movement=0;this.net=0;this.attempt=null;this.result=null;this.note='';this.voice=null
  this.ai={dir:this.random()<.5?-1:1,delay:.45+this.random()*.7,cut:1.6+this.random()*1.3,
    shoot:3.75+this.random()*2.15,plan:this.random(),shade:0,read:.1}
  // Rival tendencies only reshape the shared draws; no extra random calls.
  const id=this.rivalId,ai=this.ai
  if(id==='dash'){ai.delay*=.45;ai.shoot=min(ai.shoot,3.4)}
  if(id==='mirror'){ai.shoot=min(ai.shoot,ai.cut+1.1)}
  if(id==='rewind'){ai.delay+=1;ai.cut=ai.delay;ai.shoot+=.6}
  this.emit('check')
 }
 get actors(){return this.side?[this.d,this.o]:[this.o,this.d]}
 get distance(){return dist(this.o,this.d)}
 get grade(){
  const {o,d}=this
  const gap=this.distance
  const line=((o.x-d.x)*o.x+(o.z-d.z)*o.z)/max(.01,len(o)*gap)
  const closing=((o.x-d.x)*(d.vx-o.vx)+(o.z-d.z)*(d.vz-o.vz))/max(.01,gap)
  // Once the defender's hips are behind the shot, raw proximity overstates coverage.
  const recovery=clamp((line+.83)*1.28)
  const tightness=clamp((2.65-gap)*.55+.18*line+.05*closing+.2*d.contest-.37*this.dazed)
  const pressure=tightness*recovery*(1-.77*ease((len(d)-len(o)-.19)/.45))
  return pressure<.33?0:pressure<.78?1:2
 }
 get value(){return arc(this.o)?3:2}
 get look(){return len(this.o)>8.1?'Deep':['Open','Space','Guarded'][this.grade]}
 crossover(dir){
  if(this.cool>0)return
  const o=this.o
  const rapid=this.elapsed-this.lastCross<1.6
  this.lastCross=this.elapsed
  const dx=this.ball.x-o.x,dz=this.ball.z-o.z
  this.cool=.81;this.crossStart={from:o.hand,at:this.elapsed,y:this.ball.y,
   lateral:dx*cos(o.yaw)-dz*sin(o.yaw),forward:dx*sin(o.yaw)+dz*cos(o.yaw)}
  // With no left/right input, cross into the lane the defender leaves open.
  const space=this.o.x-this.d.x
  const lane=abs(space)>.15?Math.sign(space):-o.hand
  this.surge=dir || (!this.side?lane:Math.sign(-o.hand*cos(o.yaw))) || -1
  if(!this.side && !this.lane)this.lane=this.surge
  // The rival remembers a successful lane. A repeated opening fake no longer pulls the defender out of it.
  if(!this.side && !rapid && this.readLane!==this.surge && this.distance<2.42 && abs(this.d.vx)<3.25){
   this.ai.shade=-this.surge
   this.ai.read=.41
   this.dazed=this.rivalId==='dash'?.75:.5
  }
  this.emit('squeak')
 }
 dribble(dt){
  const o=this.o,c=this.crossStart
  if(c){
   const t=clamp((this.elapsed-c.at)/.44)
   o.cross=sin(PI*t);o.hand=c.from*(t<.5?1:-1)
   // Keep the exchange ahead of moving hips instead of interpolating through a knee.
   // On the broadcast drive the bounce stays under the shoulders, within reach.
   // The rival's exchange keeps its original path: the swipe test reads it.
   const k=abs(2*t-1)
   const r=world(o,mix(c.lateral,-c.from*.74,t),.123+(t<.5?c.y-.123:.777)*k*(2-k),
    mix(c.forward,.40,t)+(this.side?.27:.05)*o.cross)
   if(!c.bounced && t>=.5){this.emit('bounce');c.bounced=true}
   this.ball=r
   if(t===1){this.crossStart=null;o.cross=0;this.phase=.5}
  }else{
   const speed=clamp(hypot(o.vx,o.vz)/5)
   this.phase+=dt*(1.62+.75*speed)
   if(this.phase>=1){this.phase--;this.emit('bounce')}
   // Push a running dribble out ahead of the lead shoe. Keep the ball
   // outside the hip during a face-up hesitation and at the crossover.
   const push=this.side?0:speed*ease(-o.vz/3.7)
   const protect=this.side?0:squareUp(o)*(1-speed)
   this.ball=world(o,o.hand*(.74+.061*protect-.29*push+.035*sin(this.phase*2*PI)),
    .123+(bounce(this.phase)-.123)*(1-speed*.16-(this.side?0:.125*(1-speed))),.36-.061*protect+speed*.14+.34*push+.055*cos(2*PI*this.phase))
  }
 }
 drive(input,dt){
  const {o,d,ai,elapsed:t}=this
  let {x=0,z=0}=input
  const r=max(1,hypot(x,z));x/=r;z/=r
  this.cool=max(0,this.cool-dt);this.dazed=max(0,this.dazed-dt)
  if(this.side){
   // Defensive controls live in the defender’s own plane. Forward stays locked to the handler.
   const f=-z,rx=cos(d.yaw),rz=-sin(d.yaw),slow=this.swipe>0?.38:1
   const v=(input.sprint?5.5:4.3)*slow*(1-.4*d.contest)
   run(d,(-rx*x-rz*f)*v,(-rz*x+rx*f)*v,dt,23)
   if(input.cross && this.swipe<=0){this.swipe=1.1;this.emit('squeak')}
   this.swipe=max(0,this.swipe-dt)
   d.steal=sin(PI*clamp((1.1-this.swipe)/.43))
   d.contest=mix(d.contest,input.hold&&this.swipe===0?1:0,1-exp(-dt*15))
   const id=this.rivalId
   // Fuse never crosses and Rewind never rushes: both hold their line through a closeout.
   if(!ai.changed && t>.48 && d.contest>.67 && this.distance<1.45 && !ai.evade && id!=='fuse' && id!=='rewind'){
    ai.evade=true
    ai.delay=t;ai.cut=min(ai.cut,t+.36)
   }
   if(t>ai.cut && !ai.changed){ai.changed=true;if(id!=='fuse'){ai.dir*=-1;this.crossover(ai.dir)}}
   let dx=ai.dir*(ai.plan>.72?4.9:2.65),dz=ai.plan>.72?5.64:4.75
   if(t>ai.cut+.66 && ai.plan<=.72){dx=ai.dir*.64;dz=.53}
   if(ai.evade && t>ai.cut && t<ai.cut+.62){
    dx=ai.dir*4.4;dz=5.66
   }
   let speed=o.cross?5.6:3.65
   if(id==='dash'){
    // Early burst at the rim; legs fade after two seconds and a planted contest stalls him.
    if(t>=ai.delay){dx=ai.dir*1.2;dz=1}
    speed=t<2.2?5.2:3.1
    if(t>2.2 && this.distance<1.4 && d.contest>.6){dx=o.x;dz=o.z}
   }else if(id==='mirror'){
    // Wing drift, then a stepback away from the defender that fades out of range.
    if(t>ai.cut){
     const g=max(.1,this.distance)
     dx=o.x+(o.x-d.x)/g*1.4;dz=o.z+(o.z-d.z)/g*1.4;speed=3.2
    }else{dx=ai.dir*4.6;dz=4.4}
   }else if(id==='fuse'){
    if(t>=ai.delay){dx=ai.dir*.4;dz=.6}
    speed=4.3
   }else if(id==='rewind'){
    if(t<ai.delay){
     // The hesitation is the tell. A closeout here earns a guarded look, not an instant shot.
     dx=ai.dir*.3;dz=7.4;speed=1.6
    }else{dx=ai.dir*5.2;dz=5.2}
   }
   if(t<ai.delay && id!=='rewind'){dx=ai.dir*.48;dz=6.94}
   moveTo(o,dx,dz,dt,speed,ai.evade?24:16)
  }else{
   // Use the stick dead zone for lateral intent, even while pushing forward.
   if(input.cross)this.crossover(abs(x)>.13?Math.sign(x):0)
   let speed=input.sprint?5.4:3.95
   const u=this.crossStart?(t-this.crossStart.at)/.44:0
   const push=this.surge*(u<.26?-1.75:5.8)*sin(PI*clamp(u))
   run(o,x*speed*(1-.82*o.cross)+push,z*speed,dt,this.crossStart?37:22)
   ai.read-=dt
   const id=this.rivalId
   if(ai.read<=0){ai.shade=0;ai.read=id==='rewind'?.28:.14}
   const n=max(.1,len(o)),far=n>4&&!this.pressUp
   let cushion=far?1.6+.59*(1-ease(hypot(o.vx,o.vz)/3)):1.04,close=this.dazed>0?2.6:4.15,lid=.64
   // Readable habits: Dash crowds, Mirror plays off, Fuse sags to the rim, Rewind reacts late.
   if(id==='dash'){cushion=.85;if(!this.dazed)close=4.6}
   else if(id==='mirror'){cushion=far?1.9:1.04;if(!this.dazed)close=3.9}
   else if(id==='fuse'){cushion=far?2.1:1;if(n<3)lid=.8}
   else if(id==='rewind')cushion=1.3
   const faceUp=squareUp(o)*(1-ease(hypot(o.vx,o.vz)/3.9))
   const opening=this.checkAngle*faceUp
   const nx=(o.x*cos(opening)-o.z*sin(opening))/n,nz=(o.z*cos(opening)+o.x*sin(opening))/n
   // Beaten on a drive, sprint down the near side of the paint to protect the rim.
   const beaten=ease((d.z-o.z+.8)/.4)*ease((abs(d.x-o.x)-1.1)/.45)
   const recover=beaten*ease(-o.vz/4.3)*(1-ease((abs(o.x)-1.55)/1.5))
   const dx=mix(o.x-nx*cushion+ai.shade*1.35,Math.sign(d.x)*.75,recover)
   moveTo(d,dx,mix(o.z-nz*cushion,0,recover),dt,close,13.5)
   d.contest=mix(d.contest,this.distance<1.3&&len(d)<len(o)+.27?lid:.08,1-exp(-dt*8))
  }
  // Resolve contact symmetrically. A defender already occupying the lane has leverage.
  const gap=this.distance
  if(gap<.94){
   const nx=(o.x-d.x)/(gap||1),nz=(o.z-d.z)/(gap||1)
   const j=.94-gap,closing=min(0,(o.vx-d.vx)*nx+(o.vz-d.vz)*nz)
   o.x+=nx*j*.73;o.z+=nz*j*.73;d.x-=nx*j*.27;d.z-=nz*j*.27
   o.vx-=nx*closing*.73;o.vz-=nz*closing*.73;d.vx+=nx*closing*.27;d.vz+=nz*closing*.27
   confine(o);confine(d)
  }
  for(const p of [o,d]){
   p.travel+=dt*hypot(p.vx,p.vz);p.time+=dt
  }
  // Choose the live TV camera on simulation ticks so an instant replay follows
  // the same cuts. Separate entry and exit boundaries keep a hesitation stable.
  if(!this.side){
   if(abs(o.x)>=2.85)this.zone=Math.sign(o.x)
   else if(abs(o.x)<=2.25)this.zone=0
  }
  const ready=this.side?0:1-ease(hypot(o.vx,o.vz)/4.9)
  const drive=this.side?0:ease(-o.vz/4.5)*ease((o.z+.15)/1.2)
  const aim=atan2(-o.x,-o.z)
  const runHeading=atan2(o.vx,o.vz)
  // Open the outside shoulder on the left wing. Ease into the stance
  // across the arc so a cut never flips the ball to the other hand.
  const openWing=ease((-o.x-1.8)/1.5)*ease((o.z-1.6)/3.2)
  face(o,aim-ready*(.12+.16*openWing)+drive*(angle(aim,runHeading)*.83-.33),1-exp(-dt*10))
  face(d,atan2(o.x-d.x,o.z-d.z)+ready*.08*openWing,1-exp(-dt*12))
  this.dribble(dt)
  if(this.side){
   if(this.swipe>.79 && this.swipe<1.04 && this.distance<1.85 && dist(this.ball,d)<1.24 && this.ball.y<.81){
    this.ask('steal');return
   }
   this.lock=clamp(this.lock+(this.distance<1.4 && d.contest>.8 && len(d)<len(o)+.1?dt:-2*dt),0,1.55)
   if(this.lock>=1.54){this.ask('steal');return}
   // Give the signature move room to finish. A late closeout can still interrupt it.
   const ready=this.rivalId==='mirror'?t>ai.cut+.49:
     this.rivalId==='rewind'?t>ai.cut+.72&&arc(o):t>ai.cut
   if(t>ai.shoot || len(o)<1.25 || (ready && this.distance>3.3))this.ask()
  }else{
   if(input.shoot || (len(o)<1.24 && input.sprint && this.grade===0))this.ask()
  }
 }
 ask(type='shot'){
  const {o,side,d}=this
  const g=this.grade
  const deep=len(o)>8.1
  const level=side?type==='steal'?(this.swipe>0?0:1):2-g:deep?2:g
  const q=this.cards(level,++this.prompts)
  const dunk=len(o)<1.65 && g<2 && o.z>-.15
  this.attempt={type,q,g,deep,look:this.look,value:this.value,dunk,range:len(o),holding:d.contest>.45,
    move:type==='steal'?'Strip':dunk?'Dunk':len(o)<2.9?'Runner':this.value===3?'Three':hypot(o.vx,o.vz)>1.75?'Pull-up':'Jumper',
    cpuTime:3+this.random()*4,cpuKnows:this.random()<(q.rare?.42:.78),
    hand:o.hand,early:this.elapsed<1.75,at:{...o},ball:{...this.ball},level}
  this.quiz=30;this.mode='quiz';this.emit('quiz')
 }
 // Early advance of post-play downtime. Runs through the normal dead-time exit, so nothing is awarded twice.
 skip(){
  if(this.mode!=='dead'||this.age<.55)return false
  this.age=max(this.age,(this.note?3.35:2.12)-.2);return true
 }
 // Qualitative read of the player's position in the answer race. No numbers.
 get edge(){
  const a=this.attempt
  if(!a||this.mode!=='quiz')return ''
  if(a.type==='steal')return 'reach'
  const racing=this.side?(a.level===2||(a.level===1&&!a.holding)):(a.level===2||a.deep)
  return racing?(30-this.quiz>a.cpuTime?'behind':'race'):a.level===0?'open':'even'
 }
 submit(guess){
  if(this.mode!=='quiz')return
  const a=this.attempt
  const credit=this.quiz>0?grade(a.q,guess):0
  const first=!a.cpuKnows||30-this.quiz<=a.cpuTime
  const correct=credit>0
  const stop=correct && (first || a.g===2 || (a.holding && a.g===1) || a.type==='steal')
  const win=this.side?stop||!a.cpuKnows:correct&&(first||(!a.deep&&a.g!==2))
  const made=this.side?!win:win
  const block=(this.side?stop&&a.g===2&&a.type!=='steal':correct&&!win)&&this.distance<1.39
  this.streak=correct?this.streak+1:0
  const bonus=correct?(a.q.rare?300:a.q.tolerance?175:100)+min(this.streak-1,5)*25+(first?25:0):0
  this.style+=bonus
  this.result={made,block,bonus,correct,first,steal:a.type==='steal'&&stop,
   why:!this.quiz?'Time expired':!correct?'Off target':first?'First answer':stop && this.side?'Pressure stop':this.rival.name+' was faster'}
  // Hand off from exactly where the quiz left the ball and the shooter.
  a.hold={...this.ball};a.u0=this.o.shot;a.x0=this.o.x;a.z0=this.o.z
  this.mode='finish';this.age=this.o.shot*SHOT
  this.o.dunk=a.dunk;this.o.runner=a.move==='Runner';this.o.vx=this.o.vz=this.d.vx=this.d.vz=0
  this.emit(correct?'right':'wrong')
 }
 finish(dt){
  const {attempt:a,result:r,o,d}=this
  this.age+=dt;o.time+=dt;d.time+=dt
  const t=this.age
  if(r.steal){
   d.steal=sin(PI*clamp(t/.54))
   this.ball=lerpBall(a.hold||a.ball,world(d,-.37,1,.39),ease(t/.49))
   if(t>.64){
    o.hasBall=false;d.hasBall=true;d.guard=false
    this.resolve('Stolen')
   }
   return
  }
  const u=o.shot=clamp(t/SHOT)
  o.cross=a.at.cross*(1-ease(u/.15))
  o.yaw=a.at.yaw+angle(a.at.yaw,atan2(-a.at.x,-a.at.z))*ease(u/.29)
  o.jump=(a.dunk?.84:o.runner?.59:.51)*max(0,1-((u-.48)/.35)**2)
  const drift=a.dunk?a.range-.44:min(o.runner&&a.g!==2?.77:.29,max(0,a.range-.72))
  const step=drift*ease((u-max(.1,a.u0))/(a.dunk?.38:.69))
  o.x=a.x0+sin(o.yaw)*step
  o.z=a.z0+cos(o.yaw)*step
  d.contest=mix(a.holding?.8:0,1,ease(u/.32))*(1-ease((u-.54)/.32))
  d.jump=(r.block?.74:a.g===2?.49:a.g===1?.27:0)*max(0,1-((u-.51)/.32)**2)
  d.steal*=max(0,1-dt*12)
  if(r.block){
   // Close the last step before the block. Do not let a rejected shot teleport to the rim.
   const target=world(o,o.hand*.16,0,.88)
   const rate=1-exp(-dt*6)
   d.x=mix(d.x,target.x,rate);d.z=mix(d.z,target.z,rate)
  }
  if(!a.launch){
   const b1=world(o,o.hand*.19,1.054,.53),b2=o.runner?world(o,o.hand*.38,1.57+o.jump,.58):world(o,o.hand*.14,1.95+o.jump,.40)
   const b3=o.runner?world(o,o.hand*.32,2.1+o.jump,.69):world(o,o.hand*.16,(a.dunk?2.45:2.31)+o.jump,a.dunk?.42:.56)
   this.ball=u<.18?lerpBall(a.hold,b1,ease((u-a.u0)/max(.01,.18-a.u0))):u<.34?lerpBall(b1,b2,ease((u-.18)/.16)):lerpBall(b2,b3,ease((u-.34)/.14))
   if(t<RELEASE)return
   a.launch={...this.ball};a.flight=a.dunk?.16:.51+.069*len(a.launch)
   // A baseline scoop curves around the outside edge of the glass.
   a.reverse=a.launch.z<-.28 && abs(a.launch.x)<2.1
   o.hasBall=false;this.emit('release')
  }
  const v=(t-RELEASE)/a.flight
  const end={x:r.made?0:.21,y:r.made?3.05:3.15,z:r.made?0:.09}
  if(r.block){
   const start=a.launch,sec=t-RELEASE,impact=.062
   const incoming=world(o,o.hand*.16,start.y+.052,.74)
   const h=max(0,sec-impact)
   if(!h)this.ball=lerpBall(start,incoming,sec/impact)
   else{
    if(!a.hit){a.hit=true;this.emit('block')}
    const y=incoming.y-2.65*h-4.905*h*h
    this.ball={x:incoming.x+2.2*h*cos(o.yaw)-1.8*h*sin(o.yaw),
      y:.123+abs(y-.123)*(y<.123?.52:1),z:incoming.z-2.2*h*sin(o.yaw)-1.8*h*cos(o.yaw)}
   }
   if(h>.78)this.resolve('Blocked')
  }else if(v<1){
   this.ball=lerpBall(a.launch,end,v)
   this.ball.y+=4.905*a.flight*a.flight*v*(1-v)
   if(a.reverse){
    const wrap=sin(PI*v)
    this.ball.x+=(Math.sign(a.launch.x)||1)*1.22*wrap
    this.ball.z+=.58*wrap**3
   }
  }else{
   if(!a.hit){
    a.hit=true
    if(r.made){this.score[this.side]+=a.value;this.emit(a.dunk?'dunk':'swish')}
    else this.emit('rim')
   }
   const sec=(v-1)*a.flight
   this.net=r.made?sin(PI*clamp(sec/.46)):0
   const height=r.made?3.05-(a.dunk?3.4:4.905*a.flight-(end.y-a.launch.y)/a.flight)*sec-4.905*sec**2:3.15+1.45*sec-4.905*sec**2
   this.ball={x:r.made?.16*sec:.21+sec*2.75,y:.123+abs(height-.123)*(height<.123?.38:1),z:r.made?.62*sec:.09+sec*1.84}
   if(sec>(r.made?.57:.87))this.resolve(r.made?'Bucket':'Miss')
  }
 }
 resolve(label){
  this.mode='dead';this.age=0;this.label=label
  this.drop={...this.ball}
  for(const p of this.actors){p.vx=p.vz=0;p.cross=0}
  const a=this.attempt,r=this.result
  this.log.push({side:this.side,label,lane:this.lane,points:r?.made?a.value:0,correct:!!r?.correct,early:a?.early,move:a?.move,planted:!!a&&a.at.travel<.32,open:a?.g===0})
  this.voice=courtside(this.log)
  this.note=this.voice?.line||''
  // Rival lines: the rival speaks about what just happened. Deterministic; never changes dead time.
  this.quip=''
  const L=this.rival.lines,n=++this.lineCount,cpu=this.side===1
  const gameOver=max(...this.score)>=this.target
  const big=label==='Blocked'||label==='Stolen'||(cpu&&label==='Bucket'&&a?.value===3)
  const key=cpu?{Bucket:a?.value===3?'three':'score',Miss:'miss',Blocked:'blocked',Stolen:'stolen'}[label]:
   {Bucket:'make',Miss:'stop',Blocked:'reject'}[label]
  if(gameOver)this.quip=L[this.score[1]>this.score[0]?'win':'lose'][0]
  else if(key&&!this.note&&(big||n%3===0)){
   const set=L[key]
   this.quip=set[(n>>1)%set.length]
  }
  if(label==='Clock')this.emit('horn')
  this.emit('dead')
 }
 step(dt,input={}){
  if(this.mode==='over')return
  this.time+=dt
  switch(this.mode){
   case 'title':
    this.o.time=this.d.time=this.time;this.dribble(dt);break
   case 'live':
    this.elapsed+=dt;this.clock=max(0,this.clock-dt)
    if(this.clock===0){this.resolve('Clock');break}
    this.drive(input,dt);break
   case 'quiz':
    this.quiz=max(0,this.quiz-dt)
    // Both bodies keep breathing through the whole quiz; positions never integrate velocity here.
    this.o.time+=dt;this.d.time+=dt
    if(this.attempt.type==='steal'){
     this.d.vx*=exp(-dt*26);this.d.vz*=exp(-dt*26);this.o.vx*=exp(-dt*26);this.o.vz*=exp(-dt*26)
    }else if(this.o.shot<.14){
     const a=this.attempt,o=this.o
     o.shot=min(.14,o.shot+dt/SHOT)
     o.vx=a.at.vx*(1-ease(o.shot/.12));o.vz=a.at.vz*(1-ease(o.shot/.12))
     this.d.vx*=exp(-dt*26);this.d.vz*=exp(-dt*26)
     o.cross=a.at.cross*(1-ease(o.shot/.15))
     o.yaw=a.at.yaw+angle(a.at.yaw,atan2(-a.at.x,-a.at.z))*ease(o.shot/.29)
     this.ball=lerpBall(a.ball,world(o,o.hand*.19,1.054,.53),ease(o.shot/.18))
    }else{
     // Held gather under pressure: a small protective tuck and breath, settling smoothly into the hands.
     const a=this.attempt,o=this.o,s=30-this.quiz,p=a.holding?1:a.g/2
     const held=world(o,o.hand*(.19+.03*p),1.054+.016*sin(s*2.4)*(1-.5*p)-.018*p,.53-.035*p)
     this.ball=lerpBall(this.ball,held,1-exp(-dt*7))
    }
    if(!this.quiz)this.submit('')
    break
   case 'finish':this.finish(dt);break
   case 'dead':{
    const before=this.age
    this.age+=dt
    if(this.voice?.desk&&before<.65&&this.age>=.65)this.emit('paper')
    const t=this.age
    for(const p of this.actors){
     p.time+=dt;p.contest*=exp(-dt*6)
     if(this.label!=='Stolen'&&this.label!=='Clock'){
      p.reaction=(this.result.made===(p===this.o)?1:-1)*ease(t/.38)
      p.beat=t
     }
    }
    if(this.label==='Stolen'){
     this.d.steal=0;this.d.hand=-1
     this.ball=lerpBall(this.drop,world(this.d,-.61,bounce((.5+t*1.35)%1),.39),ease(t/.25))
    }else if(this.label!=='Clock'){
     // One low rebound rolls out while the score bug is up.
     const h=this.drop.y-.123,fall=Math.sqrt(2*h/9.81)
     const u=t-fall
     this.ball={x:this.drop.x+.84*(1-exp(-t*2)),z:this.drop.z+1.18*(1-exp(-t*2)),
      y:.123+(u<0?max(0,h-4.905*t*t):max(0,4.905*u*(fall-u)))}
    }
    if(this.age>(this.note?3.35:2.12)){
     if(max(...this.score)>=this.target){this.mode='over';this.emit('end')}
     else this.reset(1-this.side)
    }
   }
  }
 }
}
