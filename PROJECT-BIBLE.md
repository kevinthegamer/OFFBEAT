# Do You Know Ball — project bible

This is the creative handoff for the game. It follows the project from its original cultural trivia premise to playable streetball and records the standard for the finished game.

The solo release candidate described here is the first-to-five build. The default branch at the time of this handoff still carries an earlier playable snapshot. Treat descriptions of current release rules below as documentation of the candidate. Visual parity with the reference stills remains open.

## Read by topic

- [Why the park exists](#why-the-park-exists)
- [The people at the park](#the-people-at-the-park)
- [One possession and the Script Machine](#one-possession-and-the-script-machine)
- [What makes a good question here?](#what-makes-a-good-question-here)
- [What the game should look and feel like](#what-the-game-should-look-and-feel-like)
- [Footwork investigation](#footwork-investigation)


## Why the park exists


### The pitch in one possession

Imagine a defender on the floor, a clear route to the rim and a question you ought to know. You can practically hear the audio. Your hands are already celebrating. You type the wrong thing. The cut goes to the guy with a camcorder. “I’ll end the clip at the crossover.”

That is the game in miniature. Movement buys a better opportunity. Recognition can finish it. Someone on the sideline saw the whole thing. The joke still works if the sound is off. This is an illustration of the tone. The actual callback requires a pattern across multiple plays.

**Do you know ball?** has two readings. One asks whether you can play. The other asks whether you recognize a reference so specific that the person who sent it knew exactly which friend to ask. The basketball court makes both questions literal. The best session gives you a play worth retelling and a name in mind to send it to.

The original campaign thought was “Your screen time finally means something.” A sharp player might recognize a five-second clip from years ago before the ball even leaves a hand. A player with a completely different feed should still compete through everyday knowledge, music, sport, film and good defense. The current title tells a newcomer what to do first. “Shoot. Answer trivia to score.”

### What changed during development

| Conversation | What survived | Where to draw the line |
| --- | --- | --- |
| A friend's original OFFBEAT release and reverse-trivia inspiration | An unexpected answer or an unlikely bit of knowledge can be valuable. | The launch game scores a correct basketball play. It does not compute a rarity price for anything somebody types. |
| A daily culture quiz | The short typed answer, pressure, reveal and urge to challenge one friend. | Seven prompts per day belongs to an earlier design. Solo now means a real matchup against a CPU plus a personal record. |
| “Name the reference” out of context | Occasionally drop a familiar sound or phrase into the wrong situation. | The first all-indirect pitch moved too far from direct trivia. Give people an answerable word, phrase, scene or question. |
| A cinematic streetball show | A gather, a moment to type, then a payoff in the same play. The old RPG checkpoint was the timing reference. | Give control to the player before the question. A long cutscene before every answer would erase the choice. |
| A playable half court | Dribble, move, cross, call Shoot any time, or earn an automatic opening. Defend on the next possession. | No basketball-only filler mode in the public game. The question changes something on court. |
| An arcade sports parody | A neighborhood broadcast that can notice how you play. The referee treats an obsolete computer as a senior official. | Keep it original, dry and occasional. An imitation of another game's presenter, a real streamer cameo or a wall of meme captions would swamp the people at this park. |
| A wider competitive game | Teams, surprise formats, local play and winner-stays challenges have a place in the long-term plan. | The release decision is one solo match, first to five. A rival picker changes the opponent only. |

### What counts as success

Discovery, repeat play and useful community contributions come first. A personal record is enough for the first release. A daily obligation, a payment screen, an account and a global leaderboard would each add a new reason to leave. No audience validation or growth numbers are implied.

Run a cold playtest without explaining the premise. Within about ten seconds the player should know how to start, who guards them and why they will be typing. Watch the first five minutes.

- Can they choose between getting open and taking the question immediately?
- After a correct answer that came too late, can they tell you why it earned style but missed the basket?
- Can they make a stop on purpose and tell when it is their ball?
- Did somebody who rarely uses social media have a way in? Did the person who lives online get a moment that felt made for them?
- Ask which play, regular or question they would tell somebody about. Ask who. An unprompted specific name is more useful than a generic promise to share.

Record observed behavior separately from predictions. Human feedback matters more than the number of automated passes. Preserve the play that caused a reaction so the next agent can reproduce it.

### Decisions still open

The approved art direction has yet to be fully matched in live gameplay. Movement and the high rear camera improved considerably. The last explicit creative rating was five out of ten. That is a qualitative review of an earlier build, never a measured completion percentage. Keep that gap visible. A successful release smoke test does not settle art direction.

The next creative decisions include whether a late or partially correct answer should have a chance on an open shot, how much influence a beaten defender retains, whether three blocks should turn the ball over, the first human match format, and which supporting characters should get animation. Read the experiments before revisiting them. None is a prerequisite for the current solo game.

## The people at the park


### What the audience should believe

Everyone here has somewhere else to be. Nobody leaves. The scorekeeper has a permanent record. The cameraman has a less permanent one. A man has been calling next for most of his adult life. The referee trusts a machine that looks older than the players. Every one of them would be here if the player stayed home.

Play it as a local broadcast taking a neighborhood game very seriously. Let the fourth wall crack for one beat. Somebody can notice a menu, a replay or an absurd statistic. They should also have a reason to care. The park has its own history, and the player gets to join it. There is no fixed city, origin myth or supernatural explanation in the release.

**Reading the cast.** Six players have rendered rigs. The referee has a desk scene. A line of text does not mean that speaker has a dedicated model, animation or recorded voice. The character details below give writers a consistent point of view. The current [roster](studio/engineering/blacktop/roster.js) and [courtside triggers](studio/engineering/blacktop/courtside.js) show precisely what players can encounter.

### The original rivalry

**[Seven · 07](studio/engineering/blacktop/proof/sheets/seven.jpg)** is the player. Loose teal sleeves, wrist tape, white shoes, short braid tails. He wants you to commit first. Watch his shoulder and the half smile, then watch his feet. His weakness is waiting for a reaction the clock will never give him. He has an ear for a sample and a terrible memory for song titles. He will keep humming after the miss.

**[Check · 03](studio/engineering/blacktop/proof/sheets/check.jpg)** is the first opponent. Burnt orange, white headband, square shoulders. He watches the hips and offers a tempting gap. He remembers which way Seven beat him. A genuinely fresh change of pace can catch him shading the wrong lane. He remembers the original clip, the year and who showed it to him. He will correct Seven’s story even when he has to give up the last word.

**Unproduced opening beat.** Seven is humming the tune he just failed to name. Check finishes it under his breath. Seven stops dribbling for one beat. Check pokes the ball loose. Stage it before control passes to the player if it ever gets made. The moment tells you they have history without a paragraph of backstory or an unfair turnover.

### Four playable creator rivals

The original request was for the recognition and unpredictability of a streamer's surprise appearance. These characters have their own jobs, motives, looks and tells. Never assign a real person's identity, voice or backstory to a rig.

| Rival | What they want from the footage | What a player can read |
| --- | --- | --- |
| [Dash · 11](studio/engineering/blacktop/proof/sheets/dash.jpg) | A speed streamer wants a personal best on the timer. | Weather the first two seconds of the drive. He crowds the ball and takes longer to recover from a fresh fake. |
| [Mirror · 24](studio/engineering/blacktop/proof/sheets/mirror.jpg) | A photographer wants the angle, even after getting scored on. | Stay attached through the wing stepback. Take the cushion when he gives it. |
| [Fuse · 00](studio/engineering/blacktop/proof/sheets/fuse.jpg) | A stunt challenger cares about the landing. | Pick up his straight drive early. He gives up outside space to protect the paint. |
| [Rewind · 88](studio/engineering/blacktop/proof/sheets/rewind.jpg) | A deadpan editor wants the clean take and control of the cut. | Close during his hesitation before the three. On offense, beat his late first read. |

Dre films the whole park. Rewind is the opponent trying to edit his own reputation. Keep the two voices distinct.

### The crew that can interrupt play

**The Ref and the Script Machine** are a comedy duo. He brought the computer from home. He still keeps the box. It is a yellowed CRT and a noisy dot-matrix printer on a folding table. He looks over his glasses to read something he already knows. A whistle, an intolerably official slip of paper, one ordinary sentence. The machine is funniest when the number is true.

The founding example was a player who calls trivia instantly, barely dribbles and keeps answering correctly. An early rehearsal printed four correct answers and zero dribbles. The live version looks for three early correct attempts with almost no travel. It never diagnoses cheating. The alternate silent take has the ref simply offer to hold the ball. Save elaborate interventions for testing.

**Dre Two Takes** has been taping over the same cassette since June. He loves his friends and loves a good edit even more. Three beautiful crossovers followed by three open wrong-answer misses earn a merciful cut. When Seven finally converts, Dre may have stopped filming. He wants a highlight and accidentally tells you the truth.

**Miss Pat** keeps the scorebook in ink. The ref checks her book before challenging it, even if the computer disagrees. A premature celebration makes her lift the pen. On the third open miss, the fact she had the pen out is the whole joke.

**Next** brought his own ball in case that was the delay. He roots for regulation. Two offensive shot-clock violations are a personal injury to this man. An overtime scene could show him quietly unlacing his sneakers.

Only the Ref has a dedicated cutaway today. The others above can speak through text. [Inspect the existing scene](studio/engineering/blacktop/proof/game-script.jpg).

### Characters still in development

| Role | Their business at the park | Moment worth protecting |
| --- | --- | --- |
| Unc | Remembers every game a little better than it happened. | The second Dre starts recording, an old layup becomes a dunk. “Unc” can also be a player title. |
| Cal, second referee | A retired surveyor with a tape measure. He can run the floor while the first ref consults the CRT. | He once stopped a championship to prove the arc was two inches short. He painted it. Cal superseded the earlier Jo pitch. |
| DJ Relay | The woman in the purple tracksuit turns every call on her radio show into a women's versus men's basketball debate. She backs her WNBA five against anybody. | Her producer stopped booking weather guests. She can identify a play from one freeze frame. Let her prove it. |
| Mr. Lee | Corner-store owner and sponsor of both teams. Prints yesterday's scores on receipts. | His security camera has the only clean baseline angle. Every replay ends with a lunch special. |
| Lunch Break Lou | The local gym menace. Gray tee, one knee sleeve, no warmup, ordinary build. Calls everybody “boss.” | He checks the wall clock first. He has twenty minutes before his shift and spends nineteen getting to the same right elbow. |

**Lou is the last recurring addition requested.** In pickup he tells Check he can only play one. Three identical bank shots later Dre finally switches on the camera. Deny his right shoulder in a longer challenge and he counters with a left-handed floater. As a future teammate he sets a perfect screen, points to the opening and says “There you go, boss.” He knows local commercials from one line and calls every social network Facebook. After a win he offers somebody a ride. Never reveal his ratings or settle where he played. His ordinary appearance and extraordinary timing do the work.

Zip, the bike courier, was parked because the occupation alone did not create a reason for a scene. Give a regular a private obsession, a relationship with someone else and a reason to turn up. Their background can inform the character. The joke should come from a choice they make.

### Guest book · proposals only

The surprise is that somebody already in the story can really play. The old disguised-hooper commercial was a reference for that reveal. Build an original person with a fair matchup. One short entrance at an opening or dead ball, visible stakes, a skip on repeats and an equivalent cue with sound muted.

- **Tournament final, DJ Relay.** Establish her two-note station ID and purple waveform twice. The commentary goes quiet. Check hands her his spare shoes. Two taps on the mic and you recognize the guest before her name appears.
- **Winner stays, The Locksmith.** The caretaker has been closing the gate a panel at a time. After three wins he drops his keys into the trophy cup and takes next. He stays home on the first fake.
- **Pairs, Overtime Val.** A retired wrestling announcer gives back the mic and rolls off a screen. The pass determines who takes the question. Both teams get equivalent opportunities.
- **Solo exhibition, Side B.** The ancient trick-shot reel ends. Its star is standing behind the camera. Dre hands it over. A replay or the accessible recap could unlock his optional matchup.
- **All-star game, Marquee Moss.** An action star insists on doing his own game winner. His double checks in and passes every time Moss would shoot.
- **Night game, Nina Nine.** The local news anchor takes off her blazer to reveal a jersey. A closest-crowd-count challenge could choose the opening possession.
- **Rematch, The Holdout.** A producer with immaculate sneakers finally joins after hearing the other team's walkout music. His give-and-go signals who gets the next audio clue. Supply a text equivalent.

### Player identity · proposal only

Choose a basketball build, earn a knowledge profile through play, then choose a title or walk-off for personality. These are independent. **Unc, defensive specialist, 97 Brain Rot, phone in a belt clip** is the joke and the design test. Nothing about someone's look should tell you what they know.

- **Court.** Handles, burst, finishing and perimeter defense. The casting study tried Playmaker, Lockdown and Finisher with a hang dribble, late reach and drop step respectively. Its three looks were Grape 11, Gold 44 and Ice 21. Illustrative stats only.
- **Knowledge.** Touch Grass for everyday facts, Pop Culture for film and celebrity moments, Aux Privileges for music, You Had to Be There for archive clips, Group Chat Intel for shared social conventions and Brain Rot for deep remixes. Names are still open. Check whether someone can predict a clue from the label.
- **Titles.** Unc, Doomscroll Legend, The Algorithm, Aux Legend. A VHS rewind, the bench as a comment section or the scoreboard recommending a matchup can carry the personality. Example walk-offs include checking Dre’s footage, signing Miss Pat’s book or already being on defense.
- **Fairness.** Show a sample count and leave thin categories unrated. Five attempts was a discussion point. Separate assisted and unaided answers. A knowledge label never changes how the same human answer is judged.

### The comedy test

Try a play with crowd sound alone, then one line, then a look. Keep the take people can retell without being prompted. If the same line fits any possession or reads like an account chasing this week's slang, cut it. Give the line time to land at a stoppage and get back to the ball. No heckling while somebody types, no claim of cheating, no secret scoring benefit. Big interventions by the basketball gods and the ref pulling the scoreboard apart were exploratory. The quieter printer is the direction to protect.

## One possession and the Script Machine


### Start with the choice

Take the question now under pressure, or use a few of your fourteen seconds to get a better look. That choice is the reason to learn the movement. If the court never affects the question, the game becomes a quiz with a screensaver. If beating the defender routinely bypasses trivia, the reference stops mattering.

**Live example.** Seven shows right, Check commits, Seven sprints through the lane. The automatic checkpoint catches the gather. Seven has room, gets a short clue and can use the whole question clock. A correct answer finishes the dunk from the spot he earned. Change one thing. Check stays home. Seven can still call Shoot, but may now have to answer before Check. On the next possession the camera goes into Seven’s eyes. The same knowledge can save a basket on defense.

### Release rules

The source of truth is [Match in run.js](studio/engineering/blacktop/run.js), with [controls and panels](studio/engineering/blacktop/tipoff.js) and [question grading](studio/engineering/blacktop/trivia.js). These numbers describe the solo candidate. Recheck them against the code after a rules change.

| Phase | What the player can do | What is decided |
| --- | --- | --- |
| Check ball | Pick a CPU rival. Seven gets first possession. | Match score, streak, style, log and local opponent memory start fresh. |
| Live offense | WASD or arrows, Shift to sprint, X to cross, Space to shoot. On touch, drag the stick, push to the edge, tap Cross or Shoot. | A 14-second clock runs. Shoot requests trivia immediately. An open sprint within 1.24 m of the rim also triggers it. Zero turns the ball over. |
| Live defense | Move relative to the handler, hold Space or Contest, time X or Steal for the low bounce. | Sustained tight pressure in front for about 1.54 seconds, or a close, well-timed low swipe, can open a steal prompt before the CPU shoots. A bad reach costs mobility. |
| Question | Read the prompt, type, submit with Enter or the check mark, or pass. | Coverage, shot, hand, range, shot value, CPU knowledge and time have already been captured. Bodies breathe and the gather settles. Court positions and shot clock stop advancing. You have 30 seconds. |
| Finish | See the same possession resolve. | A runner, pull-up, jumper, three or dunk follows the saved geometry. A block, miss or strip needs its own readable outcome. |
| Dead ball | Read the answer and result. Use Next or Enter when available, or let the play continue. | One possession record, one ruling. A regular may comment. The other side gets the ball unless the game has ended. |
| Final | Rematch, watch the last play, or return to title. | First to at least five wins. Two threes can end it 6–0. No win-by-two. A browser-local best tracks style separately. |

Pause via Escape or the pause button. Back during an active web match can pause it once. Focus loss pauses play. Refresh returns to the title. A rematch starts fresh. There is no online ranking or trusted remote score.

#### Why an answer can be correct and a shot can still miss

| Situation | Ruling today |
| --- | --- |
| Seven shoots from Open or Space, within normal range | Any accepted answer in time scores. |
| Seven shoots Guarded or Deep | Seven must be correct and no later than a CPU that knows the answer. If it does not know, any correct answer in time wins. |
| Seven guards a tight shot | A correct answer gets the stop. In the middle coverage band a held contest also grants this protection. |
| Seven gives up an open look or fails to hold a middle-band contest | Beat or tie the CPU’s correct answer. A CPU that does not know misses even if Seven passes. |
| Seven gets a steal question | A correct response takes possession. Failure can let the CPU finish the shot. A defensive win awards no basket. |

The CPU commits at the checkpoint. Its time is 3–7 seconds. It knows an ordinary card with probability 0.78 and a rare one with probability 0.42. “Locked in” says when it answered. It says nothing about correctness. A tie favors the human. The player’s unsubmitted text never enters the CPU decision.

**Court points.** A shot is worth three at the arc or beyond, otherwise two. The deep threshold of 8.1 m is a separate difficulty rule. A dunk needs close range, position in front of the basket within the permitted margin, and less than guarded coverage. A big celebration cannot relocate the shooter.

**Style.** Each correct answer, including defense, earns 100 ordinary, 175 numeric or 300 rare. Add 25 per preceding consecutive correct answer up to 125, and 25 for beating or tying the CPU or when it does not know. A wrong answer earns zero and breaks the answer streak. A first ordinary answer that beats the CPU earns 125 style. The next correct rare answer arriving late against a CPU that knows earns 325 style, even if the shot misses. This is how knowledge can earn recognition without rewriting the scoreboard.

### The machine sees two scales

**The current play.** The coverage calculation uses separation, who is between the ball and the rim, the closing motion, contest and time to recover. A beaten defender can be physically close and still unable to challenge. The public read is Open, Space, Guarded or Deep. The stripe and timer change as the answer race progresses. Show a player enough to understand the consequence. Assume a determined player can read all the source.

Rapid crossovers inside 1.6 seconds lose the fresh deception benefit. The move also has a cooldown. A CPU can shade the lane used to score and press up after a made three. These are real safeguards. They are not proof that balance is solved. The standard is that an improved position buys the advantage. A button sequence alone should never be a reliable scoring engine.

**The match.** The Script Machine is the creative name for the whole game's awareness. In the implementation, match logic records possessions and reads prior plays, [courtside.js](studio/engineering/blacktop/courtside.js) selects reactions, and [script-desk.js](studio/engineering/blacktop/script-desk.js) stages the referee. This is ordinary local code. The CRT is how the park makes the observation visible. No remote model or player surveillance is involved.

#### What actually triggers a reaction

Only Seven’s offensive possessions count for these patterns. An intervening defensive play does not break the run. The first matching line wins. Commentary can extend the break. It cannot change who scored, the odds, the clock on the next possession or who gets the ball.

| Match record | Payoff |
| --- | --- |
| Three successive early, planted, correct attempts | The desk prints a ruling. Early means under 1.75 seconds. Planted means under 0.32 m of travel. The machine observes travel, not a literal dribble count. |
| Three successive open misses with a lane change and wrong answers | Dre offers to cut the clip at the crossover. |
| Three successive made threes | A desk complaint about the unused court. This cannot happen in first-to-five. Use the longer review game to see it. |
| Two successive shot-clock violations | Next tells you how long he has been waiting. |
| Three successive open misses without a higher-priority reaction | Miss Pat had her pen out. |
| The first bucket immediately after Dre's three qualifying misses | He stopped filming. |

To rehearse the printer reliably, open [the offline harness](studio/engineering/blacktop/Blacktop.html#test), enter Free Court, stay still, shoot immediately and get three right. An efficient solo player may win before this can happen. Do not lower the threshold casually to force a joke into every match.

### Experiments retained from the brainstorm

**A beaten defender still matters.** In the proposed probability version both sides answer. Earning separation makes the clue easier and improves the finish. Even a defender who fell for a crossover gets a chance to reduce the make probability. A near answer might still convert a wide-open shot. This differs from the current correctness and timing rules above.

An early tabletop two-point test used tight, one-step and wide-open columns. Correct answers started at 60, 80 and 100 percent. A defined partial answer started at 30, 50 and 75. Wrong guesses started at 0, 5 and 15. A correct defender subtracted 25, 15 or 10 percentage points respectively. Blanks and timeouts always missed. A proposed three-point multiplier was two thirds. These are historical rehearsal numbers, never a public tuning commitment.

**Rehearsal example.** Ask for two colors. On a wide-open play the shooter gives one, the defender gives both. With a fixed draw of 70, the shooter's 75 would go in and the contested 65 misses. With a draw of 60 the same defense cannot erase the opening. Compare against a version that gives junk answers zero chance. Do not award partial credit without a published rubric.

**Three blocks.** One proposed variant lets offense retry after a true block with five seconds on the clock. The third block switches possession. A natural miss or defensive rebound switches immediately. Another variant switches on the first block. The release alternates after each resolved play. Compare retries, waiting time and clarity before adding any counters.

**A standalone steal duel.** In the old human version the better defensive answer wins the ball. A successful protection resumes the play with time left. Ties and failed gambles need explicit rules. Avoid repeated steal questions on one trip. The existing solo steal already has its own resolution.

**Style and spectacle.** A decisive move, difficult clue or rare recovery could earn a larger animation or a better replay. A simple finish should still look plausible. Keep range, handedness, body momentum, shot value and outcome stable. No secret comeback, humiliation penalty or comedy reroll.

### Try to break the design

Repeat one drive with a defender who bites and one who holds. Then compare standing shots, spamming Cross, alternating two moves to escape a cooldown, wiggling across a threshold, camping outside, deliberate misses for a joke, and junk answers against passing. Switch sides and inputs. Record distance, coverage, release, clue level, lock time, ruling, points, style and next owner. Compare expected points per possession and time spent waiting. A repeatable edge across every defense warrants investigation. A memorable line is never a balance fix.

## What makes a good question here?


### The intended reaction

A player should know why they would send this to one specific person. A friend who quotes old clips can finally turn a useless memory into a stop. Someone who never saw the clip still gets to play basketball and answer the next question. The subject of the game is cultural fluency in the broad sense. Basketball is the language of the contest. A whole bank of box-score questions would miss the joke.

Start with short, recognizable clues. A reference might arrive as a single word, a partial phrase, a description of a scene, or a direct question. Keep typing the main action. Ask for one identifiable thing. The hard version can ask for the detail that proves you actually saw it.

| Writer’s intention | Example | Answer and boundary |
| --- | --- | --- |
| Give a newcomer a clean first look | Which city do the Raptors play in? | Toronto. A current short card. |
| Trigger an old memory | Which app famously looped six-second videos? | Vine. A current short card. |
| Make context do the work | A suitcase falls into the sea. Which cheerful holiday advert do you hear? | Jet2 or Jet2holidays in the concept test. This is a different question from naming the singer of the track in the shared bank. |
| Test a callback precisely | In the old Vine, what does the kid say when asked to add nine and ten? | 21 or twenty-one. The words “in the old Vine” matter. Without them, ordinary arithmetic would be fair. |
| Reward a detail | A recognizable livestream gift prompts a two-word response. Name it after identifying the creator and gift in the clue. | The historic GG gift example expected “gang gang.” Recheck source, attribution and aliases before publishing. |
| Let an estimate count | How many keys are on a standard piano? | The numeric card uses 88 with a five-key tolerance. Both 83 and 93 count. |

The early Group 7 / algorithm example was a prompt-writing exercise about who gets the reference. It did not establish a rule of the universe. The travel-disaster clue was one proposed change of context. Neither device should take over the whole game.

### What is actually dealt

[The active deck](studio/engineering/blacktop/trivia.js) mixes short cards, numbers and selected entries from [the shared bank](court/questions.js). The bank alone is not the full deck. The short pool covers everyday knowledge, the league, TV and film, music, old internet and current feeds. A made shot, a missed shot and a steal question can all consume a prompt.

- First prompt uses a short card. On non-easy draws, prompts 4, 9, 14 and so on use numeric questions. A hard draw after the second prompt can pick a rare card. Other eligible draws can use the middle pool. The deck tracks answers already used and replenishes a depleted pool.
- The shared [matcher](court/matcher.js) normalizes case, accents, articles and punctuation and accepts registered alternatives. The active game adds limited typo forgiveness for longer alphabetic answers. A nonzero grade counts as correct. This is not free-form semantic similarity.
- Numeric cards require a whole-number entry within the stated inclusive tolerance. Test both endpoints and one value on either side. A close wrong name and a close number are different questions.
- Some pools reference the shared array by index. Reordering or inserting a question can silently change difficulty and the earlier daily boards. Verify the mapping and run the tests. Do not assume every card in the 42-question prototype appears in the release.
- Everything runs locally. Somebody with the source can see the answers. A local style record is a personal challenge. Never promote it as independently verified competition.

### Editorial method for a new batch

1. Write down the moment, who might recognize it, what a casual player can infer, the one thing to type and why the reveal is satisfying.
2. Find the original public material and independent support. Keep the direct URLs, date checked, attribution and uncertainty. If the origin is missing, look for two independent accounts and label what remains uncertain. Research notes and model opinions are leads.
3. Record a stable ID, topic, era, difficulty, clue, canonical answer, allowed variants, any tolerance and unit, likely wrong answers, optional hint, short reveal, rights status, reviewer and recheck date.
4. Ask a culture reviewer whether the clue lands and another reader whether a different answer would be defensible. Resolve disputes before adding variants. Check that a misspelling is not another plausible answer. Do a timed read on a small screen with the keyboard up.
5. Use original descriptions. Avoid lifted footage, lyrics, voice imitation, humiliating a real person, private-feed trivia or a sound-only question. Provide an equivalent text clue. Correct stale answers and record why they changed.
6. Try a mixed group with different ages and feeds. Track where players blank, which answers got unfairly rejected, time spent reading, and whether somebody wanted a rematch. Separate recognition from typing speed. No analytics service is needed for this exercise.

**An editorial trial, not a release quota.** Try four broadly accessible clues, two recognizable internet moments and one optional deep cut per seven. Vary the communities and eras. For a direct-versus-indirect experiment, give different players different versions of the same moment. A person who already saw the answer cannot evaluate its surprise twice.

### The seven-round story that preceded the match

The early board opened with a Vine callback, moved through a food mascot and creator detail, tried a progressive travel clue at halftime, then closed with a reaction image, viral audio and a livestream response. Its beats were Tip-off, First run, Heat check, Context ladder, Back door, Clutch and Buzzer beater. It tested pacing. It never became the public scoring contract.

The [earlier playable prototype](court/README.md) has six rotating daily boards and shared-device matches with different prompts, category picks on shots two and five, and letter spins on three and six. It uses a separate timer and scoring system. The shared device version is useful for testing handoff friction.

### Format shelf · future design

The surprise should be *when* a familiar rule appears. Before either player answers, explain the rule, who picks, and what is at stake. One modifier per possession. No changing the question until somebody gets one they like. Keep the same court, the same opponent and a clear way back into the possession.

| Format | What makes it interesting | Rule to settle first |
| --- | --- | --- |
| Category board | A bank of old TVs comes alive at a dead ball. The defender, leader or alternating picker chooses a topic. | Try alternating picks before giving a leader more power. Announce who picks and prevent rerolls. |
| Phrase wheel | Spin to expose letters in a shared phrase, then type the solve. | Give both sides identical information and a non-motion equivalent. |
| Read the room | A real audience poll decides the value of an answer. What is the first thing people do when a video buffers? | Collect responses first. Group equivalent replies before play and show counts after locking. Invented survey results are out. |
| Closest estimate | Both players answer with a number in a stated unit. | Compare absolute error. For minutes in a week, 10,000 is closer to 10,080 than 10,200. Agree on ties in advance. Solo already uses tolerance. |
| Context ladder | A second and third hint gradually restore the missing context. | Test identical hints at ten and twenty seconds against one complete clue. Compare fixed baskets with a style bonus for fewer hints. |
| Timeline, remix or grouping | Order related moments, spot a false origin story, or group clues by a reference. | Limit reading load, verify every claim, give a clear objective answer and use accessible controls. |

### How the same idea could scale

**Current solo.** A human versus a computer, alternating offense and defense, personal best. Rival selection is a choice of opponent. There is one public game mode.

**Human duel.** Let the ball handler and defender answer the same prompt privately. Hold both results until lock. An early proposal gives correctness priority, then speed with a half-second ties-to-possession window. An alternative removes speed where typing devices differ. Test matched devices and pass-and-hide separately. The player who goes second must never see the first answer. A defender could earn a block or a smaller contest effect. These are open decisions.

**Two versus two.** The pass, screen or defensive switch identifies the shooter and primary defender. Those two type. Teammates can advise in a short huddle. Rotate the active role to prevent one person answering everything. Decide whether play is shared-device, local multi-device or remote before choosing any networking approach.

**King’s Court has two meanings.** The review build already has a CPU ladder of five first-to-five games in roster order. Lose and restart at Check. The social idea is winner stays, a waiting challenger gets next, and a cap such as three wins limits the queue. Early paper tests considered three matched clues plus a tiebreak and a challenger advantage on a persistent tie. Neither a public queue nor online matchmaking exists.

**Tournaments and guests.** Use a guest already present in the story, establish their tell and give both sides equivalent opportunities. See [the guest book](#the-people-at-the-park). A funny interruption should never grant an invisible competitive advantage.

The expansion order is a decision for the maintainer. The current launch keeps the small solo experience deliberate. Community feedback can help choose which experiment earns a place next.

## What the game should look and feel like


### Which image wins a disagreement?

[Seven at sunset](studio/art/07-a.png) sets the visual direction. [The two-player matchup](studio/art/rivals-court.png) sets the relationship between Seven, Check and the court. Use both. A reference still shows the intended finish. It cannot prove that the playable scene has reached it.

![Seven, the selected gameplay direction](studio/art/07-a.png)

![Rival matchup reference](studio/art/rivals-court.png)

Direction A is the gameplay choice. The other two explorations had details worth liking, but one lost the early-console feel and the other pushed too far toward a comic panel for motion. Do not average the three. The goal is a recognizable early-2000s streetball mood with an original cast, graphic identity and court.

| Look for | How to judge it in play |
| --- | --- |
| People | Broad angular face planes, readable brows and eyes, braids, wrist tape, loose kits with painted folds, weight in the shoes and a low athletic stance. Distinguish Seven and Check even in grayscale. |
| Place | Worn teal surface, scuffed lines, brick, chain link, water towers, a weathered board and a neighborhood crowd close enough to care. Give the fence sitters and regulars different poses and reasons to watch. |
| Light | Sunset from orange into violet, warm edges on skin and cloth, useful shadows under the ball and feet. Preserve face and hand visibility against bright sky and dark clothing. |
| Broadcast | Ink, cream, gold, oversized slanted display type and compact score graphics. Use upright readable type for the clue. Keep surface grain and scanlines off the live text. |
| Motion | A visible plant, shoulder fake, change of hand, transfer of weight and a landing that bears the player's mass. The wrist follows the ball through the bounce, gather and release. No camera trick should hide a bad contact. |

### Camera rules that survived feedback

The high rear view from the original gameplay film is the reference for control at the top of the key. Enter the left wing and the view changes to that sideline. Enter the right wing and see its counterpart. Return to the middle and restore the rear view. The court position drives the cut. No camera picker. Check for chatter at the boundary and disorientation after reversal.

Keep defense in first person through pressure, question, release, outcome and defensive replay. The handler stays in front. Check that forearms and wrists stay anchored when moving and between pose updates. The low, dramatic sideline frame is an art study. It should never displace the default control camera merely because it looks closer in a still.

The project deliberately separates **120 Hz simulation**, **40 Hz character poses** and **display-rate camera updates**. The desired motion sits between 30 and 60 poses per second, with clear athletic beats. This is an artistic cadence, not a measured frame-rate guarantee. Check smooth input and camera tracking alongside stepped poses, especially on faster displays.

### Three beats for a new shot

1. **Drive.** Hold the action wide enough to see both feet, the ball and defender. Teal sells one direction. Orange either bites or holds. Before any coverage text, a phone viewer should know who won the step. A squeak and two bounces can do more than commentary.
2. **Checkpoint.** Bring the ball into a held gather with breathing and slight tension. Reveal the full clue, an unmistakable input and time. Keep typing clear of the keyboard. Give an audio cue a visible equivalent. Preserve position and momentum for the exit.
3. **Payoff.** Continue the same reach into the make, miss or strip. A swish, two dry rim hits or a crowd intake should agree with the outcome. Score once. Give the player time to read why. Reserve a desk cut for a real observation at a dead ball. A future category takeover can use a TV wall between plays.

### Production method

The court, rigs, motion, effects and cameras are built in Three.js. The same mesh and proportions must hold up across views. Use the [six character sheets](studio/engineering/blacktop/match-review.html#sheets) to check faces, silhouettes, joint placement and wardrobe before reviewing the same characters under the live sun. Regenerate sheets after rig or material changes. More triangles alone cannot fix timing, scale or light. Compare a single proposed external asset against the procedural equivalent before proposing a pipeline change. No Blender, generated video, remote inference or paid art service is required.

[athletes.js](studio/engineering/blacktop/athletes.js) owns the player construction and posing. [broadcast.js](studio/engineering/blacktop/broadcast.js) stages the scene and cameras. [venue.js](studio/engineering/blacktop/venue.js) and its neighboring venue modules build the court. [signal.js](studio/engineering/blacktop/signal.js) handles the image treatment. [mix.js](studio/engineering/blacktop/mix.js) synthesizes the sound. Keep reference art out of runtime backgrounds.

### Review the right evidence

| Evidence | What it can establish |
| --- | --- |
| [Uncut game](studio/engineering/blacktop/proof/blacktop.mp4) and [turnovers](studio/engineering/blacktop/proof/turnover.mp4) | Pacing, inputs, defensive view, miss, steal and violation in the recorded version |
| [Wing cuts](studio/engineering/blacktop/proof/wing-cuts.mp4), [hands](studio/engineering/blacktop/proof/hands.jpg) and [drive](studio/engineering/blacktop/proof/drive-sheet.jpg) | Direction changes, first-person stability and ball contact at sampled instants |
| [Timing study](studio/engineering/blacktop/proof/game-cadence.mp4) | The same move at alternative sampling rates on a simulated timeline |
| [Highlights](studio/engineering/blacktop/proof/showcase.mp4) and [creator reel](studio/engineering/blacktop/proof/creators.mp4) | Edited sequences showing breadth. Scripted answers, cuts and timing edits can mask friction. |
| [Comparison viewer](studio/engineering/blacktop/match-review.html) and [technical notes](studio/engineering/blacktop/REVIEW.md) | Matched viewpoints and older evidence. Use BUILD.md for today's menu. |

For a new demo, show what a stranger actually sees. Capture title, first control, key and both wings, a drive, contested shot, typing, a miss, defense, a steal or violation, the result and rematch. If showing a rare reaction from the harness, label that separately. Record build, viewport, device, inputs, edits and any scripted answers. Keep an uncut run alongside the reel. Do not use old footage to claim the current launch menu has extra modes.

**Still open.** Shoe slide and loading during fast changes of direction, bent-knee cloth, first-person fingers and hand-to-ball contact, lighting, crowd repetition and individualized reactions. See the [footwork reproduction](#footwork-investigation). Compare like for like on both wings and at phone size. Ask for creative judgment on moving gameplay. Passing tests establishes function, not visual parity.

## Footwork investigation

**Backlog.** Use this procedure when the selected task concerns foot contact. Work in [the game source](studio/engineering/blacktop).

Reproduce a planted foot sliding during a fast direction change. Begin with `stepFoot` in `athletes.js`, then inspect the hip and ankle solve. Record a baseline before changing the code.

1. Use Seven against Check in a fresh game. For a reproducible diagnostic use a fixed random value of 0.49 on a test Match and a 120 Hz simulation. Take the first 60 steps at rest. Sprint toward the hoop for 110 steps, crossing once on the first sprint step. Release for 45 steps, then sprint with x = 1 and z = −0.4 for 60 steps. Finish by driving straight. Sample the actual posed scene every third simulation step.
2. Track both shoes in world space across consecutive contacts. Distinguish toe roll and flight from a planted shoe sliding. Inspect the same change from both wings. An earlier exploratory probe measured about 10 cm of right-foot travel in one contact frame. Treat that as a lead to reproduce. The probe incorrectly classified some sprint flight as a missing plant.
3. A trial that held the foot beyond its reach limit and added a recovery hop increased slide and stretched the leg. It was discarded. Check swing timing and touchdown velocity before changing reach constraints. Keep a separate straight crossover-to-dunk control via `node capture-drive.cjs`.
4. Compare baseline and candidate at identical simulation steps. Report maximum and typical contact drift, leg reach, clipping, and visible changes to weight transfer. Reject a fix that moves the error to the other foot, breaks the drive or hides contact with a camera cut. Follow [the test matrix](CONTRIBUTING.md) and show the resulting motion.
