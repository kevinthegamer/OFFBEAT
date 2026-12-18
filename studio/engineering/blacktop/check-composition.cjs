// Match the 1.47 s stance on a reproducible 60 Hz timeline. No pose or camera
// overrides. The browser runs Blacktop's own animation callback and inputs.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
  await p.addInitScript(()=>{
   let callbacks=[],now=0
   Object.defineProperty(performance,'now',{value:()=>now})
   window.requestAnimationFrame=f=>callbacks.push(f)
   window.sampleTick=n=>{const q=callbacks;callbacks=[];now=n*1000/60;q.forEach(f=>f(now))}
  })
  await p.goto(pathToFileURL(path.join(__dirname,'Blacktop.html')).href+'#test')
  await p.evaluate(()=>document.fonts.ready)
  const first=await p.evaluate(()=>{
   document.getElementById('target').click()
   document.getElementById('play').click()
   window.observe=n=>{
    sampleTick(n)
    const {game,view,tv}=courtQA
    if(game.mode!=='live'||game.side!==0||view.zone!==0)throw Error('Unexpected possession')
    const v=tv.camera.position.clone()
    const project=point=>{
     v.copy(point).project(tv.camera)
     return [(v.x+1)*480,(1-v.y)*270].map(Math.round)
    }
    const actors=tv.players.map(({root})=>Object.fromEntries(
     ['shoe1','shoe-1','shoulder1','shoulder-1','head'].map(name=>[name,project(root.getObjectByName(name).getWorldPosition(v.clone()))])))
    return {tick:n,ball:project(view.ball),height:view.ball.y,rim:project({x:0,y:3.05,z:0}),actors}
   }
   return Array.from({length:89},(_,i)=>observe(i))
  })
  const pose=first.at(-1)
  const screenshot=await p.screenshot({quality:96,type:'jpeg'})
  const rest=await p.evaluate(()=>Array.from({length:85},(_,i)=>observe(i+89)))
  const samples=[...first,...rest]
  const contacts=[]
  for(let i=1;i<samples.length-1;i++){
   const h=samples[i].height
   // A held 40 Hz pose can span adjacent display samples. Require a rise
   // above 24 cm between dribble minima to count consecutive bounces.
   if(h<.24){
    if(samples[i-1].height>=.24)contacts.push(i)
    else if(contacts.length&&h<samples[contacts.at(-1)].height)contacts[contacts.length-1]=i
   }
   assert(h>=.122,'Dribble under floor')
  }
  assert(contacts.length>=4,'Fewer than four dribble minima')
  // Same 60 Hz input timeline and pose from the archived rear-camera build.
  // Test the actual rear view independently of the low sideline art study.
  const [seven,check]=pose.actors
  const marks=[
   ['Ball',[417,375],pose.ball,24],
   ['Rim',[247,81],pose.rim,4],
   ['Seven head',[471,261],seven.head,28],
   ['Seven left',[590,436],seven['shoe-1'],32],
   ['Seven right',[426,465],seven.shoe1,32],
   ['Check head',[421,230],check.head,24],
   ['Check left',[361,402],check['shoe-1'],24],
   ['Check right',[463,370],check.shoe1,24]
  ]
  for(const [label,goal,actual,tolerance] of marks)
   assert(actual.every((n,i)=>Math.abs(n-goal[i])<=tolerance),label+' moved from '+goal+' to '+actual)
  assert(seven.head[1]>check.head[1] && seven.head[0]>check.head[0],'Lost rear composition')
  console.log(JSON.stringify({pose,contacts,baseline:'the rear-camera baseline'}))
  if(process.argv.includes('--capture'))fs.writeFileSync(path.join(__dirname,'takes/rear-check.jpg'),screenshot)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
