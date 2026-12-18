// Offline comparison, linked stills, film playback and responsive layout.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {join}=require('node:path')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({offline:true})
  p.setDefaultTimeout(8000)
  const errors=[]
  p.on('pageerror',err=>errors.push(err.message))
  p.on('requestfailed',r=>{if(!r.url().includes('.mp4'))errors.push(r.url())})
  await p.goto(pathToFileURL(join(__dirname,'match-review.html')).href)
  await p.evaluate(()=>document.fonts.ready)
  for(const width of [320,390,768,1440]){
   await p.setViewportSize({width,height:width<400?800:900})
   await p.click('a[href="#film"]')
   await p.locator('.lineup img').evaluate(img=>img.decode())
   for(const mode of ['side','wipe']){
    await p.click('#'+mode)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+mode)
   }
   console.log('Layout',width)
  }
  for(const btn of await p.locator('#frames button').all()){
   await btn.click()
   assert.equal(await btn.getAttribute('aria-pressed'),'true')
   await p.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
  }
  // Before/after should pair the same phase of play in both builds.
  await p.click('#previous')
  assert.equal(await p.getAttribute('#previous','aria-pressed'),'true')
  const shots=await p.locator('#frames button').all()
  assert.equal(shots.length,10)
  for (const btn of shots) {
   await btn.click()
   const shot=await p.getAttribute('#shot','src')
   assert.match(shot,/^proof\/game-[a-z]+\.jpg$/)
   assert.equal(await p.getAttribute('#art','src'),shot.replace('proof/','proof/previous/'))
   await p.evaluate(()=>Promise.all([...document.querySelectorAll('#compare img')].map(img=>img.decode())))
  }
  await p.click('#target')
  for(const ref of ['solo','pair']){
   await p.selectOption('#reference',ref)
   await p.locator('#art').evaluate(img=>img.decode())
  }
  await p.focus('#divider')
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.inputValue('#divider'),'51')
  await p.focus('#sample')
  await p.keyboard.press('Home')
  for(let i=0;i<24;i++){
   if(i>0)await p.keyboard.press('ArrowRight')
   assert.equal(await p.inputValue('#sample'),String(i+1))
   const aligned=await p.evaluate(i=>[...document.querySelectorAll('.moment img')].every(el=>{
    const a=el.parentNode.getBoundingClientRect(),b=el.getBoundingClientRect()
    return Math.abs((a.x-b.x)/a.width-i%4)<.001&&Math.abs((a.y-b.y)/a.height-Math.floor(i/4))<.001
   }),i)
   assert(aligned,'Matched drive frame '+(i+1))
  }
  await p.click('#stepBack')
  assert.equal(await p.inputValue('#sample'),'23')
  console.log('Verified 24 synchronized samples')
  const points=p.locator('#point option')
  assert.equal(await points.count(),15)
  for(let i=0;i<15;i++){
   await p.selectOption('#point',String(i))
   assert.equal(await p.locator('#alignment circle').count(),2)
   assert.match(await p.textContent('#delta'),/aligned|%/)
   assert.equal(await p.locator('#delta').evaluate(el=>el.classList.contains('out')),(await points.nth(i).innerText()).includes('outside'))
  }
  console.log('Verified 15 alignment guides')
  const cast=p.locator('#cast button')
  assert.equal(await cast.count(),6)
  for(const btn of await cast.all()){
   await btn.click()
   assert.equal(await btn.getAttribute('aria-pressed'),'true')
   const sheet=await p.locator('#model').evaluate(async el=>{
    await el.decode()
    return [el.naturalWidth,el.naturalHeight,el.src===el.parentElement.href]
   })
   assert.deepEqual(sheet,[3200,2240,true])
  }
  const chapters=require('./proof/showcase.json')
  const jumps=p.locator('#chapters button')
  assert.equal(await jumps.count(),chapters.length)
  assert(chapters.length>=5)
  await p.locator('#showcase').evaluate(el=>el.muted=true)
  for(const [i,c] of chapters.entries()){
   const btn=jumps.nth(i)
   assert((await btn.textContent()).includes(c.title))
   await btn.focus()
   await p.keyboard.press('Enter')
   await p.waitForFunction(t=>{
    const el=document.querySelector('#showcase')
    return !el.seeking&&!el.paused&&el.currentTime>=t-.02&&el.currentTime<t+.8
   },c.time)
   await p.locator('#showcase').evaluate(el=>el.pause())
  }
  console.log('Decoded six character sheets and verified',chapters.length,'chapter jumps')
  const films=p.locator('video')
  assert.equal(await films.count(),6)
  for(const [index,v] of (await films.all()).entries()){
   await v.evaluate(async tag=>{tag.muted=true;await tag.play()})
   await p.waitForFunction(i=>document.querySelectorAll('video')[i].currentTime>.1,index)
   assert.equal(await p.evaluate(()=>[...document.querySelectorAll('video')].filter(v=>!v.paused).length),1)
   console.log('Decoded',await v.getAttribute('src'))
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
