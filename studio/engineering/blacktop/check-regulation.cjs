// Run the shipped offline game at its default target. Read the test API for
// observations and trivia answers only. All play goes through the keyboard.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const assert=require('node:assert/strict')

;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
  await page.goto(pathToFileURL(path.join(__dirname,'Blacktop.html')).href+'#test')
  const keys=page.keyboard
  const live=async side=>{
   await page.waitForFunction(side=>courtQA.game.mode==='live'&&courtQA.game.side===side,side)
   assert.equal(await page.textContent('#role'),side?'DEFENSE':'OFFENSE')
  }
  const fresh=async()=>{
   await live(0)
   assert.equal(await page.textContent('#goal'),'FIRST TO 11')
   assert.equal(await page.textContent('#seconds'),'14')
   assert.deepEqual(await page.evaluate(()=>{
    const {target,score,log,prompts,style}=courtQA.game
    return {target,score,plays:log.length,prompts,style}
   }),{target:11,score:[0,0],plays:0,prompts:0,style:0})
  }
  const answer=async(correct=true)=>{
   await page.waitForSelector('#answer')
   assert(await page.locator('#answer').evaluate(el=>el===document.activeElement))
   const text=correct?await page.evaluate(()=>courtQA.game.attempt.q.answer):'wronganswer999'
   await keys.type(text)
   await keys.press('Enter')
   await page.waitForFunction(()=>courtQA.game.mode==='finish')
   assert.equal(await page.evaluate(()=>courtQA.game.result.correct),correct)
  }
  let points=0,plays=0
  const checkPlay=async(side,earned,correct)=>{
   await page.waitForFunction(n=>courtQA.game.log.length>n,plays)
   const {last,score}=await page.evaluate(()=>({last:courtQA.game.log.at(-1),score:courtQA.game.score}))
   assert.deepEqual([last.side,last.points,last.correct],[side,earned,correct])
   points+=earned
   assert.deepEqual(score,[points,0])
   console.log(++plays,side?'Defense':'Offense',last.label,score.join('-'))
   return last
  }
  const defend=async()=>{
   await live(1)
   await keys.down('Space')
   await page.waitForFunction(()=>courtQA.game.d.contest>.5)
   await page.waitForSelector('#answer')
   await keys.up('Space')
   await answer()
   await checkPlay(1,0,true)
   await live(0)
  }

  await page.waitForSelector('#play')
  assert.equal(await page.textContent('#target'),'First to 11')
  await keys.press('Enter')
  await fresh()
  await keys.press('Space')
  await answer(false)
  assert.equal((await checkPlay(0,0,false)).label,'Miss')
  assert.equal(await page.textContent('#reason'),'Off target')
  await defend()

  // Let the entire shot clock run out without opening a trivia question.
  assert.equal(await page.textContent('#seconds'),'14')
  assert.equal((await checkPlay(0,0,false)).label,'Clock')
  assert.equal(await page.evaluate(()=>courtQA.game.clock),0)
  assert.equal(await page.textContent('#bucket'),'Shot clock')
  assert.equal(await page.textContent('#reason'),'Turnover')
  await defend()

  for(const value of [3,3,3,2]){
   if(value===2){
    await keys.down('w')
    await page.waitForFunction(()=>courtQA.game.o.z<6.4)
    await keys.up('w')
   }
   await keys.press('Space')
   await answer()
   assert.equal((await checkPlay(0,value,true)).label,'Bucket')
   if(points<11)await defend()
  }
  await page.waitForSelector('#heading')
  assert.equal(await page.textContent('#heading'),'You win')
  assert.match(await page.textContent('#eyebrow'),/11\s+–\s+0$/)
  assert.equal(await page.textContent('#resume'),'Run it back')
  await keys.press('Enter')
  await fresh()
  assert.deepEqual(errors,[])
  console.log('Default first-to-11 win, keyboard rematch and clean reset passed')
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
