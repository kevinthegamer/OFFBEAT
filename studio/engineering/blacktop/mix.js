// All sounds synthesized locally. No media requests or samples.
export function mixDesk(){
 let ctx,master,noise,crowd,on=true,state='',level=0,last={}
 const LEVEL={title:.02,live:.05,quiz:.02,finish:.06,dead:.045,over:.03,paused:0}
 function start(){
  if(!window.AudioContext)return
  if(!ctx){
   try{ctx=new AudioContext()}catch{return}
   master=ctx.createGain();master.connect(ctx.destination)
   master.gain.value=on?.42:0
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   let d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   // Live court bed: a low murmur of filtered noise that breathes slowly.
   const src=ctx.createBufferSource();src.buffer=noise;src.loop=true;src.playbackRate.value=.77
   const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=900;low.Q.value=.7
   const body=ctx.createBiquadFilter();body.type='peaking';body.frequency.value=420;body.Q.value=.8;body.gain.value=4
   crowd=ctx.createGain();crowd.gain.value=0
   const lfo=ctx.createOscillator(),depth=ctx.createGain()
   lfo.frequency.value=.23;depth.gain.value=.008
   lfo.connect(depth);depth.connect(crowd.gain)
   src.connect(low);low.connect(body);body.connect(crowd);crowd.connect(master)
   src.start();lfo.start()
  }
  ctx.resume().catch(()=>{})
 }
 function ring(hz,end,duration,vol,grain=0,delay=0){
  const o=grain?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain()
  let f
  if(grain){
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.Q.value=grain
   o.buffer=noise;o.connect(filter);filter.connect(g);f=filter.frequency
  }else{o.connect(g);f=o.frequency}
  const t=ctx.currentTime+delay
  f.setValueAtTime(hz,t);f.exponentialRampToValueAtTime(end,t+duration)
  g.connect(master)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008)
  g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.start(t);o.stop(t+duration)
 }
 // The crowd follows the possession. Reactions ride on top, then settle back to the bed.
 function swell(peak,hold){
  if(!crowd)return
  const t=ctx.currentTime,g=crowd.gain
  g.cancelScheduledValues(t);g.setTargetAtTime(peak,t,.06);g.setTargetAtTime(level,t+hold,.5)
 }
 function mood(next){
  if(!crowd||next===state)return
  state=next;level=LEVEL[next]??.045
  crowd.gain.cancelScheduledValues(ctx.currentTime)
  crowd.gain.setTargetAtTime(level,ctx.currentTime,next==='quiz'?.25:.45)
 }
 function play(name){
  if(!ctx||!on)return
  const now=ctx.currentTime
  if(now-(last[name]??-1)<.07)return
  last[name]=now
  switch(name){
   case 'bounce':ring(142,52,.21,.69);ring(620,150,.15,.48,1);ring(1470,580,.09,.3,2);break
   case 'squeak':ring(1880,740,.13,.56,23);ring(1180,2460,.19,.4,22,.06);break
   case 'check':ring(261,261,.18,.25);ring(392,392,.27,.27,0,.08);break
   case 'quiz':ring(600,2400,.23,.23,.65);ring(740,370,.19,.37);break
   case 'wrong':ring(166,73,.33,.32);ring(174,68,.43,.24);break
   case 'right':ring(659,659,.24,.28);ring(988,988,.37,.23,0,.09);break
   case 'release':ring(900,520,.16,.09,3);break
   case 'block':ring(330,230,.9,.15,3,.05);swell(.085,.5)
   case 'rim':ring(335,280,.21,.44);ring(880,420,.15,.83,.9);ring(670,630,.29,.19);break
   case 'paper':
    ring(2190,2360,.115,.086);ring(2720,2570,.12,.066)
    for(let n=0;n<9;n++)ring(1640,665,.046,.18,2,.33+n*.065)
    ring(528,420,.08,.16,0,1);break
   case 'horn':for(let i=1;i<7;i++)ring(143*i,142*i,.74,.18/i);break
   case 'dunk':ring(335,280,.21,.44);ring(880,420,.15,.83,.9);ring(670,630,.29,.19)
   case 'swish':ring(4900,1300,.52,.58,.72);ring(960,1550,1.65,.31,1.6,.13);ring(550,680,1.85,.39,1.2,.2)
    ring(520,760,1.3,.2,.8,.12);ring(1250,1500,1.0,.1,.6,.18);swell(.11,.8);break
   case 'next':ring(1320,1320,.05,.1);ring(1760,1760,.05,.08,0,.06);break
   case 'end':[196,294,392,493,587].forEach((f,i)=>ring(f,f,.6,.26,0,.114*i));swell(.1,1.2);break
  }
 }
 return {play,start,mood,toggle(){on=!on;start();if(master)master.gain.value=on?.42:0;return on}}
}
