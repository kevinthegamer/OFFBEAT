// One call per break. A dead ball can trigger a specific observation, never
// a new award or roll. Each possession only counts for its own side.
export function courtside(log) {
 const last=log.at(-1)
 if(!last||last.side)return null
 const home=log.filter(p=>!p.side)
 function streak(test){
  let n=0
  for(let i=home.length-1;i>=0&&test(home[i]);i--)n++
  return n
 }
 if(streak(p=>p.early&&p.correct&&p.planted)===3)
  return {speaker:'Script Dept.',line:'Three right. Zero steps. Want me to email you the ball?',desk:true}
 if(streak(p=>p.open&&!p.points&&!p.correct&&p.lane)===3)
  return {speaker:'Dre Two Takes',line:'I’ll end the clip at the crossover.'}
 if(streak(p=>p.move==='Three'&&p.points)===3)
  return {speaker:'Script Dept.',line:'We painted the rest of the court, too.',desk:true}
 if(streak(p=>p.label==='Clock')===2)
  return {speaker:'Next',line:'I was next when I was seventeen.'}
 if(streak(p=>p.open&&!p.points)===3)
  return {speaker:'Miss Pat',line:'I had the pen out and everything.'}
 if(last.points&&home.slice(-4,-1).length===3&&home.slice(-4,-1).every(p=>p.open&&!p.points&&!p.correct&&p.lane))
  return {speaker:'Dre Two Takes',line:'Wait. Do that again. I stopped filming.'}
 return null
}
