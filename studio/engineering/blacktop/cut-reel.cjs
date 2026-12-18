// Run node cut-reel.cjs after record-game.cjs, record-game.cjs --features
// and record-creators.cjs. Only captured picture, sound and the bundled typefaces
// are used. No game runtime, scene reconstruction or external asset downloads.
const {execFileSync}=require('node:child_process')
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
process.chdir(__dirname)
const game='proof/blacktop.mp4', features='takes/features.mp4', rivals='proof/creators.mp4'
const destination='proof/showcase.mp4'
const fps=60, frame=t=>Math.round(t*fps), seconds=n=>+(n/fps).toFixed(6)
const exec=(bin,args)=>execFileSync(bin,args,{maxBuffer:72*1024*1024})
const media=file=>JSON.parse(exec('ffprobe',['-v','error','-show_streams','-of','json',file])).streams
function lengthOf(file){
  const streams=media(file),v=streams.find(x=>x.codec_type==='video')
  assert.equal(v.avg_frame_rate,'60/1')
  assert(v.width===1280&&v.height===720&&streams.some(x=>x.codec_type==='audio'))
  return Number(v.nb_frames)
}

// Find the four exact title/drive cuts from the gold BALL? lettering, so GPU
// timing differences do not leak a flash of the next title into a celebration.
function menus(){
  const raw=exec('ffmpeg',['-v','error','-i',rivals,'-vf','crop=270:110:120:380,scale=54:22','-pix_fmt','rgb24','-f','rawvideo','-'])
  let spans=[],size=54*22*3,start=null
  for(let off=0;off<raw.length;off+=size){
    let n=0
    for(let j=off;j<off+size;j+=3)
      if(raw[j]>180&&raw[j+1]>145&&raw[j+2]<105)n++
    const t=off/size
    if(n>230&&start===null)start=t
    if(n<=230&&start!==null){if(t-start>25)spans.push([start,t]);start=null}
  }
  assert.equal(spans.length,4,'Expected four recorded menu cuts')
  return spans
}

// Read the question stripe from the first-to-five capture. Labels end before
// a question appears, even if a new recording starts a few frames later.
function questions(){
  const raw=exec('ffmpeg',['-v','error','-i',game,'-vf','crop=400:152:780:128,scale=80:38','-pix_fmt','rgb24','-f','rawvideo','-'])
  const spans=[],size=80*38*3
  let start=null
  for(let off=0;off<raw.length;off+=size){
    let lit=0
    for(let j=off;j<off+size;j+=3)if(raw[j]>200&&raw[j+1]>168&&raw[j+2]<90)lit++
    if(lit>450&&start===null)start=off/size
    if(lit<=450&&start!==null){
      if(off/size-start>30)spans.push([start,off/size])
      start=null
    }
  }
  assert.equal(spans.length,3,'Question stripe detection failed')
  return spans
}

// The browser markers use wall time. Compositor timestamps can drift during
// capture, so snap the replay edit to the actual red bug in its marker window.
function replayBounds(marker){
  const seek=frame(marker)-30,size=30*8*3
  const raw=exec('ffmpeg',['-v','error','-ss',String(seconds(seek)),'-i',features,'-vf','crop=100:30:52:30,scale=30:8','-pix_fmt','rgb24','-f','rawvideo','-'])
  let first=null
  for(let offset=0;offset<raw.length;offset+=size){
    let red=0
    for(let j=offset;j<offset+size;j+=3)if(raw[j]>150&&raw[j+1]<110&&raw[j+2]<95)red++
    const n=seek+offset/size
    if(red>120&&first===null)first=n
    if(red<=120&&first!==null){
      if(n-first>140)return [first,n]
      first=null
    }
  }
  throw Error('Cannot locate the native replay bug near the Replay marker')
}

