// A deterministic drive in the live broadcast camera. Each tile is rendered
// from the game at the indicated simulation step, without the DOM overlay.
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}})
  await p.goto(pathToFileURL(__dirname+'/Blacktop.html').href+'#test')
  await p.waitForFunction(()=>window.courtQA?.tv)
  const {grid,coverage}=await p.evaluate(()=>{
   const {tv,game}=courtQA
   const ctx=document.createElement('canvas').getContext('2d')
   ctx.canvas.width=1600;ctx.canvas.height=1350
   // Project the posed vertices into the same lens the player sees.
   // Extents include clothing and shoes. They do not estimate occlusion.
   const coverage=[]
   const vertex=tv.camera.position.clone()
   function extent({root}){
    let left=1,right=-1,top=-1,bottom=1
    root.traverseVisible(o=>{
     if(!o.isMesh)return
     const attr=o.geometry.attributes.position
     for(let i=0;i<attr.count;i++){
      vertex.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld).project(tv.camera)
      left=Math.min(left,vertex.x);right=Math.max(right,vertex.x)
      top=Math.max(top,vertex.y);bottom=Math.min(bottom,vertex.y)
     }
    })
    const height=50*(top-bottom)
    if(!Number.isFinite(height)||height<=0)throw new Error('Invalid projected height')
    return {heightPct:+height.toFixed(1),inside:left>=-1&&right<=1&&top<=1&&bottom>=-1}
   }
   function film(index,m){
    const {side,mode,net,time,age,actors,ball,result,zone,label}=m
    tv.draw({zone,label,side,mode,net,time,age,actors,ball,blocked:result?.block,steal:result?.steal},1/40)
    if(index>=0){
     const [seven,rival]=tv.players.map(extent)
     const closest=Math.min(...[-1,1].map(s=>tv.players[0].root.getObjectByName('hand'+s).getWorldPosition(vertex).distanceTo(ball)))
     coverage.push({frame:index+1,mode,seven,rival,ballHeightM:+ball.y.toFixed(3),nearestWristM:+closest.toFixed(3)})
    }
    if(index>=0)ctx.drawImage(tv.renderer.domElement,index%4*400,Math.floor(index/4)*225,400,225)
   }
   const m=new game.constructor(()=>.49)
   m.newGame()
   let n=0
   for(let i=0;i<3*120;i++){
    m.step(1/120,{z:-1,cross:i===60,sprint:true,...(i<60?{z:0,sprint:false}:{})})
    if(i%3===2)film([14,26,50,59,65,74,80,89,98,107,119,128,143,152,167,185].includes(i)?n++:-1,m)
    if(m.mode==='quiz')break
   }
   if(n!==16||m.mode!=='quiz')throw new Error('Drive did not reach its expected shooting window')
   for(let i=0;i<84;i++){m.step(1/120);if(i%3===2)film(-1,m)}
   m.submit(m.attempt.q.answer)
   n=16
   for(let i=0;i<180;i++){
    m.step(1/120)
    if(i%3===2)film([5,17,32,44,59,74,92,122].includes(i)?n++:-1,m)
   }
   if(n!==24||m.score[0]!==2)throw new Error('Incomplete finish')
   return {grid:ctx.canvas.toDataURL('image/jpeg',.94).split(',')[1],coverage}
  })
  fs.mkdirSync('takes',{recursive:true})
  fs.writeFileSync('takes/drive.json',JSON.stringify(coverage,null,2)+'\n')
  const drive=coverage.slice(0,16)
  const minHeight=Math.min(...drive.map(row=>row.seven.heightPct))
  console.log('Minimum player height in the 16 live samples',minHeight+'%')
  // The earlier rear camera measured 33.2% on this drive. Keep both
  // players in frame and retain at least 36% after restoring that angle.
  if(minHeight<36||drive.some(row=>!row.seven.inside||!row.rival.inside)){
   throw Error('Offense framing lost a player or pulled too far back')
  }
  fs.writeFileSync('takes/drive.jpg',Buffer.from(grid,'base64'))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
