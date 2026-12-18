// Optional artwork refresh, using the in-game title scene and fonts.
const { chromium } = require('playwright')
const path = require('node:path')
const { pathToFileURL } = require('node:url')

async function capture(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1200,height:630},offline:true})
  await page.goto(pathToFileURL(path.join(__dirname,'Blacktop.html')).href)
  await page.waitForSelector('#home')
  await page.addStyleTag({content:`
   nav,#rivals,.actions,#solo{display:none!important}
   #brand{left:6vw;top:6vh;font-size:25px}
   #home{padding:0 0 10vh 6vw;font-size:2.32vh}
   #logo{margin-bottom:2.5em}
   .tag{background:#160d18ee;color:#fff0cf;transform:skew(-8deg);padding:.4em .7em;font-size:21px}
  `})
  await page.evaluate(()=>document.fonts.ready)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await page.screenshot({path:path.join(__dirname,'share.jpg'),quality:87})
 }finally{await browser.close()}
}
capture().catch(error=>{console.error(error);process.exitCode=1})
