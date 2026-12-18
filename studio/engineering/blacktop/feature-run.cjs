// Real event route for the broadcast reel. Read the answer through the QA
// surface, but use normal keys for shooting, defending, typing and replay.
const assert=require('node:assert/strict')
module.exports=async function features({p,k,liveAt,until,answer,wait,snap,mark}){
 const quiz=()=>until(()=>courtQA.game.mode==='quiz')
 const dead=()=>until(()=>courtQA.game.mode==='dead')
 const enter=async()=>{await dead();await wait(940);await k.press('Enter')}
 mark('Rivals')
 for(let i=0;i<5;i++){await wait(845);await k.press('ArrowRight')}
 await wait(825);await p.click('#play')
 for(let i=0;i<4;i++){
  await liveAt(0,.43)
  mark('Shot '+(i+1))
  await k.press('Space')
  await answer()
  await dead()
  const score=await p.evaluate(()=>courtQA.game.score[0])
  assert.equal(score,(i+1)*3)
  if(i===2){
   await p.waitForSelector('body.desk #printer:visible',{timeout:4800})
   mark('Script Machine')
   await wait(1230)
   await snap('script')
   assert.match(await p.locator('#printer p').innerText(),/email you the ball/)
  }else if(i!==3)await enter()
  if(i===3)break
  await liveAt(1,.12)
  mark('Defense '+(i+1))
  await k.down('Space')
  await quiz()
  await k.up('Space')
  mark('Question '+(i+1))
  await answer()
  await enter()
 }
 await until(()=>courtQA.game.mode==='over')
 mark('Final')
 await wait(900)
 await p.click('#watch')
 await p.waitForSelector('#replay')
 mark('Replay')
 await p.waitForSelector('#replay',{state:'hidden',timeout:9500})
 await wait(380)
}
