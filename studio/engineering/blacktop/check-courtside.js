import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Match} from './run.js'
import {courtside} from './courtside.js'

test('referee comments only on a real streak, once, and never on defense',()=>{
 const shot={side:0,correct:true,move:'Three',points:3,planted:true,early:true}
 const stop={side:1,correct:true}
 const history=[shot,stop,shot,stop,shot]
 assert.equal(courtside(history.slice(0,-1)),null)
 assert.equal(courtside(history).desk,true)
 assert.match(courtside(history).line,/email/)
 assert.equal(courtside([...history,stop,shot]),null)
 assert.doesNotMatch(courtside([{...shot,planted:false},shot,shot]).line,/email/)
 assert.equal(courtside([shot,{...shot,correct:false,points:0},shot]),null)
})
test('regulars recognize different failures and Dre remembers an edit',()=>{
 const crossover={side:0,lane:1,correct:false,open:true,points:0}
 const losses=[crossover,crossover,crossover]
 assert.equal(courtside(losses).speaker,'Dre Two Takes')
 assert.match(courtside([...losses,{...crossover,correct:true,points:2}]).line,/filming/)
 assert.equal(courtside(losses.map(p=>({...p,lane:0}))).speaker,'Miss Pat')
 assert.equal(courtside([{label:'Clock'},{label:'Clock'}]).speaker,'Next')
})
test('three catch and shoot threes in a complete game print one slip without changing scoring',()=>{
 let seed=503,printer=0
 const m=new Match(Math.random,e=>{if(e==='paper')printer++})
 m.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 m.newGame()
 for(let i=0;i<12000&&m.mode!=='over';i++){
  m.step(1/120,m.side?{hold:true}:{shoot:m.elapsed>.43})
  if(m.mode==='quiz'&&m.quiz<=28)m.submit(m.attempt.q.answer)
 }
 assert.equal(m.mode,'over');assert.deepEqual(m.score,[12,0]);assert.equal(printer,1)
 m.newGame();assert.equal(m.voice,null);assert.equal(m.log.length,0)
})
