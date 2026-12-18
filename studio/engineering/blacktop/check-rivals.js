import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Match} from './run.js'
import {roster} from './roster.js'

const dt=1/120
function start(id,seed){
 const m=new Match(()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 m.rivalId=id
 m.newGame(11)
 assert.equal(m.rival.id,id)
 return m
}
function advance(m,from,to,limit){
 for(let i=0;i<limit&&m.mode===from;i++)m.step(dt)
 assert.equal(m.mode,to)
}

test('all five rivals play to 11 with either winner and exactly one award per possession',()=>{
 assert.deepEqual(roster.map(r=>r.id).sort(),['check','dash','fuse','mirror','rewind'])
 for(const {id} of roster)for(const seed of [1,17,89])for(const winner of [0,1]){
  const m=start(id,seed),score=[0,0]
  let style=0,plays=0
  while(m.mode!=='over'&&plays<60){
   assert.equal(m.side,plays%2)
   if(!m.side)m.step(dt,{shoot:true})
   advance(m,'live','quiz',14*120)
   m.submit(winner===0?m.attempt.q.answer:'')
   if(m.result.made)score[m.side]+=m.attempt.value
   style+=m.result.bonus
   advance(m,'finish','dead',5*120)
   assert.equal(m.skip(),false,'show the result before allowing a skip')
   for(let i=0;i<68;i++)m.step(dt)
   assert.equal(m.skip(),true)
   m.skip();m.skip()
   advance(m,'dead',Math.max(...score)>=11?'over':'live',60)
   assert.equal(m.skip(),false)
   assert.equal(m.log.length,++plays)
   assert.deepEqual(m.score,score)
   assert.equal(m.style,style)
  }
  assert.equal(m.mode,'over',id+' seed '+seed)
  assert.ok(m.score[winner]>=11&&m.score[1-winner]<11)
 }
})

test('20-second gather blends into the first finish tick on offense and defense',()=>{
 for(const {id} of roster)for(const side of [0,1]){
  const m=start(id,73)
  if(side)m.reset(1)
  else m.step(dt,{shoot:true})
  advance(m,'live','quiz',14*120)
  for(let i=0;i<20*120;i++)m.step(dt)
  assert.equal(m.mode,'quiz')
  assert.ok(m.o.shot>0&&m.o.hasBall)
  const {x,y,z}=m.ball
  m.submit(m.attempt.q.answer)
  m.step(dt)
  assert.equal(m.mode,'finish')
  assert.ok(Math.hypot(m.ball.x-x,m.ball.y-y,m.ball.z-z)<.02,id+' side '+side)
 }
})

// Measure the handler's actual path against a stationary defender, not the tuning constants.
function attack(id,seed){
 const m=start(id,seed)
 m.reset(1)
 let speed=0,range=Infinity,gap=m.distance,crossed=false
 for(let i=0;i<14*120&&m.mode==='live';i++){
  if(m.elapsed<=m.ai.cut)gap=m.distance
  m.step(dt)
  if(m.elapsed<=2){
   speed=Math.max(speed,Math.hypot(m.o.vx,m.o.vz))
   range=Math.min(range,Math.hypot(m.o.x,m.o.z))
  }
  crossed||=!!m.crossStart||m.o.cross>0
 }
 assert.equal(m.mode,'quiz')
 assert.equal(m.attempt.type,'shot')
 return {speed,range,crossed,delay:m.elapsed-m.ai.cut,space:m.distance-gap,move:m.attempt.move}
}
const seeds=Array.from({length:20},(_,i)=>i+1)
test('Dash bursts to the basket within two seconds',()=>{
 for(const seed of seeds){
  const {speed,range}=attack('dash',seed)
  assert.ok(speed>4.8&&range<2.5,'seed '+seed)
 }
})
test('Fuse reaches the paint without a crossover',()=>{
 for(const seed of seeds){
  const {crossed,move}=attack('fuse',seed)
  assert.ok(!crossed&&['Dunk','Runner'].includes(move),'seed '+seed)
 }
})
test('Mirror steps away before the shot',()=>{
 for(const seed of seeds){
  const {delay,space}=attack('mirror',seed)
  assert.ok(delay>=.35&&space>.5,'seed '+seed+' stepback '+space+' m in '+delay+' s')
 }
})
test('Rewind takes threes on over 80% of unchallenged attempts',()=>{
 const threes=seeds.filter(seed=>attack('rewind',seed).move==='Three').length
 assert.ok(threes/seeds.length>.8,threes+' threes in '+seeds.length+' attempts')
})
