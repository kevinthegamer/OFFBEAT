// Exercise a real three-shot streak. Neither the score nor a renderer flag is injected.
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
;(async()=>{
 fs.mkdirSync('takes',{recursive:true})
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const errors=[]
  await Promise.all([[1280,720],[390,844],[844,390]].map(async ([width,height])=>{
   const touch=width!==1280
   const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,offline:true})
   p.setDefaultTimeout(7500)
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.join(__dirname,'Blacktop.html')).href+'#test')
   const tap=id=>touch?p.tap(id):p.click(id)
   await tap('#practice')
   for(let i=0;i<3;i++){
    await p.waitForFunction(()=>courtQA.game.mode==='live')
    if(touch)await tap('#shoot')
    else await p.keyboard.press('Space')
    const guess=await p.waitForFunction(()=>courtQA.game.mode==='quiz'&&courtQA.game.attempt.q.answer)
    await p.fill('#answer',await guess.jsonValue())
    await p.press('#answer','Enter')
    await p.waitForFunction(()=>courtQA.game.mode==='dead')
    if(i<2){
     await p.waitForFunction(()=>courtQA.game.age>.65)
     assert.equal(await p.locator('body.desk').count(),0)
     await tap('#next')
    }
   }
   await p.waitForSelector('body.desk #printer:visible')
   assert.match(await p.locator('#printer p').innerText(),/email/)
   const bounds=await p.locator('#printer').boundingBox()
   assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=width&&bounds.y+bounds.height<height)
   for(const t of [.9,1.79,2.6]){
    await p.waitForFunction(t=>courtQA.game.age>=t,t)
    await p.screenshot({path:'takes/desk-'+width+'-'+t+'.jpg',quality:92})
   }
   await p.waitForFunction(()=>courtQA.game.mode==='live')
   assert.equal(await p.locator('body.desk').count(),0)
   assert(await p.evaluate(()=>courtQA.tv.scene.getObjectByName('scriptDesk')?.visible===false))
   console.log(width,'ref appeared once, printed and cleared on reset')
   await p.close()
  }))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
