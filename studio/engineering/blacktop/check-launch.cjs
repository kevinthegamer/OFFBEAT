// node check-launch.cjs [chromium|firefox|webkit] [desktop|mobile|landscape]
// Use only the release page and normal controls. No test URL or game state access.
const assert = require('node:assert/strict')
const {readFileSync, readdirSync} = require('node:fs')
const {createServer} = require('node:http')
const {join, sep} = require('node:path')
const {chromium, firefox, webkit} = require('playwright')
const [, , engine = 'chromium', device] = process.argv
const sizes = {desktop: [1280, 720], mobile: [390, 844], landscape: [844, 390]}

// Build a local answer key for the visible prompts. Drawing the first unused
// card repeatedly walks each pool without touching the browser's random source.
async function answerKey() {
  const {deck} = await import('./trivia.js')
  const answers = new Map()
  for (const [level, turn] of [[0, 1], [1, 2], [2, 3], [1, 4]]) {
    const draw = deck(() => 0)
    while (true) {
      const {clue, answer} = draw(level, turn)
      if (answers.has(clue)) break
      answers.set(clue, answer)
    }
  }
  return answers
}

async function play(browser, url, device, answers) {
  const [width, height] = sizes[device]
  const touch = device !== 'desktop'
  const page = await browser.newPage({
    viewport: {width, height}, hasTouch: touch, isMobile: touch && engine !== 'firefox'
  })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()) })
  page.on('response', res => {
    if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
  })
  await page.route(/^https?:/, route => {
    const request = route.request().url()
    if (new URL(request).origin === new URL(url).origin) return route.continue()
    errors.push('Off-origin request: ' + request)
    return route.abort()
  })
  const activate = selector => touch ? page.tap(selector) : page.press(selector, 'Enter')
  const score = () => page.locator('#s0, #s1').allTextContents()
  await page.goto(url)
  assert.deepEqual(errors, [])
  await page.waitForSelector('#home')
  assert.equal(await page.locator('.setup, #target, #kingMode, #practice').count(), 0)
  assert.match(await page.textContent('#play'), /^Play solo\b/i)
  await activate('#play')
  await page.waitForSelector('#goal')
  assert.equal(await page.textContent('#goal'), 'FIRST TO 5')
  assert.deepEqual(await score(), ['00', '00'])

  // Two threes with one defensive stop in between.
  for (const [role, points] of [['OFFENSE', '03'], ['DEFENSE', '03'], ['OFFENSE', '06']]) {
    await page.waitForSelector('#clock')
    assert.equal(await page.textContent('#role'), role)
    if (touch) await page.tap('#shoot')
    else await page.keyboard.down('Space')
    await page.waitForSelector('#answer')
    if (!touch) await page.keyboard.up('Space')
    const clue = await page.textContent('#question')
    assert(answers.has(clue), 'Unknown prompt: ' + clue)
    if (touch) {
      await page.fill('#answer', answers.get(clue))
      await page.tap('.entry button')
    } else {
      await page.keyboard.type(answers.get(clue))
      await page.keyboard.press('Enter')
    }
    await page.waitForSelector('#payoff')
    assert.deepEqual(await score(), [points, '00'])
  }
  await page.waitForSelector('#heading')
  assert.equal(await page.textContent('#heading'), 'You win')
  assert.match(await page.textContent('#eyebrow'), /6\s+–\s+0$/)
  const result = await page.textContent('#copy')
  assert.match(result, /3 right answers/)
  const best = result.match(/(\d+) style points/)?.[1]
  assert(Number(best) > 0, 'Missing style points in scorecard')
  assert.equal(result.match(/Personal best\s+(\d+) style points/)?.[1], best)
  if (process.env.LAUNCH_SHOTS) {
    const path = join(process.env.LAUNCH_SHOTS, engine + '-' + device + '.png')
    await page.screenshot({path, animations: 'disabled'})
  }
  await activate('#resume')
  await page.waitForSelector('#clock')
  assert.deepEqual(await score(), ['00', '00'])
  if (touch) await page.tap('#pause')
  else await page.keyboard.press('Escape')
  await page.waitForSelector('#heading')
  assert.equal(await page.textContent('#heading'), 'Time out')
  await activate('#exit')
  const checkBest = async () => {
    await page.waitForSelector('#personal')
    assert.equal(await page.textContent('#personal'), 'Best style ' + best)
  }
  await checkBest()
  await page.reload()
  await checkBest()
  assert.deepEqual(errors, [])
  await page.close()
  console.log(engine, browser.version(), device, width + 'x' + height, '6–0 solo win, rematch, pause, title and saved best passed')
}

async function main() {
  const dist = join(__dirname, '../../../dist')
  const html = readFileSync(join(dist, 'index.html'))
  const fonts = new Map()
  for (const file of readdirSync(dist, {recursive: true})) {
    if (file.endsWith('.woff2')) fonts.set('/' + file.split(sep).join('/'), readFileSync(join(dist, file)))
  }
  const answers = await answerKey()
  const server = createServer((req, res) => {
    const {pathname} = new URL(req.url, 'http://127.0.0.1')
    if (fonts.has(pathname)) return res.writeHead(200, {'Content-Type': 'font/woff2'}).end(fonts.get(pathname))
    if (pathname === '/favicon.ico') return res.writeHead(204).end()
    if (pathname !== '/' && pathname !== '/index.html') return res.writeHead(404).end()
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8'}).end(html)
  })
  const browser = await ({chromium, firefox, webkit})[engine].launch(
    engine === 'chromium' ? {channel: 'chrome'} : {}
  )
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
    for (const size of device ? [device] : ['desktop', 'mobile']) {
      await play(browser, 'http://127.0.0.1:' + server.address().port + '/', size, answers)
    }
  } finally {
    server.close()
    await browser.close()
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
