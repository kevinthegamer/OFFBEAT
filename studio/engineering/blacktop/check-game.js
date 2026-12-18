import {Match,arc} from './run.js'
import {deck,grade} from './trivia.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'

function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const dt=1/120
function until(m,mode,n=2000,controls={}){
 for(let i=0;i<n&&m.mode!==mode;i++)m.step(dt,controls)
 assert.equal(m.mode,mode)
}
function start(seed=.5){
 const m=new Match(()=>seed)
 m.newGame()
 return m
}
test('two-point line, corner three and deep ball',()=>{
 assert.equal(arc({x:6.61,z:-.3}),true)
 assert.equal(arc({x:0,z:6.7}),false)
 const m=start()
 m.step(dt,{shoot:true})
 assert.equal(m.attempt.value,3)
 assert.equal(m.look,'Guarded')
 m.step(1,{})
 m.submit(m.attempt.q.answer)
 m.submit('bad')
 until(m,'dead')
 assert.deepEqual(m.score,[3,0])
 until(m,'live')
 assert.equal(m.side,1)
})
test('timer, race, and single award',()=>{
 const m=start()
 until(m,'dead')
 assert.equal(m.label,'Clock')
 until(m,'live')
 assert.equal(m.side,1)
 until(m,'quiz')
 until(m,'finish',3700)
 assert.equal(m.result.correct,false)
 until(m,'dead')
 assert.equal(m.score[1],m.attempt.value)
 until(m,'live')
 m.step(dt,{shoot:true})
 for(let i=0;i<750;i++)m.step(dt)
 m.submit(m.attempt.q.answer)
 assert.equal(m.result.block,true)
 until(m,'dead')
 assert.equal(m.score[0],0)
})
test('crossover, hand exchange, separation, gather, take-off, release and swish',()=>{
 const m=start(),hand=m.o.hand
 let min=10
 for(let i=0;i<190&&m.mode==='live';i++){
  m.step(dt,{cross:i===0,sprint:true,z:-1})
  if(i<50)min=Math.min(min,m.ball.y)
 }
 assert(min<.16)
 assert.equal(m.o.hand,-hand)
 assert.equal(m.attempt.move,'Dunk')
 for(let i=0;i<100;i++)m.step(dt)
 assert.equal(m.o.jump,0)
 assert(m.o.shot>0)
 m.submit(m.attempt.q.answer)
 let apex=0,net=0
 while(m.mode==='finish'){
  m.step(dt);apex=Math.max(apex,m.ball.y);net=Math.max(net,m.net)
 }
 assert(apex>3.24&&net>.94)
 assert.equal(m.score[0],2)
 m.reset(0);m.step(dt,{cross:true,sprint:true,z:-1})
 assert.equal(m.dazed,0,'Check should read the repeated opening')
})
test('reach windows require both pressure and an exposed ball',()=>{
 const m=start(.1);m.reset(1)
 until(m,'quiz',900,{z:-1,cross:true})
 assert.equal(m.attempt.type,'steal')
 m.submit(m.attempt.q.answer);until(m,'dead')
 assert.equal(m.label,'Stolen')
 assert.equal(m.d.hasBall,true)
 until(m,'live')
 assert.equal(m.side,0)
 m.reset(1)
 until(m,'quiz',900,{z:1,cross:true})
 assert.equal(m.attempt.type,'shot')
})
test('typed answers, typos and numeric boundaries',()=>{
 const draw=deck(rng(45))
 for(let i=1;i<140;i++){
  const q=draw(i%3,i)
  assert(grade(q,q.answer)>0)
  assert.equal(grade(q,''),0)
  assert.equal(grade(q,'%%%'),0)
  if(q.tolerance){
   assert(grade(q,String(Number(q.answer)+q.tolerance)))
   assert(!grade(q,String(Number(q.answer)+q.tolerance+1)))
  }
 }
 assert(grade({answer:'Toronto'},'Toront'))
 assert(!grade({answer:'21'},'22'))
})
test('100 seeded games terminate, stay on court and alternate correctly',()=>{
 let possessions=0
 for(let i=1;i<=100;i++){
  const rand=rng(i),m=new Match(rand)
  m.newGame(i%2?11:5)
  let input={}
  for(let t=0;t<75000&&m.mode!=='over';t++){
   if(m.mode==='live' && t%44===0)input={x:rand()*2-1,z:rand()*2-1,sprint:rand()<.6,hold:rand()<.5,cross:rand()<.33,shoot:rand()<.11||m.elapsed>4}
   m.step(dt,input);input.cross=input.shoot=false
   if(m.mode==='quiz')m.submit(rand()<.72?m.attempt.q.answer:'nope')
   if(m.mode==='live'){
    for(const p of m.actors){
     assert(Math.abs(p.x)<=7.16&&p.z>=-1.63&&p.z<=10.12)
     assert(Number.isFinite(p.yaw+p.travel))
    }
   }
   assert(m.ball.y>=.1229&&Number.isFinite(m.ball.x+m.ball.y+m.ball.z))
  }
  assert.equal(m.mode,'over')
  const score=[0,0]
  m.log.forEach((e,n)=>{assert.equal(e.side,n%2);score[e.side]+=e.points})
  assert.deepEqual(m.score,score)
  assert(Math.max(...score)>=m.target)
  possessions+=m.log.length
 }
 console.log(possessions,'resolved possessions')
})
test('wing cuts ignore the dribble hand and jitter at the boundary, then reset on a check',()=>{
 const m=start()
 const at=x=>{
  m.o.x=x;m.o.vx=0
  m.step(dt,{})
  return m.zone
 }
 for(const sign of [-1,1]){
  assert.equal(at(2.82*sign),0)
  assert.equal(at(2.91*sign),sign)
  for(const x of [2.81,2.86,2.28,2.63])assert.equal(at(x*sign),sign)
  assert.equal(at(2.23*sign),0)
 }
 at(-3)
 m.clock=dt/2;m.step(dt)
 assert.equal(m.label,'Clock')
 until(m,'live')
 assert.equal(m.zone,0);assert.equal(m.label,null)
 m.reset(0)
 assert.equal(m.zone,0)
})
