// Measure real display cadence separately from stepped character posing.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const p=await b.newPage({viewport:{width:1366,height:768}})
  await p.goto('file://'+__dirname+'/Blacktop.html#test')
  await p.click('#practice')
  await p.waitForTimeout(520)
  const result=await p.evaluate(async()=>{
   const {tv}=courtQA,gl=tv.renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info')
   const frames=[],path=[],positions=[]
   let stamp,pose,changes=0,stage=-1
   const input=(code,down=true)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
   const start=performance.now()
   while(performance.now()-start<6800){
    const t=await new Promise(requestAnimationFrame)
    if(stamp)frames.push(t-stamp)
    if(pose!==courtQA.view.time)changes++
    pose=courtQA.view.time;stamp=t
    const i=Math.floor((t-start)/1700)
    if(stage!==i){
     stage=i
     const trace=['KeyD','KeyW','KeyA','KeyS']
     for(const k of trace)input(k,false)
     if(i<4)input(trace[i])
     if(i%2===0)input('KeyX')
    }
    positions.push(courtQA.game.o.x)
    path.push(tv.camera.position.x)
   }
   const span=a=>+(Math.max(...a)-Math.min(...a)).toFixed(2)
   frames.sort((a,b)=>a-b)
   const quant=q=>+frames[Math.floor(frames.length*q)].toFixed(2)
   return {device:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
    frames:frames.length,poseChanges:changes,elapsedMs:Math.round(stamp-start),medianMs:quant(.5),
    p95Ms:quant(.95),over33ms:frames.filter(n=>n>33.5).length,cameraSpanM:span(path),playerSpanM:span(positions)}
  })
  console.log(JSON.stringify(result,null,2))
  assert(result.playerSpanM>4&&result.cameraSpanM>6)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