const labels=[
  ['#4ce8ce','07','OFFENSE','CROSSOVER DUNK'],
  ['#ff7741','03','DEFENDER’S VIEW','CONTEST THE SHOT'],
  ['#4ce8ce','07','AUTOMATIC CAMERA','WING TO WING'],
  ['#b6f23a','11','QUICK FIRST STEP','DASH'],
  ['#ac8bff','24','STEPBACK THREE','MIRROR'],
  ['#ff7a1a','00','STRAIGHT TO THE RIM','FUSE'],
  ['#e6b443','88','HESITATION THREE','REWIND'],
  ['#ffd52a','11','FIRST TO ELEVEN','CLOSE COUNTS']
]

async function graphics(tmp){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const fonts=fs.readFileSync('Blacktop.html','utf8').match(/@font-face\{[^}]+\}/g)
    assert(fonts?.length>=2,'Expected embedded game fonts')
    const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}})
    const css=fonts.join('')+`
      * {box-sizing:border-box;margin:0}
      body {background:transparent;color:#fff0cf;font:22px Cond;overflow:hidden}
      .flag {display:flex;width:max-content;align-items:stretch;transform:skewX(-10deg);
        background:#180f1deb;box-shadow:0 5px #110914a8;height:67px;margin:5px 14px}
      .number {font:47px/64px Poster;letter-spacing:-1px;background:var(--c);width:72px;text-align:center;color:#160e1c}
      .type {padding:5px 19px 6px 15px;border-bottom:3px solid var(--c)}
      .type small {display:block;font:15px/18px Cond;letter-spacing:1.5px;color:var(--c)}
      .type b {font:29px/34px Poster;letter-spacing:.3px}
      .flag:after {content:"";width:6px;margin:0 -11px 0 5px;background:var(--c);box-shadow:10px 0 var(--c)}
      #slate {width:1280px;height:720px;background:linear-gradient(#170f1b 0 12%,transparent 12% 70%,#170f1b 87% 100%)}
      header {height:96px;background:#170f1b;display:flex;align-items:center;justify-content:space-between;
        padding:0 46px;border-bottom:5px solid #ffd52a}
      header b {font:40px Poster;transform:skewX(-9deg)}
      header strong {color:#ffd52a;font:22px Cond;letter-spacing:.18em}
      header i {color:#ffd52a;font-style:normal}
      .r {position:absolute;top:95px;height:475px;border-right:7px solid #170f1b}
      .card {position:absolute;top:475px;width:244px;border-bottom:5px solid var(--c);text-align:center;
        font:41px/64px Poster;background:#170f1bf2;transform:skew(-10deg);box-shadow:4px 6px #170f1b88}
      .card b {float:left;width:66px;background:var(--c);color:#170f1b;font-weight:normal}
      footer {position:absolute;top:563px;width:100%;font:114px/130px Poster;letter-spacing:-.025em;text-align:center;
        transform:skewX(-10deg);text-shadow:5px 4px #4f2433}
      footer span {color:#ffd52a}
      footer:after,footer:before {content:"";display:inline-block;height:82px;width:44px;margin:0 30px;
        background:repeating-linear-gradient(90deg,#ffd52a 0 9px,transparent 9px 16px)}
    `
    const render=async (html,width,height,name)=>{
      await page.setContent('<style>'+css+'</style>'+html)
      await page.evaluate(()=>document.fonts.ready)
      assert(await page.evaluate(()=>document.fonts.check('30px Poster')))
      await page.screenshot({path:path.join(tmp,name+'.png'),omitBackground:true,clip:{x:0,y:0,width,height}})
    }
    for(const [i,[color,num,tag,title]] of labels.entries()){
      await render(`<div class="flag" style="--c:${color}"><div class="number">${num}</div><div class="type"><small>${tag}</small><b>${title}</b></div></div>`,410,82,i)
    }
    // The four windows contain cropped footage from the opening defensive check.
    const names=labels.slice(3,7).map(([color,num,,name],i)=>
      `<div class="r" style="left:${i*320+316}px"></div><div class="card" style="--c:${color};left:${i*320+38}px"><b>${num}</b>${name}</div>`).join('')
    await render(`<div id="slate"><header><b>OFFBEAT <i>TV</i></b><strong>DO YOU KNOW BALL?</strong></header>${names}<footer>CREATOR <span>LINEUP</span></footer></div>`,1280,720,'lineup')
  }finally{await browser.close()}
}

