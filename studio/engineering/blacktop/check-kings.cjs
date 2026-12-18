// King's Court browser check. Plays real Match transitions through the UI:
// keyboard shots/contests, typed answers, Enter to advance, panel buttons between rungs.
// Reads the current clue's answer the same way check-match.cjs does; never writes game state.
// Usage: node build-game.cjs && node check-kings.cjs
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const url=pathToFileURL(path.join(__dirname,'Blacktop.html')).href+'#test'
const shots='takes/kings';fs.mkdirSync(shots,{recursive:true})
const names=['Check','Dash','Mirror','Fuse','Rewind']
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  // 1. Fit + toggle order on phone portrait, phone landscape and desktop.
  for(const [width,height] of [[390,844],[844,390],[1366,768]]){
   const p=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width!==1366})
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.route(/^https?:/,r=>{errors.push('network');return r.abort()})
   await p.goto(url);await p.waitForSelector('#home')
   const inside=async sel=>{const r=await p.locator(sel).boundingBox()
    assert(r&&r.x>=-2&&r.y>=-2&&r.x+r.width<=width+2&&r.y+r.height<=height+2,sel+' outside '+width+'x'+height+' '+JSON.stringify(r))}
   const seen=[await p.textContent('#target')]
   for(let i=0;i<3;i++){await p.tap('#target');seen.push(await p.textContent('#target'))
    for(const s of ['#target','#kingMode','#practice','#play','#rivals'])await inside(s)}
   assert.deepEqual(seen,['First to 11','First to 5','First to 21','First to 11'])
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth))
   await p.tap('#kingMode');await inside('#play');await inside('#help')
   assert.equal(await p.getAttribute('#kingMode','aria-pressed'),'true')
   assert(await p.isDisabled('#rivalNext'));assert.equal(await p.textContent('#rivalName'),'Check')
   await p.screenshot({path:shots+'/title-'+width+'.jpg',quality:85})
   await p.tap('#play')
   assert.deepEqual(await p.evaluate(()=>[courtQA.run.round,courtQA.game.target,courtQA.game.rivalId]),[0,5,'check'])
   await p.waitForFunction(()=>courtQA.game.elapsed>.5)
   await inside('#goal');assert.match(await p.textContent('#goal'),/1\/5/)
   await p.screenshot({path:shots+'/hud-'+width+'.jpg',quality:85})
   assert.deepEqual(errors,[]);await p.close()
  }
  // 2. Default path untouched: first click is 5, play is a normal match with no ladder.
  {
   const p=await browser.newPage({viewport:{width:1280,height:720}})
   await p.goto(url);await p.waitForSelector('#home')
   await p.click('#target');await p.click('#play')
   assert.deepEqual(await p.evaluate(()=>[courtQA.game.target,courtQA.run]),[5,null])
   await p.close()
  }
  // 3. Full ladder at desktop with keyboard: win Check, throw the Dash match, verify restart, then climb all five.
  const p=await browser.newPage({viewport:{width:1280,height:720}})
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url);await p.waitForSelector('#home')
  await p.click('#kingMode')
  await p.focus('#play');await p.keyboard.press('Enter')
  const k=p.keyboard,state=()=>p.evaluate(()=>{const g=courtQA.game;return{mode:g.mode,side:g.side,score:g.score.slice(),round:courtQA.run?.round,rival:g.rivalId,live:g.elapsed,
    answer:g.mode==='quiz'?String(g.attempt.q.answer):null,paused:!document.getElementById('overlay').hidden}})
  let holding=false,tested={pause:false,watch:false}
  async function playMatch(win){
   const start=await state()
   assert.deepEqual(start.score,[0,0],'fresh score each rung')
   for(const t0=Date.now();Date.now()-t0<180000;){
    const s=await state()
    if(s.mode==='over')break
    if(s.paused){await p.waitForTimeout(80);continue}
    const contest=s.mode==='live'&&s.side===1&&win
    if(contest!==holding){holding=contest;await(contest?k.down('Space'):k.up('Space'))}
    if(s.mode==='live'&&s.side===0&&s.live>.6)await k.press('Space')
    else if(s.mode==='quiz'){
     if(!tested.pause){tested.pause=true
      await k.press('Escape');await p.waitForSelector('#overlay:not([hidden])')
      assert.match(await p.textContent('#eyebrow'),/King's Court\s+\d\/5/);assert.match(await p.textContent('#ladder'),/▸/)
      await p.click('#resume');await p.waitForSelector('#answer')}
     await p.fill('#answer',win?s.answer:'zzzz');await p.press('#answer','Enter')
    }else if(s.mode==='dead')await k.press('Enter')
    await p.waitForTimeout(60)
   }
   if(holding){holding=false;await k.up('Space')}
   await p.waitForSelector('#overlay:not([hidden])')
   const s=await state();assert.equal(s.mode,'over')
   return {won:s.score[0]>s.score[1],round:s.round,heading:await p.textContent('#heading'),resume:await p.textContent('#resume')}
  }
  let climbs=0,lost=false
  for(let guard=0;guard<14&&climbs<5;guard++){
   const throwIt=!lost&&climbs===1
   const r=await playMatch(!throwIt)
   console.log('rung',r.round+1,names[r.round],r.won?'won':'lost','|',r.heading,'|',r.resume)
   if(!tested.watch&&await p.isVisible('#watch')){tested.watch=true
    await p.click('#watch');await p.waitForSelector('#replay:not([hidden])');await p.click('#close')
    await p.waitForSelector('#overlay:not([hidden])');assert.equal(await p.textContent('#heading'),r.heading)}
   if(r.won){
    climbs++
    if(climbs===5){assert.equal(r.heading,'Crowned');await p.screenshot({path:shots+'/crowned.jpg',quality:85});break}
    assert.equal(r.heading,'You beat '+names[r.round]);assert.equal(r.resume,'Face '+names[r.round+1]+' »')
   }else{
    lost=true;climbs=0
    assert.equal(r.heading,names[r.round]+' holds court');assert.equal(r.resume,'Restart from Check')
    await p.screenshot({path:shots+'/lost.jpg',quality:85})
   }
   await p.click('#resume')
   const n=await state()
   assert.deepEqual([n.round,n.rival,n.score],[climbs,names[climbs].toLowerCase(),[0,0]])
   assert.equal(await p.evaluate(()=>document.body.dataset.result),undefined,'no stale result')
  }
  assert.equal(climbs,5,'ladder crowned');assert(lost,'restart path exercised')
  // Exit returns to the title, clears the run and shows the first rival again.
  await p.click('#exit');await p.waitForSelector('#home:not([hidden])')
  assert.deepEqual(await p.evaluate(()=>[courtQA.run,courtQA.game.mode]),[null,'title'])
  assert.equal(await p.textContent('#rivalName'),'Check')
  assert.deepEqual(errors,[]);console.log('check-kings ok')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
