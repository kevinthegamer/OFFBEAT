// Capture the shipped compositor and the game's own Web Audio mix. Fixed deals
// only. Rival selection, offense, passing and defensive footwork use normal input.
const {chromium}=require('playwright')
const {spawn,execFileSync}=require('node:child_process')
const {once}=require('node:events')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const fps=60, output=path.join(__dirname,'proof/creators.mp4')
const sheet=path.join(__dirname,'takes/creators-sheet.jpg')
for(const file of [output,sheet])require('node:fs').mkdirSync(path.dirname(file),{recursive:true})
const frames=[], clips=[], stills=[]
const rivals=[
  {name:'Dash',seed:3,keys:[[.2,'s'],[.5,'d'],[.8,'-d'],[1.8,'-s']]},
  {name:'Mirror',seed:3,keys:[[1.05,'d'],[1.65,'-d']]},
  {name:'Fuse',seed:12,keys:[[.4,'s'],[.5,'a'],[.607,'-a'],[2.1,'-s']]},
  {name:'Rewind',seed:5,keys:[[2.1,'s'],[2.1,'a'],[2.56,'-s'],[3.03,'-a']]}
]
// Tap the existing final mixer output. No microphone, system sound or extra music.
function recordMix(){
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(...args){
    if(args[0]===this.context.destination && !window.finishMix){
      const dest=this.context.createMediaStreamDestination()
      connect.call(this,dest)
      const writer=new MediaRecorder(dest.stream),data=[]
      writer.ondataavailable=e=>data.push(e.data)
      const start=Date.now()/1000
      writer.start()
      window.finishMix=()=>new Promise(resolve=>{
        writer.onstop=async()=>{
          const bytes=new Uint8Array(await new Blob(data).arrayBuffer())
          let s=''
          for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384))
          resolve({audio:btoa(s),start})
        }
        writer.stop()
      })
    }
    return connect.apply(this,args)
  }
}
async function shoot(){
  const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
  try{
    const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
    p.setDefaultTimeout(12500)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    await p.addInitScript(recordMix)
    await p.goto(pathToFileURL(path.join(__dirname,'Blacktop.html')).href+'#test')
    await p.waitForSelector('#play')
    await p.evaluate(()=>document.fonts.ready)
    const k=p.keyboard, session=await p.context().newCDPSession(p)
    session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
      session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
      frames.push({t:metadata.timestamp,jpeg:Buffer.from(data,'base64')})
    })
    const at=async (side,mode,t=0)=> (await p.waitForFunction(([side,mode,t])=>{
      const g=courtQA.game
      if(g.side===side && g.mode===mode && (mode==='live'?g.elapsed:g.age)>=t)return Date.now()/1000
    },[side,mode,t])).jsonValue()
    const mark=()=>p.evaluate(()=>Date.now()/1000)
    await k.press('m');await k.press('m')
    await session.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:1280,maxHeight:720,everyNthFrame:1})
    for(const {name,seed,keys} of rivals){
      await p.waitForSelector('#play')
      await k.press('ArrowRight')
      await p.waitForTimeout(300)
      assert.equal(await p.textContent('#rivalName'),name)
      const title=await mark()
      await p.waitForTimeout(1090)
      clips.push([title,await mark()])
      // Same linear congruential deal generator as record-game.cjs.
      await p.evaluate(seed=>{courtQA.game.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)},seed)
      await p.click('#play')
      await at(0,'live',.15)
      await k.press('Space')
      await p.click('#pass')
      await at(0,'dead',.62)
      await k.press('Enter')
      const live=await at(1,'live')
      const held=new Set()
      for (const [time,code] of keys){
        await p.waitForFunction(time=>courtQA.game.mode!=='live'||courtQA.game.elapsed>=time,time)
        if(await p.evaluate(()=>courtQA.game.mode==='quiz'))break
        if(code.startsWith('-')){await k.up(code.slice(1));held.delete(code.slice(1))}
        else {await k.down(code);held.add(code)}
      }
      await p.waitForFunction(()=>courtQA.game.mode==='quiz')
      const quiz=await mark()
      for(const code of held)await k.up(code)
      assert(await p.evaluate(()=>courtQA.game.attempt.cpuKnows))
      clips.push([live+.065,quiz-.08])
      await p.click('#pass')
      const release=await at(1,'finish',.30)
      const dead=await at(1,'dead')
      await at(1,'dead',.97)
      const evidence=await p.evaluate(()=>{
        const {game:g,tv,view}=courtQA, root=tv.players[1].root
        const hands=[-1,1].map(side=>{
          const h=root.getObjectByName('hand'+side)
          const ndc=h.position.clone().setFromMatrixPosition(h.matrixWorld).project(tv.camera)
          return {xyz:h.position.toArray().map(n=>+n.toFixed(2)),ndc:ndc.toArray().map(n=>+n.toFixed(3))}
        })
        return {score:g.score,move:g.attempt.move,hud:document.querySelector('#cpuName').textContent,
          scene:root.name,active:root.visible&&g.label==='Bucket'&&view.actors[1].reaction>0&&!view.actors[1].guard&&!view.actors[1].hasBall,
          pov:!tv.players[0].root.getObjectByName('torso').visible,hands}
      })
      console.log(name,JSON.stringify(evidence))
      assert(evidence.active && evidence.pov && evidence.hud===name.toUpperCase() && evidence.scene===name)
      assert(evidence.score[1]>=2 && evidence.score[0]===0)
      assert(evidence.hands.every(h=>h.ndc.every(n=>Math.abs(n)<=1)))
      const [left,right]=evidence.hands.map(h=>h.xyz)
      if(name==='Dash')assert(left[1]>1.25&&right[1]>1.4&&Math.abs(left[0]-right[0])<.25)
      if(name==='Mirror')assert(left[1]>1.6&&right[1]>1.6)
      if(name==='Fuse')assert(left[1]>1.8&&right[1]>1.5)
      if(name==='Rewind')assert(left[1]<1.15&&right[1]>1.3)
      const end=await at(1,'dead',1.94)
      clips.push([release,end])
      stills.push(title+.54,live+(quiz-live)*.61,release+.29,dead+1.04)
      await k.press('Escape')
      await p.click('#exit')
    }
    await p.waitForTimeout(320)
    await session.send('Page.stopScreencast')
    assert.deepEqual(errors,[])
    return await p.evaluate(()=>finishMix())
  }finally{await b.close()}
}
async function edit(mix){
  const filters=[],samples=[],indices=[]
  let j=0
  for(const [i,[start,end]] of clips.entries()){
    const n=Math.round((end-start)*fps), duration=n/fps
    const offset=start-mix.start
    assert(offset>=0 && duration>.5)
    filters.push('[1:a]atrim=start='+offset+':duration='+duration+',asetpts=PTS-STARTPTS,afade=t=in:d=0.022,afade=t=out:st='+(duration-.035)+':d=0.035[a'+i+']')
    for(const t of stills)if(t>=start&&t<end)indices.push(samples.length+Math.round((t-start)*fps))
    const old=j
    for(let f=0;f<n;f++){
      const at=start+f/fps
      while(j+1<frames.length&&frames[j+1].t<=at)j++
      samples.push(frames[j].jpeg)
    }
    console.log('cut',i+1,duration.toFixed(2),'s',frames.slice(old,j+1).filter(f=>f.t>=start).length,'source frames')
  }
  assert.equal(indices.length,16)
  filters.push(clips.map((_,i)=>'[a'+i+']').join('')+'concat=n='+clips.length+':v=0:a=1[mix]')
  const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','pipe:0','-f','webm','-i','pipe:3',
    '-filter_complex',filters.join(';'),'-map','0:v:0','-map','[mix]','-c:v','libx264','-preset','fast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',output],{stdio:['pipe','ignore','inherit','pipe']})
  const done=once(ff,'close')
  ff.stdio[3].end(Buffer.from(mix.audio,'base64'))
  for(const jpeg of samples)if(!ff.stdin.write(jpeg))await once(ff.stdin,'drain')
  ff.stdin.end()
  assert.equal((await done)[0],0)
  execFileSync('ffmpeg',['-v','error','-xerror','-i',output,'-f','null','-'])
  execFileSync('ffmpeg',['-v','error','-y','-i',output,'-vf',"select='"+indices.map(n=>'eq(n,'+n+')').join('+')+"',scale=424:238,tile=4x4:padding=4:color=black",'-frames:v','1','-q:v','2',sheet])
  console.log(execFileSync('ffprobe',['-v','error','-show_entries','stream=codec_name,width,height,avg_frame_rate,duration,nb_frames','-of','compact',output],{encoding:'utf8'}))
}
shoot().then(edit).catch(e=>{console.error(e);process.exitCode=1})
