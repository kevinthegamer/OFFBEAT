import {questions} from '../../../court/questions.js'
import {matches} from '../../../court/matcher.js'

// The short cards are the reward for separating from your defender.
// Keep hints authored so the prompt and a single clue fit above a phone keyboard.
const cards = [
 ['Rewind','Which app famously looped six-second videos?', 'Vine','V _ _ E'],
 ['On wax','Which rapper released “Hotline Bling”?','Drake','Toronto’s own'],
 ['The league','Which city do the Raptors play in?', 'Toronto','North of the border'],
 ['On screen','Which movie series features the red pill and the blue pill?', 'The Matrix','Neo wakes up.','matrix'],
 ['World tour','What city is home to the Eiffel Tower?', 'Paris','Capital of France'],
 ['Brain rot','Complete the line. “What are thoooose?” points at someone’s _____.','Shoes','Look down.','sneakers','kicks','feet','sandals','footwear','crocs'],
 ['On screen','What is the name of the cowboy toy in Toy Story?', 'Woody','Buzz is his best friend.'],
 ['The league','What team plays home games at Madison Square Garden in the NBA?', 'Knicks','New York','New York Knicks','NY Knicks'],
 ['Feed check','Which app uses a ghost as its logo?', 'Snapchat','Disappearing messages','snap','snap chat'],
 ['Rewind','What dance did a pair of arms swinging side to side bring to Fortnite?', 'Floss','Dental hygiene','flossing','the floss dance'],
 ['On wax','Complete the song title. “Old Town ____”', 'Road','Lil Nas X'],
 ['Feed check','Which website hosted “Charlie bit my finger” in 2007?', 'YouTube','Red play button','you tube','yt'],
 ['The league','What’s it called when you bounce the ball while moving?', 'Dribbling','D _ _ _ _ L _','dribble','a dribble'],
 ['Science','Which planet is known as the Red Planet?', 'Mars','Fourth from the sun'],
 ['Rewind','Name the green ogre who lives in a swamp.', 'Shrek','His best friend is Donkey.'],
 ['The league','What number did Michael Jordan wear for most of his Bulls career?', '23','Twenty-something','twenty three','twentythree'],
 ['On screen','Who lives in a pineapple under the sea?', 'SpongeBob','Square pants','SpongeBob SquarePants','sponge bob','sponge bob square pants'],
 ['On wax','Which artist has a fanbase called the Swifties?', 'Taylor Swift','Eras Tour','taylor','swift'],
 ['Feed check','Which app has a “For You” feed famous for dance trends?', 'TikTok','Two syllables. Sounds like a clock.','tik tok'],
 ['Food court','Which fruit is the main ingredient of guacamole?', 'Avocado','Green with a giant pit','avocados'],
 ['The league','How many points is a made free throw worth?', '1','The smallest score','one','one point','1 point'],
 ['On wax','What British singer opened a hit with “Hello, it’s me”?', 'Adele','The album was called 25.'],
 ['World tour','Which country is shaped like a boot?', 'Italy','Rome'],
 ['On screen','What color is the pill Neo takes to learn the truth?', 'Red','It’s the opposite of blue.','red pill'],
 ['Rewind','What animal is the Doge meme?', 'Dog','A Shiba Inu','shiba','shiba inu','doge'],
 ['On screen','Which sport do they play in Space Jam?', 'Basketball','You’re playing it.','hoops','basket ball'],
 ['Feed check','What does the P in FYP stand for?', 'Page','For You ____'],
 ['On wax','Which rapper is also known as Slim Shady?', 'Eminem','Marshall Mathers','marshall mathers'],
 ['Science','What gas do we breathe in to stay alive?', 'Oxygen','O₂','o2'],
 ['The league','Who was nicknamed the Black Mamba?', 'Kobe Bryant','24 in LA','kobe','bryant'],
 ['Food court','What color is the M in the McDonald’s logo?', 'Yellow','Golden arches','gold','golden'],
 ['Brain rot','Complete the meme. “Sir, this is a ____.”', 'Wendy’s','A redheaded mascot','wendys','wendy','wendy s'],
 ['Rewind','What do the two Ls in LOL stand for, in order?', 'Laughing Loud','The middle word is out.','laugh loud','laugh out loud','laughing out loud','laugh and loud','laughing and loud']
].map(([category,clue,answer,hint,...aliases])=>({category,clue,answer,hint,aliases}))
const numbers = [
 ['How many points did Kobe Bryant put up against Toronto in his famous 2006 game?',81,5],
 ['How many feet above the ground is a regulation NBA rim?',10,1],
 ['In what year did YouTube launch?',2005,2],
 ['In what year did the first iPhone go on sale?',2007,2],
 ['How many minutes of regulation time are in an NBA game?',48,4],
 ['In what year did the Raptors win their first NBA title?',2019,1],
 ['How many countries played in the 2022 men’s World Cup?',32,4],
 ['How many seconds are on a fresh NBA shot clock?',24,2],
 ['In what year did the first Shrek movie hit theaters?',2001,2],
 ['How many keys are on a standard full piano?',88,5]
].map(([clue,n,tolerance])=>({category:'Close counts',clue,answer:String(n),tolerance}))
const middle=[4,15,16,18,19,21,22,23,24,25,26,28,31,32,35,38,41]
const deep=[0,1,3,6,7,8,9,10,11,14,17,27,30,33,36,37,40]
export function deck(random){
 const seen=new Set()
 function take(pool){
  let available=pool.filter(q=>!seen.has(q.answer))
  if(!available.length){
   for(const q of pool)seen.delete(q.answer)
   available=pool
  }
  const q=available[Math.floor(random()*available.length)]
  seen.add(q.answer)
  return q
 }
 return (level,index)=>{
  if(index%5===4 && level!==0) return take(numbers)
  if(level===2 && index>2 && random()<.42) return {...take(deep.map(i=>questions[i])),rare:true}
  if(level && index>1 && random()<.68) return take(middle.map(i=>questions[i]))
  return take(cards)
 }
}
export function grade(q,guess){
 if(q.tolerance){
  if(!/^\d{1,5}$/.test(guess.trim()))return 0
  return Math.abs(Number(guess)-Number(q.answer))<=q.tolerance?1:0
 }
 if(matches(guess,q)) return 1
 // Forgive one edit on longer alphabetic answers. Keep numbers exact.
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 const a=norm(guess)
 if(!a)return 0
 for(const t of [q.answer,...q.aliases||[]]){
  const b=norm(t)
  if(b===a)return 1
  if(b.length<5 || Math.abs(a.length-b.length)>1 || /\d/.test(a+b))continue
  let i=0
  while(a[i]===b[i]) i++
  if(a.slice(i+Number(a.length>=b.length))===b.slice(i+Number(b.length>=a.length)))return .8
 }
 return 0
}
