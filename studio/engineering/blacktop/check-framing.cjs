// Exercise the live camera in both orientations. Use the actual matrices and fixed stepper
// without waiting for a physical display tick between each pose.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const {roster}=await import('./roster.js')
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
try{
const p=await browser.newPage()
for(const [width,height] of [[1366,768],[390,844],[844,390]]){
 await p.setViewportSize({width,height})
 await p.goto('file://'+__dirname+'/Blacktop.html?width='+width+'#test')
 await p.waitForFunction(()=>window.courtQA?.tv.camera.aspect>0)
 for(const {id} of roster){
 const data=await p.evaluate(id=>{
  const {tv,game}=courtQA,c=tv.camera
  const stats={}
  const actual=tv.renderer.render
  const m=new game.constructor(()=>.51)
  m.rivalId=id;tv.setRival(id)
  function inspect(tag,pt,y){
   const pos=c.position.clone().set(pt.x,y,pt.z).project(c)
   const h=Math.abs(pos.x),v=Math.abs(pos.y)
   const stat=stats[tag]??={n:0,bad:0,mx:0,my:0}
   stat.n++
   if(h>1||v>1||pos.z>1){stat.bad++;if(!stat.why)stat.why=[m.o.x,m.o.z,m.age||0,pos.x,pos.y].map(x=>+x.toFixed(2))}
   stat.mx=+Math.max(h,stat.mx).toFixed(3);stat.my=+Math.max(v,stat.my).toFixed(3)
  }
  const step=(inpt={})=>{
   for(let i=0;i<3;i++)m.step(1/120,inpt)
   const {side,mode,net,time,age,actors,ball,result,zone,label}=m
   tv.draw({zone,label,side,mode,net,time,age,actors,ball,blocked:result?.block,steal:result?.steal},1/40)
   if(mode==='live'){
    inspect(side?'pov':'driver',m.o,1.34)
    if(!side)inspect('feet',m.o,.01)
   }
   if(side){
    if(tv.players[0].root.getObjectByName('torso').visible||
       Math.hypot(c.position.x-m.d.x,c.position.z-m.d.z)>.6)throw Error('Lost first person in '+mode)
    inspect('shooter',m.o,1.43+m.o.jump)
   }
   if(!side&&mode==='finish'&&!result.steal){
    if(!m.attempt.hit)inspect('flight',ball,ball.y)
    if(age<.61)inspect('release',m.o,1.55+m.o.jump)
   }
  }
  try{
   tv.renderer.render=()=>{}
   const sequence=[]
   m.newGame()
   let prevZone,prevAxis
   for(const [x,n] of [[0,4],[-1,56],[1,115],[-1,56],[0,25]]){
    for(let i=0;i<n;i++){
     step({x})
     const axis=c.getWorldDirection(c.position.clone())
     if(prevZone!==m.zone){
      if(prevAxis&&axis.angleTo(prevAxis)<.65)throw Error('No distinct angle on zone crossing')
      sequence.push(m.zone)
     }else if(axis.angleTo(prevAxis)>.0001)throw Error('Camera drift inside zone')
     prevAxis=axis;prevZone=m.zone
    }
   }
   if(sequence.join()!=='0,-1,0,1,0')throw Error('Unexpected cuts '+sequence)
   for(const [where,ticks] of [[{x:1},81],[{x:-1},83],[{z:-1},124],[{x:1,z:-1},96],[{x:1,z:1},130],[{z:1},62],[{x:-1,z:1},130],[{},8],[{z:-1,x:.21},92]]){
    m.newGame()
    for(let i=0;i<ticks&&m.mode==='live';i++)step({...where,sprint:true})
    if(m.mode==='live')step({shoot:true})
    for(let i=0;i<18;i++)step()
    m.submit(m.attempt.q.answer)
    while(m.mode==='finish')step()
    m.reset(1)
    while(m.mode==='live')step(where)
    m.submit('')
    while(m.mode==='finish')step()
   }
   return stats
  }finally{tv.renderer.render=actual}
 },id)
 console.log(width,id,JSON.stringify(data))
 for(const {bad} of Object.values(data))assert.equal(bad,0)
 }
}
}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
