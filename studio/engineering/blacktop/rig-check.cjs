// Sample both possessions at the shipped 40 Hz pose cadence.
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
try{
const p=await browser.newPage()
await p.goto(pathToFileURL(__dirname+'/Blacktop.html').href+'#test')
await p.waitForFunction(()=>window.courtQA?.tv.camera.aspect>0)
const data=await p.evaluate(()=>{
  const {tv,game}=courtQA
  tv.renderer.render=()=>{}
  const v=tv.camera.position.clone()
  const stats={}
  for(const id of ['check','dash','mirror','fuse','rewind']){
    const m=new game.constructor(()=>.51)
    m.rivalId=id;tv.setRival(id)
    let headGap=1,handGap=1,frames=0,finite=true
    const step=(inpt={})=>{
      for(let i=0;i<3;i++)m.step(1/120,inpt)
      const {side,mode,net,time,age,actors,ball,result,zone,label}=m
      tv.draw({zone,label,side,mode,net,time,age,actors,ball,blocked:result?.block,steal:result?.steal},1/40)
      for(const player of tv.players){
        player.root.updateMatrixWorld(true);
        player.root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))finite=false;})
      }
      const root=tv.players[side].root
      const dist=key=>root.getObjectByName(key).getWorldPosition(v).distanceTo(ball)
      if(m.o.shot>.05&&m.o.shot<.42)headGap=Math.min(headGap,dist('head'))
      if(!m.o.shot&&m.o.hasBall&&ball.y>.65)handGap=Math.min(handGap,dist('hand'+m.o.hand))
      frames++;
    }
    for(const side of [0,1]){
      m.newGame();m.reset(side)
      for(let i=0;i<580&&m.mode==='live';i++)step(!side?{cross:i===20,x:i>30&&i<70?-1:0,shoot:i===90}:{})
      for(let i=0;i<45;i++)step()
      m.submit(m.attempt.q.answer)
      for(let i=0;i<240&&m.mode==='finish';i++)step()
      if(m.mode==='finish')throw new Error(id+' finish stalled at side '+side)
      for(let i=0;i<66;i++)step()
    }
    stats[id]={frames,finite,headGap,handGap}
  }
  return stats
})
console.log(data)
for(const row of Object.values(data)){assert.ok(row.finite);assert.ok(row.frames>500);assert.ok(row.headGap>.24&&row.headGap<1);assert.ok(row.handGap<.23)}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
