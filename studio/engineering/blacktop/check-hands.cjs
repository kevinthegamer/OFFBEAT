// Exercise real steal, contest and crossover poses at 40 Hz on a 60 Hz display.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  await p.goto(pathToFileURL(__dirname+'/Blacktop.html').href+'#test')
  await p.waitForFunction(()=>window.courtQA?.tv)
  const result=await p.evaluate(()=>{
   const {game,tv}=courtQA,m=new game.constructor(()=>.51)
   m.newGame();m.reset(1)
   const root=tv.players[0].root, cam=tv.camera, v=cam.position.clone()
   let prev,held=0,drift=0,twist=0,morph=0,motion=0
   const hands=[-1,1].map(side=>root.getObjectByName('hand'+side))
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
   canvas.width=1440;canvas.height=1080
   let frames=0,poses=0,tiles=0
   for(let tick=0;tick<300&&m.mode==='live';tick++){
    if(tick%3!==1){
     for(let j=0;j<3;j++)m.step(1/120,{hold:tick>16&&tick<75||tick>125,cross:tick===78,x:Math.sin(.04*tick)})
     poses++
    }
    const {zone,label,side,mode,net,time,age,actors,ball}=m
    tv.draw({zone,label,side,mode,net,time,age,actors,ball},1/60)
    const now=hands.map(h=>({
     point:h.getWorldPosition(v.clone()).project(cam),
     rot:cam.quaternion.clone().invert().multiply(h.getWorldQuaternion(cam.quaternion.clone())),
     shape:[...h.morphTargetInfluences]
    }))
    if(prev)for(let i=0;i<2;i++){
     const d=now[i].point.distanceTo(prev[i].point)
     twist=Math.max(twist,now[i].rot.angleTo(prev[i].rot))
     motion=Math.max(motion,d)
     if(tick%3===1){
      held++;drift=Math.max(drift,d)
      morph=Math.max(morph,...now[i].shape.map((x,j)=>Math.abs(x-prev[i].shape[j])))
     }
    }
    if([1,22,28,40,69,79,83,89,93,108,122,134].includes(tick)){
     ctx.drawImage(tv.renderer.domElement,tiles%3*480,Math.floor(tiles/3)*270,480,270);tiles++
    }
    prev=now;frames++
   }
   return {frames,poses,held,drift,twist,morph,motion,tiles,grid:canvas.toDataURL('image/jpeg',.95).split(',')[1]}
  })
  const {grid,...metrics}=result
  console.log(metrics)
  if(process.argv.includes('--capture')){
   require('fs').mkdirSync('takes',{recursive:true})
   require('fs').writeFileSync('takes/hands.jpg',Buffer.from(grid,'base64'))
  }
  assert(metrics.held>60&&metrics.tiles===12)
  assert(metrics.drift<1e-5&&metrics.morph<1e-5,'Held hand slipped or changed shape')
  assert(metrics.twist<.6&&metrics.motion<.4,'Abrupt wrist turn or reach')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
