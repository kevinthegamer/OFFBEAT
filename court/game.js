import {questions} from './questions.js';
import {dailyBoard} from './schedule.js';
import {matches} from './matcher.js';
const $=s=>document.querySelector(s), game=$('#game'),hud=$('#hud'),panel=$('#panel'),modal=$('#modal');
let boardDate,scene,mode,round,turn,side,scores,q,used,pool,rand,timer,deadline,paused,stage,delay,sound=true,ctx;
const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Toronto'}).format(new Date());
const btn=(text,id,alt=false)=>'<button class="btn '+(alt?'alt':'')+'" id="'+id+'">'+text+'</button>';
const icon=two=>'<svg viewBox="0 0 28 24" aria-hidden="true"><circle cx="'+(two?9:14)+'" cy="6" r="5"/><path d="M'+(two?0:5)+' 23v-3a9 8 0 0 1 18 0v3Z"/>'+(two?'<circle cx="20" cy="7" r="4"/><path d="M18 13Q28 12 28 23H20Q21 17 18 13"/>':'')+'</svg>';
function beep(freq=510,dur=.11){
 if(!sound||!window.AudioContext)return;
 ctx??=new AudioContext();
 const osc=ctx.createOscillator(),gain=ctx.createGain();
 osc.frequency.value=freq;osc.type='triangle';gain.gain.value=.1;gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+dur);
 osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+dur);
}
function volume(){
 $('#audio').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9H7L12 5V19L7 15H3Z"/><path d="'+(sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9L22 15M16 15L22 9')+'"/></svg>';
 $('#audio').setAttribute('aria-pressed',sound);
}
volume();$('#audio').onclick=()=>{sound=!sound;volume();beep()};
function home(){
 clearInterval(timer);clearTimeout(delay);stage='home';side=0;scene?.possession(0);
 game.className='home';hud.innerHTML='<div class="hero"><h1>DO YOU KNOW <em>BALL?</em></h1><p>Your screen time finally means something.</p></div>';
 panel.innerHTML='<div class="actions">'+btn(icon(false)+'Daily solo','solo')+btn(icon(true)+'Local 1v1','duel',true)+'</div><div class="small">7 shots <b>✦</b> 20 seconds each <b>✦</b> Internet trivia</div>';
 $('#solo').onclick=()=>start(false);$('#duel').onclick=()=>start(true);
}
function dialog(exit){
 if(stage==='question'){paused=deadline-performance.now();clearInterval(timer)}
 modal.innerHTML=exit?'<h2>Leave the court?</h2><p>Your current match will end.</p>'+btn('End match','end'):'<h2>How to play</h2><p>Read the clue, type your answer and shoot within 20 seconds. Close spellings count. Every bucket is worth two points.</p><p>Daily solo gives everyone the same seven clues. Miss and your rival scores. In local 1v1, pass the keyboard after each shot. Each player gets seven turns, including category picks and a word wheel. A miss scores zero.</p>';
 modal.innerHTML+='<p>'+btn(exit?'Resume':'Got it','close',true)+'</p>';
 $('#close').onclick=()=>modal.close();if(exit)$('#end').onclick=()=>{home();modal.close()};
 modal.showModal();
}
modal.onclose=()=>{if(stage==='question'){deadline=performance.now()+paused;runTimer();$('#answer').focus()}};
$('#brand').onclick=()=>stage==='home'||stage==='end'?home():dialog(true);
$('#help').onclick=()=>dialog(false);
function start(duel){
 beep();mode=duel;boardDate=day();turn=0;scores=[0,0];used=new Set();game.className='playing';
 let seed=Math.floor(Math.random()*2147483646)+1;
 rand=()=>((seed=seed*16807%2147483647)/2147483647);
 next();
}
function pick(a){return a[Math.floor(rand()*a.length)]}
function score(){
 hud.innerHTML='<div class="scores"><b>'+(mode?'P1':'YOU')+'</b><strong>'+scores[0]+'</strong><span>SHOT '+round+' / 7</span><strong>'+scores[1]+'</strong><b>'+(mode?'P2':'CPU')+'</b></div>';
}
const label=()=>mode?'Player '+(side+1):'Daily solo';
function next(){
 if(turn===(mode?14:7)){end();return}
 side=mode?turn%2:0;round=Math.floor(turn/(mode?2:1))+1;
 scene?.possession(side);score();stage='ready';
 pool=questions.filter(x=>!used.has(x));
 if(!mode){ask(dailyBoard(questions,boardDate)[turn]);return}
 const choice=[2,5].includes(round),wheel=[3,6].includes(round);
 panel.innerHTML='<div class="eyebrow">'+label()+' · '+(side?'Orange':'Teal')+'</div><h2>'+(choice?'Pick your category':wheel?'Word wheel':'Your ball')+'</h2><div class="actions"></div>';
 if(choice){
   let cats=[...new Set(pool.map(x=>x.category))];
   for(let i=0;i<3;i++){
     let cat=pick(cats);cats=cats.filter(c=>c!==cat);
     $('.actions').insertAdjacentHTML('beforeend',btn(cat,'cat'+i,i!==0));
     $('#cat'+i).onclick=()=>ask(pick(pool.filter(x=>x.category===cat)));
   }
 }else if(wheel){
   $('.actions').innerHTML='<div class="spinner"><div class="wheel">'+[2,3,1,2,3,1,2,3].map((v,i)=>'<b style="transform:rotate('+i*45+'deg) translateY(-28px)">'+v+'</b>').join('')+'</div></div>'+btn('Spin for letters','spin');
   panel.insertAdjacentHTML('beforeend','<p class="note">Spin to reveal one to three letters, then type the full answer.</p>');
   $('#spin').onclick=()=>{
    const slot=Math.floor(rand()*8);
    const count=[2,3,1,2,3,1,2,3][slot];
    $('.wheel').style.setProperty('--stop',(1440-45*slot)+'deg');
    $('#spin').disabled=true;$('.wheel').classList.add('spin');beep(350,.4);
    const item=pick(pool.filter(x=>x.answer.length>=7));
    delay=setTimeout(()=>{if(modal.open){modal.addEventListener('close',()=>{if(stage==='ready')ask(item,count)},{once:true})}else ask(item,count)},1350);
   };
 }else{
   $('.actions').innerHTML=btn('Show clue','ready');$('#ready').onclick=()=>ask(pick(pool));
 }
}
function ask(item,wheel=false){
 q=item;used.add(q);stage='question';beep(620);
 let hint='';
 if(wheel){
  const chars=[...new Set(q.answer.toUpperCase().match(/[A-Z0-9]/g))];
  const show=new Set();const n=Math.min(wheel,chars.length-1);while(show.size<n)show.add(chars.splice(Math.floor(rand()*chars.length),1)[0]);
  hint='<div class="mask" aria-label="Revealed letters">'+q.answer.toUpperCase().replace(/[A-Z0-9]/g,c=>show.has(c)?c:'_')+'</div>';
 }
 panel.innerHTML='<div id="time"></div><div class="eyebrow">'+label()+' &nbsp; / &nbsp; '+q.category+' &nbsp; <span class="clock">20</span>s</div><h2 id="clue">'+q.clue+'</h2>'+hint+'<form><input id="answer" maxlength="100" placeholder="Type your answer…" aria-labelledby="clue" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn">Shoot ↗</button></form>';
 $('form').onsubmit=e=>{e.preventDefault();if($('#answer').value.trim())submit(performance.now()>=deadline)};
 deadline=performance.now()+20000;runTimer();$('#answer').focus({preventScroll:true});
}
function runTimer(){
 clearInterval(timer);timer=setInterval(()=>{
  const left=Math.max(0,deadline-performance.now());
  $('.clock').textContent=Math.ceil(left/1000);$('.clock').classList.toggle('low',left<5000);
  $('#time').style.transform='scaleX('+left/20000+')';if(!left)submit(true);
 },60);
}
function submit(timeout){
 if(stage!=='question')return;clearInterval(timer);stage='result';
 const hit=!timeout&&matches($('#answer').value,q);
 if(hit)scores[side]+=2;else if(!mode)scores[1]+=2;
 scene?.shoot(side,hit);beep(hit?770:125,.35);turn++;
 panel.innerHTML='<div class="eyebrow">'+(hit?'Bucket! +2':(timeout?'Time’s up':'Miss')+(mode?'':' · CPU +2'))+'</div><h2>'+q.answer+'</h2><p class="note">'+q.reveal+'</p><div class="actions">'+btn(turn===(mode?14:7)?'Final score':mode?'Pass the ball':'Next shot','next')+'</div>';
 score();$('#next').onclick=next;
}
function end(){
 stage='end';let winner=scores[0]===scores[1]?'Draw':mode?(scores[0]>scores[1]?'Player 1':'Player 2')+' wins':scores[0]>scores[1]?'You know ball!':'Run it back!';
 panel.innerHTML='<div class="eyebrow">Final · '+scores.join(' – ')+'</div><h2>'+winner+'</h2><div class="actions">'+btn('Share score','share')+btn('Home','back',true)+'</div><p class="note" id="status"></p>';
 $('#back').onclick=home;$('#share').onclick=async()=>{
   const local=location.protocol==='file:'||/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
   const text='OFFBEAT · Do You Know Ball? '+(mode?'Local 1v1':boardDate)+' · '+scores.join('–')+' 🏀 '+(mode?winner:'Can you beat my '+scores[0]/2+'/7?')+(local?'':' '+location.href.split(/[?#]/)[0]);
   try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);$('#status').textContent='Score copied!'}}catch(e){if(e.name!=='AbortError')$('#status').textContent=text}
 };
}
home();
import('./scene.js').then(s=>{scene=s;scene.possession(side)}).catch(e=>console.error('Court unavailable',e));
