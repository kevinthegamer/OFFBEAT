// Capture an uninterrupted first-to-five game. Use the browser compositor so the
// recording includes the DOM scoreboard and the typed answers as well as WebGL.
const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const assert=require('node:assert/strict')
;(async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'blacktop-game-'))
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[],frames=[],markers={}
 const features=process.argv.includes('--features')
 const turnover=process.argv.includes('--turnover')
 assert(!(features&&turnover))
 const mark=title=>{markers[title]=+(Date.now()/1000-frames[0].t).toFixed(3)}
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 try{
  await p.addInitScript(()=>{
   // Duplicate only this page's synthesized game mix, no microphone or system audio.
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(...args){
    if(args[0]===this.context.destination&&!window.channel){
     const dest=this.context.createMediaStreamDestination()
     connect.call(this,dest)
     const writer=new MediaRecorder(dest.stream)
     const start=Date.now()/1000,buf=[]
     writer.ondataavailable=e=>buf.push(e.data)
     writer.start()
     window.channel=()=>new Promise(resolve=>{
      writer.onstop=async()=>{
       const bytes=new Uint8Array(await new Blob(buf).arrayBuffer())
       let s=''
       for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
       resolve({start,audio:btoa(s)})
      }
      writer.stop()
     })
    }
    return connect.apply(this,args)
   }
  })
  await p.goto(pathToFileURL(path.resolve(__dirname,'Blacktop.html')).href+'#test')
  await p.waitForSelector('#play')
  const wait=t=>p.waitForTimeout(t)
  const snap=async name=>p.screenshot({path:path.join(__dirname,'proof/game-'+name+'.jpg'),quality:96})
  const k=p.keyboard
  const until=(condition,arg)=>p.waitForFunction(condition,arg,{timeout:12000})
  const liveAt=(side,t)=>until(([side,t])=>{
   const g=courtQA.game
   return g.mode==='live'&&g.side===side&&g.elapsed>=t
  },[side,t])
  const move=async(key,reached)=>{
   await k.down(key)
   try{await until(reached)}finally{await k.up(key)}
  }
  const showZone=async(name,zone)=>{
   // Let the player coast to a stop and hold the cut for a beat.
   await until(()=>courtQA.game.o.vx===0&&courtQA.game.o.vz===0)
   await liveAt(0,await p.evaluate(()=>courtQA.game.elapsed+.45))
   assert.equal(await p.evaluate(()=>courtQA.view.zone),zone,name)
   await snap(name)
  }
  fs.mkdirSync(path.join(__dirname,'takes'),{recursive:true})
  const session=await p.context().newCDPSession(p)
  session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
   session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
   const name=frames.length+'.jpg'
   fs.writeFileSync(path.join(dir,name),Buffer.from(data,'base64'))
   frames.push({name,t:metadata.timestamp})
  })
  const answer=async()=>{
   await p.waitForSelector('#answer',{timeout:12000})
   const [move,a]=await p.evaluate(()=>[courtQA.game.attempt.move,courtQA.game.attempt.q.answer])
   console.log(move,a)
   await wait(890)
   await p.locator('#answer').pressSequentially(a,{delay:68})
   await wait(190)
   await p.press('#answer','Enter')
  }
  // Reproducible deal only. Movement and scoring use unmodified keyboard events.
  await p.evaluate(()=>{let seed=503;courtQA.game.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
  await wait(440)
  if(!features&&!turnover)await snap('cover')
  await session.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:1280,maxHeight:720,everyNthFrame:1})
  if(turnover){
   await wait(850)
   await p.click('#play')
   await liveAt(0,.71)
   await k.press('Space')
   await p.waitForSelector('#answer')
   // The seeded first question is Red. Send a genuine wrong answer.
   assert.equal(await p.evaluate(()=>courtQA.game.attempt.q.answer),'Red')
   await wait(1200)
   await p.locator('#answer').pressSequentially('Blue',{delay:135})
   await wait(280)
   await k.press('Enter')
   await liveAt(1,.15)
   await k.down('w')
   await liveAt(1,.7)
   await k.press('x')
   await until(()=>courtQA.game.mode==='quiz')
   await k.up('w')
   assert.equal(await p.evaluate(()=>courtQA.game.attempt.type),'steal')
   await answer()
   await until(()=>courtQA.game.mode==='dead')
   await wait(500)
   assert.equal(await p.evaluate(()=>courtQA.game.label),'Stolen')
   await snap('steal')
   await liveAt(0,.52)
   await k.down('a');await liveAt(0,2.1);await k.up('a')
   await liveAt(0,4.8)
   await k.down('d');await liveAt(0,6.2);await k.up('d')
   await liveAt(0,10.8)
   await until(()=>courtQA.game.mode==='dead')
   await wait(1100)
   await liveAt(1,.60)
  }else if(features){
   await wait(400)
   await require('./feature-run.cjs')({p,k,liveAt,until,answer,wait,snap,mark})
  }else{
  await wait(890);await p.click('#target');await wait(410);await p.click('#play')
  await liveAt(0,1.46);await snap('court')
  await k.down('Shift');await k.down('w');await k.press('x')
  await until(()=>courtQA.game.mode==='quiz')
  await k.up('w');await k.up('Shift')
  await answer()

  // Keep the hands up while shuffling across the drive and closing on the shot.
  await liveAt(1,.74)
  await k.down('Space')
  await liveAt(1,1.2);await k.down('w')
  await liveAt(1,1.34)
  await snap('defense')
  await liveAt(1,1.85);await k.up('w')
  await k.down('a');await liveAt(1,2.2);await k.up('a')
  await liveAt(1,2.7)
  await move('w',()=>courtQA.game.mode==='quiz')
  await k.up('Space')
  await answer()
  await until(()=>courtQA.view.mode==='finish'&&courtQA.view.actors[1].shot>=.4)
  assert.equal(await p.evaluate(()=>courtQA.tv.players[0].root.getObjectByName('torso').visible),false)
  await snap('contest')

  // Cross both cut lines using only movement, then step in for the wing three.
  await liveAt(0,1.34)
  assert.equal(await p.evaluate(()=>courtQA.view.zone),0)
  await move('a',()=>courtQA.game.o.x<=-3.8)
  await showZone('left',-1)
  await move('d',()=>courtQA.game.o.x>=-.4)
  await showZone('return',0)
  await move('d',()=>courtQA.game.o.x>=5.35)
  await move('w',()=>courtQA.game.o.z<=4.95)
  await showZone('wing',1)
  assert.equal(await p.evaluate(()=>courtQA.game.value),3)
  await k.press('Space');await answer()
  await until(()=>courtQA.game.mode==='over')
  await wait(500)
  await snap('final')
  await wait(1150)
  }
  await session.send('Page.stopScreencast')
  const lastFrame=Date.now()/1000
  const mix=await p.evaluate(()=>channel())
  const outcome=await p.evaluate(()=>({score:courtQA.game.score,plays:courtQA.game.log}))
  console.log(JSON.stringify(outcome))
  assert.deepEqual(errors,[])
  if(turnover){
   assert.deepEqual(outcome.score,[0,0])
   assert.deepEqual(outcome.plays.map(p=>p.label),['Miss','Stolen','Clock'])
  }else if(features){
   assert.equal(outcome.score[0],12)
   fs.writeFileSync(path.join(__dirname,'takes/chapters.json'),JSON.stringify(markers,null,2))
  }else{
  assert.deepEqual(outcome.score,[5,0])
  assert.equal(outcome.plays[0].move,'Dunk');assert.equal(outcome.plays[2].move,'Three')
  }
  const list=frames.map(({name,t},i)=>"file '"+name+"'\noption framerate 1000\nduration "+Math.max(.001,(frames[i+1]?.t??lastFrame)-t)).join('\n')
  fs.writeFileSync(path.join(dir,'timeline'),list+"\nfile '"+frames.at(-1).name+"'\noption framerate 1000\n")
  fs.writeFileSync(path.join(dir,'sound.webm'),Buffer.from(mix.audio,'base64'))
  const offset=mix.start-frames[0].t
  console.log(frames.length,'frames, audio offset',offset)
  // AudioContext starts on Play. The feature route first cycles through five rivals.
  if(features){
   const intro=markers['Shot 1']-offset
   assert(intro>0&&intro<1.5,'sound did not start just before the first shot')
  }else assert(offset>0&&offset<5)
  execFileSync('ffmpeg',['-y','-loglevel','error','-f','concat','-safe','0','-i','timeline','-itsoffset',String(offset),'-i','sound.webm',
   '-vf','fps=60,format=yuv420p','-c:v','libx264','-preset','fast','-crf','22','-c:a','aac','-b:a','128k','-movflags','+faststart',
   path.join(__dirname,turnover?'proof/turnover.mp4':features?'takes/features.mp4':'proof/blacktop.mp4')],{cwd:dir})
 }finally{await b.close();fs.rmSync(dir,{recursive:true,force:true})}
})().catch(e=>{console.error(e);process.exitCode=1})
