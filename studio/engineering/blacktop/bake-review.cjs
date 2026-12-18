// Inline the edit decision list so chapter controls work via file://.
const fs=require('node:fs')
const path=require('node:path')
const index=path.join(__dirname,'match-review.html')
const cuts=JSON.parse(fs.readFileSync(path.join(__dirname,'proof/showcase.json'),'utf8'))
if(!Array.isArray(cuts)||cuts.length<2||cuts.some(({time,title},i)=>
 !Number.isFinite(time)||time<0||!title||typeof title!=='string'||(i>0 && time<=cuts[i-1].time)
))throw Error('Expected chronological chapter times and titles')
const text=fs.readFileSync(index,'utf8')
const block=/\/\*chapters\*\/[\s\S]*?\/\*end chapters\*\//
if(!block.test(text))throw Error('Chapter markers missing')
const data=JSON.stringify(cuts).replaceAll('<','\\u003c')
fs.writeFileSync(index,text.replace(block,()=> '/*chapters*/'+data+'/*end chapters*/'))
