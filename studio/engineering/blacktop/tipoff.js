import {Match,clamp} from './run.js'
import {frame,broadcast} from './broadcast.js'
import {mixDesk} from './mix.js'
import {roster} from './roster.js'
// Update this link when the community repository moves.
const FEEDBACK_URL='https://github.com/kevinthegamer/OFFBEAT/issues/new'
const $=s=>document.getElementById(s)
const show=(s,b)=>$(s).hidden=!b
const text=(s,str)=>{if($(s).textContent!==String(str))$(s).textContent=str}
const pad=n=>String(n).padStart(2,'0')
$('feedback').href=FEEDBACK_URL
const sound=mixDesk()
function graphicsError(){
 show('loading',true)
 $('loading').innerHTML='<span>This game needs WebGL 2. Open it in your browser with graphics acceleration on.</span><button class="go">Try again</button>'
 const retry=$('loading').querySelector('button')
 retry.onclick=()=>location.reload()
 retry.focus()
}
const canvas=$('court')
let tv
try{
 // Request the same context as the renderer before Three installs its error logger.
 if(canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'}))tv=broadcast(canvas)
}catch(error){console.warn('Unable to start the court',error)}
if(tv)boot()
else graphicsError()

function boot(){
// King's Court: ladder = mode selected on the title; run = live ladder {round,next} or null.
const KINGS="King's Court"
let ladder=false,run=null
const goalText=()=>run?KINGS+'  '+(run.round+1)+'/'+roster.length:'First to '+target
canvas.addEventListener('webglcontextlost',()=>{
 cancelAnimationFrame(frameId)
 flush()
 sound.mood('paused')
 graphicsError()
})
let tape=[],highlight=[],playing=false,reviewTime=0,paused=false,practice=false
// Only the offline QA harness can enable experimental modes.
const review=COURT_REVIEW&&location.hash==='#test'
let target=review?11:5,game,view,keys=new Set(),stick=null,tx=0,tz=0,hold=false,shot=false,cross=false,touch=matchMedia('(pointer:coarse)').matches
// Some phone keyboards pan or shrink the visual viewport while the layout stays full height.
const viewport=window.visualViewport
function fitQuiz(){
 const height=viewport?.height??innerHeight
 const compact=height<290||height<innerHeight-70
 document.body.classList.toggle('keyboard',compact)
 $('trivia').style.setProperty('--visible-height',height+'px')
 $('trivia').style.setProperty('--visible-top',(viewport?.offsetTop??0)+'px')
}
viewport?.addEventListener('resize',fitQuiz)
viewport?.addEventListener('scroll',fitQuiz)
window.addEventListener('resize',fitQuiz)
fitQuiz()
function flush(){
 keys.clear();stick=null;tx=tz=0;hold=shot=cross=false
 $('stick').firstElementChild.style.transform=''
}
function event(name){
 if(!game||game.mode==='title')return
 sound.play(name)
 if(name==='check'){
  flush();tape=[];delete document.body.dataset.result
  text('keys','')
  $('keys').innerHTML=game.side?
   '<kbd>WASD</kbd> Move <kbd>X</kbd> Steal <kbd>Space</kbd> Hold to contest':
   '<kbd>WASD</kbd> Move <kbd>Shift</kbd> Sprint <kbd>X</kbd> Cross <kbd>Space</kbd> Shoot'
  text('cross',game.side?'Steal':'Cross');text('shoot',game.side?'Contest':'Shoot')
 }
 if(name==='quiz'){
  flush()
  const {q,level,move,value,look,type}=game.attempt
  text('action',type==='steal'?'Steal attempt':(game.side?'Defend':'Shoot')+'  /  '+move+'  ·  '+value+' PTS')
  text('category',(q.rare?'Deep cut  ×3   /   ':'')+q.category)
  text('question',q.clue)
  text('hint',q.tolerance?'Within '+q.tolerance+' counts.':!level&&q.hint?'Hint  /  '+q.hint:
    type==='steal'?'Get it right to take possession.':game.side?(!level||(level===1&&game.attempt.holding)?'You are on him. Any correct answer stops this shot.':'Beat '+game.rival.name+' to the answer to force a miss.'):
    level===2?look+'. Beat '+game.rival.name+' to the answer to score.':'Any correct answer scores.')
  $('answer').inputMode=q.tolerance?'numeric':'text'
  $('answer').value='';show('trivia',true);$('trivia').scrollTop=0
  $('answer').focus({preventScroll:true})
  if(touch)requestAnimationFrame(()=>{
   if(game.mode==='quiz'&&!paused&&[document.body,$('shoot'),$('cross')].includes(document.activeElement))
    $('answer').focus({preventScroll:true})
  })
 }
 if(name==='right'||name==='wrong'){
  $('answer').blur();show('trivia',false);flush()
  document.body.dataset.call=name;clearTimeout(callTimer)
  callTimer=setTimeout(()=>delete document.body.dataset.call,620)
 }
 if(name==='dead'){
  highlight=tape.slice()
  const r=game.result
  document.body.dataset.result=game.label==='Bucket'?(game.side?'conceded':'make'):game.side?'stop':game.label==='Stolen'||game.label==='Clock'?'turnover':'miss'
  text('bucket',game.label==='Clock'?'Shot clock':game.label==='Bucket'?(game.side?game.rival.name+' +':'You +')+game.attempt.value:
   game.label==='Stolen'?'Takeaway':game.label==='Blocked'?'Blocked':game.side?'Stop':'No good')
  text('reason',r?r.why+(r.bonus?'  /  +'+r.bonus+' style':''):'Turnover')
  const over=Math.max(...game.score)>=game.target
  const next=over?'':'Next  /  '+(game.side?'Your ball':'Guard '+game.rival.name)
  text('correct',r?'Answer   /   '+game.attempt.q.answer+(next?'   ·   '+next:''):next)
  $('printer').querySelector('small').textContent=game.voice?game.voice.speaker.toUpperCase():game.rival.name.toUpperCase()+' #'+game.rival.number+' / ON MIC'
  $('printer').querySelector('p').textContent=game.note||game.quip
 }
 if(name==='end')panel()
}
game=new Match(Math.random,event)
const hints=()=>'<p><b>FIRST TO '+(run?5:target)+'</b> &nbsp;Answer trivia to score or stop the computer. Each basket is worth 2 or 3 points. Correct answers build your style score. Beat your best on this device.</p>'+
 '<p><b>ON OFFENSE</b> &nbsp;Move with WASD or arrows. Hold Shift to sprint. Cross with X, then press Space to shoot. Sprint into an open lane for a dunk.</p>'+
 '<p><b>ON DEFENSE</b> &nbsp;You guard '+game.rival.name+' in first person. Move in, hold Space to contest or tap X when the ball is low to steal.</p>'+
 '<p><b>ON YOUR PHONE</b> &nbsp;Drag the stick to move. Push to the edge to sprint. Tap Shoot to get a question. On defense, hold Contest or tap Steal.</p>'+
 '<p><b>ON THE CLOCK</b> &nbsp;14 seconds to shoot. Type within 30 seconds. Open looks give easier questions. On guarded or deep shots, beat '+game.rival.name+'’s answer. Deep cuts earn extra style.</p>'
const styleKey=()=>'offbeat.blacktop.style.'+(run?'kings':target)
function showBest(){
 try{
  const best=Number(localStorage.getItem(styleKey()))
  text('personal','Best style '+(Number.isSafeInteger(best)&&best>0?best:0))
 }catch{text('personal','Solo vs CPU')}
}
function overlay(open){
 show('overlay',open)
 for(const el of document.querySelectorAll('nav,#home,#trivia,#touch,#payoff'))el.inert=open
}
function panel(){
 paused=true;flush()
 const home=game.mode==='title',end=game.mode==='over'
 overlay(true)
 text('eyebrow',home?'Do You Know Ball':end?'Final score   /   '+game.score.join('  –  '):practice?'Free court':goalText())
 const won=game.score[0]>game.score[1],last=!!run&&run.round===roster.length-1
 if(end&&run)run.next=won?(last?0:run.round+1):0
 text('heading',home?'How to play':end?(run?(won?(last?'Crowned':'You beat '+game.rival.name):game.rival.name+' holds court'):won?'You win':game.rival.name+' wins'):'Time out')
 text('resume',end?(run?(won?(last?'Defend the crown':'Face '+roster[run.round+1].name+' »'):'Restart from '+roster[0].name):'Run it back'):home?'Got it':'Resume')
 show('watch',!home&&highlight.length);show('exit',!home)
 let best=game.style
 if(end)try{
  const key=styleKey()
  best=Math.max(Number(localStorage.getItem(key))||0,game.style)
  localStorage.setItem(key,String(best))
 }catch{best=null}
 const my=game.log.filter(p=>p.side===0),guards=game.log.filter(p=>p.side===1)
 const stops=guards.filter(p=>!p.points).length,rights=game.log.filter(p=>p.correct).length
 $('copy').innerHTML=(run?ladderLine(end,won):'')+(end?
  '<p><b>'+my.filter(p=>p.points).length+' / '+my.length+'</b> field goals &nbsp; · &nbsp; <b>'+stops+'</b> '+(stops===1?'stop':'stops')+'</p>'+
  '<p><b>'+rights+'</b> '+(rights===1?'right answer':'right answers')+' &nbsp; · &nbsp; <b>'+game.style+'</b> style points</p>'+(best!==null?'<p>Best style '+(run?'in '+KINGS:'to '+target)+'&nbsp; <b>'+best+'</b></p>':'')+(game.quip?'<p><i>“'+game.quip+'”</i> &nbsp;— '+game.rival.name+'</p>':''):
  hints()+'<p><b>'+game.rival.name.toUpperCase()+'</b> &nbsp;<span id="rivalStyle">'+game.rival.tendency+'</span> <span id="rivalWeak">'+game.rival.weakness+'</span></p>'+(practice?'<p>Free court gives you the ball back after each shot. No shot clock.</p>':''))
 $('panel').scrollTop=0
 const longPanel=$('panel').scrollHeight>$('panel').clientHeight
 $(longPanel&&!end?'panel':'resume').focus({preventScroll:!end})
}
function unpause(){
 if(playing){playing=false;show('replay',false);overlay(true);$('watch').focus();return}
 if(game.mode==='over'){start();return}
 paused=false;overlay(false)
 if(game.mode==='title')$('help').focus({preventScroll:true})
 if(game.mode==='quiz'){show('trivia',true);$('answer').focus({preventScroll:true})}
}
function ladderLine(end,won){
 const done=run.round+(end&&won?1:0)
 return '<p id="ladder"><b>'+KINGS.toUpperCase()+'</b> &nbsp;'+
  roster.map((r,i)=>(i<done?'✓ ':i===run.round?'▸ ':'')+r.name).join(' &nbsp;·&nbsp; ')+
  (end?'':'<br>First to 5 each. Lose once and the ladder restarts.')+'</p>'
}
// Keep one Back step for an active match. A second Back always belongs to the browser.
let matchEntry=false
window.addEventListener('popstate',()=>{
 matchEntry=false
 if(playing)unpause()
 if(!paused&&game.mode!=='title')panel()
})
function start(free=false){
 if(game.mode==='title'&&/^https?:$/.test(location.protocol)){
  try{history.pushState({solo:true},'');matchEntry=true}catch{ /* restricted webview */ }
 }
 sound.start();practice=free;paused=false;highlight=[];tape=[];playing=false;flush()
 clearTimeout(callTimer);delete document.body.dataset.result;delete document.body.dataset.call
 overlay(false);show('home',false);show('replay',false)
 // run.next was set by the result panel; from the title screen run is null and the ladder starts at rival 1.
 const next=run?.next??0
 run=null
 if(!free&&ladder){
  // A fresh Match per rung: no score, style, log, lines or rival memory carry over.
  run={round:next}
  pick=run.round;tv.setRival(roster[pick].id);paintRival()
  game=new Match(Math.random,event)
 }
 game.rivalId=roster[pick].id
 game.newGame(free?Infinity:run?5:target);view=frame(game)
}
function setMode(){
 text('target','First to '+(ladder?5:target))
 $('kingMode').setAttribute('aria-pressed',String(ladder))
 document.body.classList.toggle('kings',ladder)
 $('rivalPrev').disabled=$('rivalNext').disabled=ladder
 if(ladder&&pick){pick=0;tv.setRival(roster[0].id);game.rivalId=roster[0].id}
 paintRival()
}
let priorPick=0
function toggleLadder(){
 if(ladder){pick=priorPick;tv.setRival(roster[pick].id);game.rivalId=roster[pick].id}
 else priorPick=pick
 ladder=!ladder
 setMode()
}
if(COURT_REVIEW&&review){
 show('solo',false)
 document.querySelector('.setup').hidden=false
 $('kingMode').onclick=toggleLadder
 $('target').onclick=()=>{
  if(ladder){toggleLadder();return}
  target=target===11?5:target===5?21:11
  setMode()
 }
 $('practice').onclick=()=>start(true)
}else showBest()
$('play').onclick=()=>start()
$('pause').onclick=$('help').onclick=panel
$('resume').onclick=$('close').onclick=unpause
$('watch').onclick=()=>{playing=true;reviewTime=0;overlay(false);show('replay',true);$('close').focus()}
$('exit').onclick=()=>{
 run=null
 game=null;game=new Match(Math.random,event);game.rivalId=roster[pick].id;paused=false;practice=false;flush()
 playing=false;highlight=[];tape=[];clearTimeout(callTimer)
 delete document.body.dataset.result;delete document.body.dataset.call
 $('answer').blur()
 if(!review)showBest()
 if(COURT_REVIEW&&ladder)setMode() // back on the title, the ladder shows its first rival again
 view=frame(game);show('trivia',false);overlay(false);show('replay',false)
 show('home',true);$('play').focus({preventScroll:true})
 if(matchEntry){matchEntry=false;history.back()}
}
$('sound').onclick=()=>{
 const on=sound.toggle()
 $('waves').setAttribute('d',on?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M15 8L22 15M15 15L22 8')
 $('sound').setAttribute('aria-pressed',String(on))
}
$('trivia').onsubmit=e=>{e.preventDefault();if(!paused&&$('answer').value.trim())game.submit($('answer').value)}
$('pass').onclick=()=>game.submit('')
let callTimer=0
function advance(){
 if(paused||playing||!game||game.mode!=='dead')return
 if(game.skip()){sound.play('next');flush()}
}
$('next').onclick=advance
onkeydown=e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return
 const code=e.code
 if(code==='Escape'){if(!e.repeat){if(paused)unpause();else if(game.mode!=='title')panel()}return}
 if(e.target.tagName==='INPUT'){if(e.repeat&&e.code==='Space')e.preventDefault();return}
 if(code==='KeyM'&&!e.repeat)$('sound').click()
 if(paused)return
 if(game.mode==='title'){
  if(code==='Enter'&&!e.repeat&&!e.target.closest('button,a'))start()
  if((code==='ArrowLeft'||code==='ArrowRight')&&!e.repeat&&!ladder){
   e.preventDefault();pickRival(code==='ArrowLeft'?-1:1)
   if(e.target.tagName==='BUTTON')$('play').focus({preventScroll:true})
  }
  return
 }
 if(code==='Enter'&&game.mode==='dead'){e.preventDefault();if(!e.repeat)advance();return}
 if(game.mode!=='live'||!['KeyW','KeyA','KeyS','KeyD','KeyX','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','ShiftLeft','ShiftRight'].includes(code))return
 e.preventDefault();keys.add(code)
 if(e.repeat)return
 if(code==='KeyX')cross=true
 if(code==='Space')shot=true
}
onkeyup=e=>keys.delete(e.code)
function suspend(){
 flush()
 if(playing)unpause()
 if(!paused&&game.mode!=='title')panel()
 sound.mood('paused')
}
addEventListener('blur',suspend)
addEventListener('pagehide',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
function stickMove(e){
 if(stick!==e.pointerId)return
 const b=$('stick').getBoundingClientRect(),r=b.width*.41
 let x=(e.clientX-b.left-b.width/2)/r,z=(e.clientY-b.top-b.height/2)/r
 const len=Math.hypot(x,z)
 tx=len>.13?x/Math.max(1,len):0;tz=len>.13?z/Math.max(1,len):0
 $('stick').firstElementChild.style.transform='translate('+tx*r+'px,'+tz*r+'px)'
}
$('stick').onpointerdown=e=>{stick=e.pointerId;e.currentTarget.setPointerCapture(stick);stickMove(e)}
$('stick').onpointermove=stickMove
$('stick').onlostpointercapture=e=>{if(stick===e.pointerId){stick=null;tx=tz=0;e.currentTarget.firstElementChild.style.transform=''}}
$('cross').onpointerdown=()=>cross=true
$('shoot').onpointerdown=e=>{
 // The tap can finish after the form appears. Suppress the synthetic mouse
 // focus on the disappearing shoot button so typing goes to the answer.
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);shot=hold=true
}
$('shoot').onlostpointercapture=()=>hold=false
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')touch=true})
function input(){
 const has=(...k)=>Number(k.some(c=>keys.has(c)))
 const x=tx+has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')
 const z=tz+has('KeyS','ArrowDown')-has('KeyW','ArrowUp')
 const controls={x,z,sprint:!!has('ShiftLeft','ShiftRight')||Math.hypot(tx,tz)>.91,shoot:shot,cross,hold:hold||keys.has('Space')}
 shot=cross=false;return controls
}
const radar=$('radar').getContext('2d')
function map(){
 const g=radar
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,264,216)
 g.translate(132,39);g.scale(16,16)
 g.lineWidth=.103;g.strokeStyle='#fff2ccaa'
 g.strokeRect(-7.5,-2,15,12.5);g.strokeRect(-2.4,-2,4.8,5.8)
 g.beginPath();g.arc(0,0,6.75,.21,Math.PI-.21);g.stroke()
 g.fillStyle='#ffd52a';g.beginPath();g.arc(0,0,.29,0,7);g.fill()
 game.actors.forEach((p,i)=>{
  g.fillStyle=i?game.rival.color:'#4ce8ce';g.beginPath();g.arc(p.x,p.z,.46,0,7);g.fill()
 })
}
function hud(){
 const {side,mode,attempt:a}=game,live=mode==='live',home=mode==='title'
 document.body.dataset.page=mode;document.body.dataset.side=side
 const edge=playing||paused?'':game.edge
 if(document.body.dataset.edge!==edge)document.body.dataset.edge=edge
 sound.mood(paused?'paused':playing?'dead':mode)
 show('hud',!home&&!playing);show('brand',home&&!playing);show('feedback',home&&!playing)
 show('home',home&&!playing);show('pause',!home&&!playing)
 show('sound',!playing)
 show('clock',live);show('keys',live&&!touch);show('bugs',live)
 show('touch',touch&&live&&!paused)
 show('payoff',mode==='dead'&&!playing)
 const insert=!!game.voice?.desk&&mode==='dead'&&!playing
 const showing=insert&&!!view.desk
 document.body.classList.toggle('desk',showing)
 show('printer',mode==='dead'&&!!(game.note||game.quip)&&!playing&&(!insert||showing))
 show('trivia',mode==='quiz'&&!playing&&!paused)
 if(home||playing)return
 text('s0',pad(game.score[0]));text('s1',pad(game.score[1]));text('goal',practice?'FREE COURT':run?'KING’S COURT '+(run.round+1)+'/'+roster.length+' · TO 5':'FIRST TO '+target)
 show('flash',live&&game.elapsed<1.28)
 if(live){
  text('role',side?'DEFENSE':'OFFENSE')
  text('seconds',practice?'∞':pad(Math.ceil(game.clock)))
  $('seconds').style.color=game.clock<4?'#ff7741':''
  text('flash',side?'Guard '+game.rival.name:practice?'Free court   /   No clock':run&&!game.log.length?'Rival '+(run.round+1)+' of '+roster.length+'   /   Your ball':'Your ball')
  text('read',side?(game.lock>.25?'Lockdown '+Math.round(game.lock/1.54*100)+'%':game.swipe?'Reaching':'Stay close'):
    game.look+'  ·  '+game.value+' PT')
  if(!touch)map()
 }
 if(mode==='quiz'){
  text('timer',pad(Math.ceil(game.quiz)))
  $('bar').style.transform='scaleX('+game.quiz/30+')'
  text('cpu',30-game.quiz>a.cpuTime?game.rival.name+' locked in':game.rival.name+' is thinking…')
 }
}
let pick=0
const slots=roster.map(()=>$('lineup').appendChild(document.createElement('i')))
function paintRival(){
 const r=roster[pick]
 text('rivalName',r.name);text('rivalTag',r.tag)
 text('jersey',r.number)
 slots.forEach((slot,i)=>slot.classList.toggle('selected',ladder||i===pick))
 text('rivalLabel',ladder?'King’s Court · all 5, first to 5':'Computer rival')
 text('play',ladder?'Play ladder ':COURT_REVIEW&&review?'Play 1v1 ':'Play solo ');$('play').append(Object.assign(document.createElement('b'),{textContent:'»'}))
 document.body.style.setProperty('--rival',r.color)
 text('cpuName',r.name.toUpperCase())
}
function pickRival(step){
 pick=(pick+step+roster.length)%roster.length
 const r=roster[pick]
 tv.setRival(r.id);game.rivalId=r.id;paintRival()
}
$('rivalPrev').onclick=()=>pickRival(-1)
$('rivalNext').onclick=()=>pickRival(1)
paintRival()
let tick=0,acc=0,previous=performance.now()
view=frame(game)
function animate(now){
 const dt=clamp((now-previous)/1000,0,.12);previous=now
 if(playing){
  reviewTime+=dt*.72
  const index=Math.floor(reviewTime*40)
  tv.draw(highlight[Math.min(index,highlight.length-1)],dt,true)
  if(index>=highlight.length+24)unpause()
 }else if(!paused){
  acc+=dt
  while(acc>=1/120){
   const old=game.mode
   if(practice&&old==='live')game.clock=14
   if(practice&&old==='dead'&&game.age>=(game.note?3.32:2))game.reset(0)
   else game.step(1/120,input())
   tick++;acc-=1/120
   if(tick%3===0||old!==game.mode){
    view=frame(game)
    if((game.mode==='live'||game.mode==='finish')&&tick%3===0){
     tape.push(view);if(tape.length>244)tape.shift()
    }
   }
  }
  tv.draw(view,dt)
 }
 hud()
 frameId=requestAnimationFrame(animate)
}
if(COURT_REVIEW&&review)window.courtQA={get run(){return run},get game(){return game},tv,get view(){return view},get tape(){return tape}}
show('loading',false)
let frameId=requestAnimationFrame(animate)
}