async function cut(tmp){
  const m=JSON.parse(fs.readFileSync('takes/chapters.json','utf8'))
  for(const k of ['Rivals','Shot 1','Question 2','Shot 3','Script Machine','Defense 3','Shot 4','Final','Replay'])
    assert(Number.isFinite(m[k]),'Missing marker '+k)
  const gEnd=lengthOf(game),fEnd=lengthOf(features),rEnd=lengthOf(rivals)
  const cards=menus(),q=questions()
  console.log({cards,q,gEnd,fEnd,rEnd})
  const args=['-nostdin','-hide_banner','-loglevel','error','-y','-filter_complex_threads','4']
  const fx=[],tags=[],chapters=[],segments=[]
  let inputCount=0,total=0
  const input=(source,start,n)=>{
    args.push('-threads','2','-ss',String(seconds(start)),'-t',String(seconds(n+2)),'-i',source)
    return inputCount++
  }
  const png=id=>{
    args.push('-i',path.join(tmp,id+'.png'))
    return inputCount++
  }
  const chapter=(title,n=0)=>chapters.push({time:+seconds(total+n).toFixed(3),title})
  const tag=(id,start,n)=>tags.push({id,start:start+total,n})
  // Each piece has a fixed frame and sample budget. Compensate for source audio
  // starting after the title, and keep AAC padding out of the following cut.
  function segment(source,start,end,options={}){
    const s=segments.length,n=end-start+(options.tail||0)
    const i=source===null?null:input(source,start,end-start)
    assert(n>0&&Number.isInteger(n))
    if(i!==null)fx.push(`[${i}:v]trim=end_frame=${end-start},setpts=PTS-STARTPTS,setsar=1,format=yuv420p,${options.grade||''}tpad=stop_mode=clone:stop=${options.tail||0},trim=end_frame=${n}[v${s}]`)
    const a=options.sound??i
    fx.push(`[${a}:a]aresample=48000:async=1:first_pts=0,aformat=channel_layouts=stereo,${options.audio||''}apad,atrim=end_sample=${n*800},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${seconds(n-4)}:d=0.066[a${s}]`)
    segments.push(`[v${s}][a${s}]`)
    total+=n
  }

  // Live selector. The title is silent before tipoff, so bring the recorded
  // dribbles forward under it. Match audio is otherwise left in sync.
  const open=frame(m.Rivals)-8,menuEnd=frame(m['Shot 1'])-47
  chapter('Pick a rival')
  segment(features,Math.max(0,open),menuEnd,{sound:input(rivals,cards[3][1]+4,112),audio:'atrim=end_sample=88000,aloop=loop=3:size=88000,volume=0.68,'})

  const inPoint=frame(.76),entry=q[0][0]-frame(2.40),guard=q[1][0]-frame(3.62),wing=q[2][0]-frame(7.40)
  chapter('Crossover dunk',entry-inPoint)
  chapter('Type the answer',q[0][0]-inPoint)
  chapter('First-person defense',guard-inPoint)
  chapter('Left wing to right wing',wing-inPoint)
  chapter('Game-winning three',q[2][0]-inPoint)
  tag(0,entry-inPoint,119)
  tag(1,guard-inPoint,134)
  tag(2,wing-inPoint+36,136)
  segment(game,inPoint,gEnd-8)

  chapter('Creator lineup')
  // Use a four-way split of the first defensive check. Only these brief title
  // portraits run in half time. All four highlights play at recorded speed.
  const poster=96
  for(const [j,[,start]] of cards.entries()){
    const count=poster/2,k=input(rivals,start+2,count)
    fx.push(`[${k}:v]trim=end_frame=${count},crop=320:456:480:98,setpts=(PTS-STARTPTS)*${poster}/${count},fps=60,tpad=stop_mode=clone:stop=4,trim=end_frame=${poster},setsar=1[p${j}]`)
  }
  fx.push('[p0][p1][p2][p3]hstack=inputs=4,pad=1280:720:0:90:color=0x170f1b[wall]')
  fx.push(`[wall][${png('lineup')}:v]overlay=0:0:format=auto,format=yuv420p[v${segments.length}]`)
  segment(null,0,poster,{sound:input(game,gEnd-100,poster)})
  for(const [i,[,start]] of cards.entries()){
    const end=(cards[i+1]?.[0]??rEnd)-2
    chapter(labels[i+3][3][0]+labels[i+3][3].slice(1).toLowerCase()+' · '+labels[i+3][2].toLowerCase())
    tag(i+3,1,i===3?160:106)
    segment(rivals,start+1,end)
  }

  const [bugIn,bugOut]=replayBounds(m.Replay)
  const replayIn=bugIn+2,replayOut=bugOut-17
  const scoreIn=bugIn-frame(m.Replay-m.Final)+6,scoreOut=bugIn-5
  const extra=42
  console.log('Replay bug',seconds(bugIn),seconds(bugOut))
  const reserved=replayOut-replayIn+scoreOut-scoreIn+extra
  const stop=frame(m['Defense 3'])-12
  const pre=Math.max(frame(m['Question 2'])-109,stop+reserved+total-frame(84.95))
  assert(pre<frame(m['Question 2'])-12,'Not enough room for the numerical question')
  chapter('First to 11 · numeric trivia')
  if(frame(m['Question 2'])-pre>=76)tag(7,0,frame(m['Question 2'])-pre-8)
  chapter('The third straight three',frame(m['Shot 3'])-pre)
  chapter('Script Machine',frame(m['Script Machine'])-pre)
  segment(features,pre,stop)
  chapter('Game winner · instant replay')
  // Use sound from the same made shot under its otherwise silent slow replay.
  const shotAudio=input(features,frame(m.Final)-255,201)
  segment(features,replayIn,replayOut,{sound:shotAudio,audio:'atempo=0.72,'})
  chapter('Final score')
  // The compositor can hold the first translucent frame of this still panel.
  // Lift its contrast at the end without obscuring or replacing the real score.
  segment(features,scoreIn,scoreOut,{tail:extra,grade:'eq=contrast=1.43:brightness=0.115,'})

  assert(total>=65*fps&&total<=85*fps,'Out-of-range running time')
  console.log(seconds(total)+'s',chapters)
  fx.push(segments.join('')+`concat=n=${segments.length}:v=1:a=1[master][mix]`)
  let v='master'
  for(const [i,{id,start,n}] of tags.entries()){
    const art=png(id),out='flag'+i
    // Stay on the strip of court between the radar and the controls.
    const x=`130-555*pow(max(0,1-(n-${start})/12),3)-555*pow(max(0,1-(${start+n}-n)/10),2)`
    fx.push(`[${v}][${art}:v]overlay=x='${x}':y=614:enable='between(n,${start},${start+n})'[${out}]`)
    v=out
  }
  fx.push(`[${v}]fps=60,fade=out:start_frame=${total-16}:nb_frames=16,format=yuv420p[video]`)
  fx.push(`[mix]volume=8dB,alimiter=limit=0.86:level=false:latency=true,afade=t=out:st=${seconds(total-22)}:d=0.36[sound]`)
  await graphics(tmp)
  execFileSync('ffmpeg',[...args,'-filter_complex',fx.join(';'),'-map','[video]','-map','[sound]',
    '-c:v','libx264','-crf','21','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',
    '-metadata','title=Do You Know Ball? – OFFBEAT TV',destination],{stdio:'inherit'})
  const streams=media(destination),video=streams.find(s=>s.codec_type==='video'),audio=streams.find(s=>s.codec_type==='audio')
  assert(Math.abs(+video.nb_frames-total)<3,'Video frame count drift')
  assert(Math.abs(+video.duration- +audio.duration)<.05,'A/V duration drift')
  exec('ffmpeg',['-v','error','-xerror','-i',destination,'-f','null','-'])
  fs.writeFileSync('proof/showcase.json',JSON.stringify(chapters,null,2)+'\n')
  console.log('Checked H.264 + AAC',video.nb_frames,'frames',video.duration,'seconds')
}
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'offbeat-titles-'))
cut(tmp).catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>fs.rmSync(tmp,{recursive:true,force:true}))
