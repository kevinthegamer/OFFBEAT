const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=metal']})
 try{
  const p=await b.newPage({viewport:{width:1120,height:630},offline:true})
  const err=[]
  p.on('pageerror',e=>err.push(e.message))
  p.on('console',m=>{if(m.type()==='error')err.push(m.text().slice(0,200))})
  await p.goto(pathToFileURL(__dirname+'/Blacktop.html').href+'#test')
  await p.waitForSelector('#play',{timeout:9000})
  const data=await p.evaluate(async()=>{
   const tv=courtQA.tv,pen=document.createElement('canvas').getContext('2d')
   pen.canvas.width=1400;pen.canvas.height=560
   const rootSet=new Set()
   for(const [i,key] of ['check','dash','mirror','fuse','rewind'].entries()){
    tv.setRival(key)
    await new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)))
    const f=structuredClone(courtQA.view)
    f.time+=1;f.actors.forEach(a=>a.time+=1)
    tv.draw(f,.04)
    const {renderer,camera,scene}=tv
    const cam=camera.clone(),d=f.actors[1],ang=d.yaw+.43
    cam.clearViewOffset();cam.position.set(d.x+Math.sin(ang)*2.3,1.07,d.z+Math.cos(ang)*2.3)
    cam.lookAt(d.x,1.00,d.z);cam.fov=51;cam.updateProjectionMatrix()
    camera.copy(cam);tv.present()
    rootSet.add(tv.players[1].root)
    pen.drawImage(renderer.domElement,402,0,315,630,280*i,0,280,560)
    pen.fillStyle='#190d1b';pen.fillRect(280*i+9,513,160,38)
    pen.fillStyle='#ffce28';pen.font='italic 900 24px Arial';pen.fillText(key.toUpperCase(),280*i+16,542)
   }
   tv.setRival('check')
   if(rootSet.size!==5)throw Error('Missing rival models')
   return pen.canvas.toDataURL('image/jpeg',.95).split(',')[1]
  })
  fs.mkdirSync('takes',{recursive:true})
  fs.writeFileSync('takes/roster.jpg',Buffer.from(data,'base64'))
  assert.deepEqual(err,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
