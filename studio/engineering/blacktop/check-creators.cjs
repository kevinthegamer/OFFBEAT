// Run after node build-game.cjs. Uses offline Chrome and real input events only.
// The #test surface is read solely to observe the match, scene and trivia answer.
const assert = require('node:assert/strict')
const {mkdirSync} = require('node:fs')
const path = require('node:path')
const {pathToFileURL} = require('node:url')
const {chromium} = require('playwright')
const gameURL = pathToFileURL(path.join(__dirname, 'Blacktop.html')).href + '#test'
const errors = new Set()
const evidence = path.join(__dirname, 'takes')
mkdirSync(evidence, {recursive:true})

async function check(browser, roster, width, height, rival) {
  const touch = width < 1000
  const page = await browser.newPage({viewport:{width,height}, offline:true, hasTouch:touch, isMobile:touch})
  page.setDefaultTimeout(15000)
  const key = code => page.keyboard.press(code)
  const click = selector => page.locator(selector)[touch ? 'tap' : 'click']()
  const snap = state => page.screenshot({path:path.join(evidence, `qa-${width}-${state}.jpg`),quality:90})
  const issue = text => errors.add(`${width}×${height} ${text}`)
  page.on('request', req => {if (/^https?:/.test(req.url())) issue(req.url())})
  page.on('pageerror', e => issue(e.message))
  page.on('console', msg => {if (msg.type() === 'error') issue(msg.text().slice(0,240))})
  const layout = async (state, selectors) => {
    const problems = await page.evaluate(selectors => {
      const boxes = [], problems = []
      for (const selector of selectors.split(' ')) {
        const node = document.querySelector(selector)
        if (!node || !node.getClientRects().length) continue
        const r = node.getBoundingClientRect()
        if (r.left < -1 || r.right > innerWidth+1 || r.bottom > innerHeight+1 || r.top < -1)
          problems.push(selector + ' clipped ' + [r.left,r.top,r.right,r.bottom].map(Math.round).join(','))
        for (const [name,b] of boxes) {
          const dx = Math.min(r.right,b.right)-Math.max(r.left,b.left)
          const dy = Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)
          if (dx > 4 && dy > 4) problems.push(selector+' overlaps '+name+' by '+Math.round(dx)+'×'+Math.round(dy))
        }
        boxes.push([selector,r])
      }
      return problems
    }, selectors)
    for (const msg of problems) issue(state + ' ' + msg)
  }
  const names = roster.map(r => r.name)
  async function verify(r, pov = false) {
    const state = await page.evaluate(names => {
      const {game,tv} = courtQA, {players,camera,scene,renderer} = tv
      const root = players[1].root
      // The reaction shot deliberately centers the scorer after a make.
      const subject = game.mode==='dead' && game.label==='Bucket' && !game.side ? players[0].root : root
      const torso = subject.getObjectByName('torso')
      const center = camera.position.clone().setFromMatrixPosition(torso.matrixWorld).project(camera)
      const gl = renderer.getContext()
      return {
        visible:scene.children.filter(x => names.includes(x.name) && x.visible).map(x => x.name),
        selected:[game.rival.id,tv.rival,root.name,document.querySelector('#cpuName').textContent],
        inFrame:torso.visible && Math.max(Math.abs(center.x),Math.abs(center.y),Math.abs(center.z)) < 1,
        pov:!players[0].root.getObjectByName('torso').visible,
        webgl:gl instanceof WebGL2RenderingContext && !gl.isContextLost() && renderer.info.render.calls > 0
      }
    }, names)
    assert.deepEqual(state, {visible:[r.name],selected:[r.id,r.id,r.name,r.name.toUpperCase()],inFrame:true,pov,webgl:true}, JSON.stringify(state))
  }
  const live = async side => {
    await page.waitForFunction(side => courtQA.game.mode==='live' && courtQA.game.side===side && courtQA.game.elapsed>.12, side)
    assert.equal(await page.textContent('#role'), side ? 'DEFENSE' : 'OFFENSE')
    assert.equal(await page.textContent('#goal'),'FIRST TO 5')
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    assert(await page.isVisible('#cpuName'))
    await verify(rival, !!side)
    await layout(side?'defense':'offense','#scoring #clock #brand nav #flash #read #keys #stick #cross #shoot')
  }
  const quiz = async (side, capture = true) => {
    await page.waitForFunction(()=>courtQA.game.mode==='quiz' && courtQA.game.quiz<29.6)
    await verify(rival,!!side)
    assert(await page.locator('#answer').evaluate(el=>el===document.activeElement))
    assert((await page.textContent('#cpu')).startsWith(rival.name+' '))
    assert(['race','open','even','reach','behind'].includes(await page.getAttribute('body','data-edge')))
    await layout('trivia','#scoring #trivia #brand nav')
    if (capture) await snap(side?'guard-quiz':'quiz')
    const answer = await page.evaluate(()=>courtQA.game.attempt.q.answer)
    await page.keyboard.insertText(String(answer))
    if (touch) await click('.entry button')
    else await key('Enter')
    await page.waitForFunction(()=>courtQA.game.mode==='finish')
    assert.equal(await page.evaluate(()=>courtQA.game.result.correct),true)
    if (side) await verify(rival,true)
  }
  const result = async (n, score, via, capture) => {
    await page.waitForFunction(n => courtQA.game.mode==='dead' && courtQA.game.log.length===n && courtQA.game.age>.85,n)
    await verify(rival,n===2)
    await layout('payoff','#scoring #payoff #printer #brand nav')
    assert(await page.isVisible('#next'))
    assert.equal(await page.textContent('#s0'),String(score[0]).padStart(2,'0'))
    assert.equal(await page.textContent('#s1'),String(score[1]).padStart(2,'0'))
    if (capture) await snap(capture)
    const read = () => page.evaluate(()=>[courtQA.game.score,courtQA.game.log.length])
    assert.deepEqual(await read(),[score,n])
    if (via==='Enter') await key('Enter')
    else await click('#next')
    // A successful early advance jumps the dead timer to within 200 ms of its end.
    const advanced = await page.evaluate(()=>courtQA.game.mode!=='dead'||courtQA.game.age>=1.91)
    assert(advanced,'Next did not advance the dead timer')
    await page.waitForFunction(()=>courtQA.game.mode!=='dead')
    assert.deepEqual(await read(),[score,n])
  }
  try {
    await page.goto(gameURL)
    await page.waitForSelector('#play')
    await page.evaluate(()=>document.fonts.ready)
    assert.equal(await page.evaluate(()=>navigator.onLine),false)
    let index = 0
    const menu = async (capture=false) => {
      const r = roster[index]
      await page.waitForFunction(name=>document.querySelector('#rivalName').textContent===name,r.name)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
      await verify(r)
      assert.equal(await page.textContent('#rivalTag'),r.tag)
      assert.equal(await page.textContent('#jersey'),r.number)
      const pips = await page.locator('#lineup i').evaluateAll(nodes=>nodes.map(n=>n.classList.contains('selected')))
      assert.deepEqual(pips, roster.map((_,i)=>i===index))
      for(const element of ['#jersey','#rivalName','#rivalTag','#lineup','#rivalPrev','#rivalNext']) assert(await page.isVisible(element),element)
      await layout('title '+r.name,'#brand nav #logo>svg .tag #rivals .actions .setup')
      await layout('title '+r.name,'#brand nav h1 #rivals .actions .setup')
      if (capture) await snap('menu')
    }
    const help = async r => {
      await click('#help')
      assert((await page.textContent('#copy')).includes(r.name))
      assert.equal(await page.textContent('#rivalStyle'),r.tendency)
      assert.equal(await page.textContent('#rivalWeak'),r.weakness)
      await click('#resume')
    }
    await menu()
    for (const dir of [1,-1]) {
      for (let i=0;i<roster.length;i++) {
        if (touch) await click(dir===1?'#rivalNext':'#rivalPrev')
        else await key(dir===1?'ArrowRight':'ArrowLeft')
        index=(index+dir+roster.length)%roster.length
        await menu(dir===1 && roster[index]===rival)
        if (!touch && dir===1) {
          await help(roster[index])
          await click('#play')
          await page.waitForSelector('#cpuName')
          await verify(roster[index])
          await click('#pause')
          await click('#exit')
          await page.waitForSelector('#play')
        }
      }
    }
    await click('#target')
    assert.equal(await page.textContent('#target'),'First to 5')
    while (roster[index]!==rival) {
      await click('#rivalNext')
      index=(index+1)%roster.length
      await menu()
    }
    await help(rival)
    if (touch) await click('#play')
    else {
      for(let i=0;i<12 && !(await page.locator('#play').evaluate(el=>el===document.activeElement));i++) await key('Tab')
      assert(await page.locator('#play').evaluate(el=>el===document.activeElement))
      await key('Enter')
    }
    await live(0)
    await snap('live')
    if (touch) await click('#shoot')
    else await key('Space')
    await quiz(0)
    await result(1,[3,0],'button','make')
    await live(1)
    await snap('guard')
    await quiz(1)
    await result(2,[3,0],touch?'button':'Enter','stop')
    await live(0)
    await click('#pause')
    await click('#watch')
    await page.waitForFunction(()=>!document.querySelector('#replay').hidden && !courtQA.tv.players[0].root.getObjectByName('torso').visible)
    await verify(rival,true)
    await snap('replay')
    assert.equal(await page.isVisible('#hud'),false)
    if (touch) await click('#close')
    else await page.waitForSelector('#resume')
    await click('#resume')
    await live(0)
    if (touch) await click('#shoot')
    else await key('Space')
    await quiz(0,false)
    await result(3,[6,0],touch?'button':'Enter','winner')
    await page.waitForSelector('#resume')
    await page.waitForTimeout(250)
    assert.equal(await page.textContent('#heading'),'You win')
    assert((await page.textContent('#copy')).includes(rival.name))
    assert.match(await page.textContent('#eyebrow'),/6\s+–\s+0/)
    await snap('final')
    if (touch) await click('#resume')
    else await key('Enter')
    await live(0)
    assert.deepEqual(await page.evaluate(()=>[courtQA.game.score,courtQA.game.log.length,courtQA.game.prompts]),[[0,0],0,0])
    await click('#pause')
    await click('#exit')
    await page.waitForSelector('#play')
    await menu()
    console.log(width,rival.name,'selector loops, first to 5, defensive replay, rematch and title return complete')
  } finally {await page.close()}
}

;(async()=>{
  const {roster}=await import('./roster.js')
  if(process.argv[2])assert(['mirror','rewind','dash','fuse'].includes(process.argv[2]),'Unknown creator')
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
  try {
    for (const [w,h,id] of [[1280,720,'mirror'],[390,844,'rewind'],[844,390,'dash'],[1024,768,'fuse']]) {
      if(process.argv[2] && process.argv[2]!==id) continue
      try {await check(browser,roster,w,h,roster.find(r=>r.id===id))}
      catch(e) {console.error(w,e);errors.add(w+' '+e.message)}
    }
  } finally {await browser.close()}
  assert.deepEqual([...errors],[])
  console.log('Offline creator QA passed')
})().catch(e=>{console.error(e);process.exitCode=1})
