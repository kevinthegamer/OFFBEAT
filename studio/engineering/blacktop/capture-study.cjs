// Controlled art comparison. Uses the bundled rig, lights and venue. No player camera option.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),fs=require('node:fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  for(const solo of [false,true]){
   const height=solo?1024:864
   const p=await browser.newPage({viewport:{width:1536,height}})
   await p.goto(pathToFileURL(path.resolve(__dirname,'Blacktop.html')).href+'#test')
   await p.waitForSelector('#play')
   const base64=await p.evaluate(solo=>{
    const {tv,view}=courtQA
    const {camera,renderer,scene}=tv
    const f=structuredClone(view)
    const {sin,cos}=Math
    const angle=solo?-.29:-.26,range=solo?3.05:4.65
    const x=solo?-5.03:-5.32,z=solo?6.57:6.65
    const u=x-range*sin(angle),v=z-range*cos(angle)
    const offset=solo?0:-1.16
    f.mode='live';f.time=1.1
    const [a,d]=f.actors
    Object.assign(a,{x:u+offset*cos(angle),z:v-offset*sin(angle),yaw:angle+(solo?.42:.71),hand:-1,time:1.1})
    Object.assign(d,{x:u-offset*cos(angle),z:v+offset*sin(angle),yaw:angle-.76,time:1.1})
    const dx=-.77,dz=.39
    f.ball={x:a.x+dx*cos(a.yaw)+dz*sin(a.yaw),y:.515,z:a.z+dz*cos(a.yaw)-dx*sin(a.yaw)}
    // Keep the rival in the live eye line, just outside the solo framing.
    if(solo){d.x=u+2.95*cos(angle);d.z=v-2.95*sin(angle)}
    tv.draw(f,1)
    camera.clearViewOffset()
    camera.position.set(x,solo?.57:.82,z);camera.lookAt(u,solo?.81:1.117,v)
    camera.fov=solo?37:36;camera.updateProjectionMatrix()
    tv.present()
    return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]
   },solo)
   fs.writeFileSync(path.join(__dirname,'proof/game-'+(solo?'solo':'pose')+'.jpg'),Buffer.from(base64,'base64'))
   await p.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
