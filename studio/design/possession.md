# One possession and the Script Machine

[Handoff](../../HANDOFF.md) · [Cast](park.md) · [Questions](playbook.md) · [Art and motion](direction.md)

## Start with the choice

Take the question now under pressure, or use a few of your fourteen seconds to get a better look. That choice is the reason to learn the movement. If the court never affects the question, the game becomes a quiz with a screensaver. If beating the defender routinely bypasses trivia, the reference stops mattering.

**Live example.** Seven shows right, Check commits, Seven sprints through the lane. The automatic checkpoint catches the gather. Seven has room, gets a short clue and can use the whole question clock. A correct answer finishes the dunk from the spot he earned. Change one thing. Check stays home. Seven can still call Shoot, but may now have to answer before Check. On the next possession the camera goes into Seven’s eyes. The same knowledge can save a basket on defense.

## Release rules

The source of truth is [Match in run.js](../engineering/blacktop/run.js), with [controls and panels](../engineering/blacktop/tipoff.js) and [question grading](../engineering/blacktop/trivia.js). These numbers describe the solo candidate. Recheck them against the code after a rules change.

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

### Why an answer can be correct and a shot can still miss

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

## The machine sees two scales

**The current play.** The coverage calculation uses separation, who is between the ball and the rim, the closing motion, contest and time to recover. A beaten defender can be physically close and still unable to challenge. The public read is Open, Space, Guarded or Deep. The stripe and timer change as the answer race progresses. Show a player enough to understand the consequence. Assume a determined player can read all the source.

Rapid crossovers inside 1.6 seconds lose the fresh deception benefit. The move also has a cooldown. A CPU can shade the lane used to score and press up after a made three. These are real safeguards. They are not proof that balance is solved. The standard is that an improved position buys the advantage. A button sequence alone should never be a reliable scoring engine.

**The match.** The Script Machine is the creative name for the whole game's awareness. In the implementation, match logic records possessions and reads prior plays, [courtside.js](../engineering/blacktop/courtside.js) selects reactions, and [script-desk.js](../engineering/blacktop/script-desk.js) stages the referee. This is ordinary local code. The CRT is how the park makes the observation visible. No remote model or player surveillance is involved.

### What actually triggers a reaction

Only Seven’s offensive possessions count for these patterns. An intervening defensive play does not break the run. The first matching line wins. Commentary can extend the break. It cannot change who scored, the odds, the clock on the next possession or who gets the ball.

| Match record | Payoff |
| --- | --- |
| Three successive early, planted, correct attempts | The desk prints a ruling. Early means under 1.75 seconds. Planted means under 0.32 m of travel. The machine observes travel, not a literal dribble count. |
| Three successive open misses with a lane change and wrong answers | Dre offers to cut the clip at the crossover. |
| Three successive made threes | A desk complaint about the unused court. This cannot happen in first-to-five. Use the longer review game to see it. |
| Two successive shot-clock violations | Next tells you how long he has been waiting. |
| Three successive open misses without a higher-priority reaction | Miss Pat had her pen out. |
| The first bucket immediately after Dre's three qualifying misses | He stopped filming. |

To rehearse the printer reliably, open [the offline harness](../engineering/blacktop/Blacktop.html#test), enter Free Court, stay still, shoot immediately and get three right. An efficient solo player may win before this can happen. Do not lower the threshold casually to force a joke into every match.

## Experiments retained from the brainstorm

**A beaten defender still matters.** In the proposed probability version both sides answer. Earning separation makes the clue easier and improves the finish. Even a defender who fell for a crossover gets a chance to reduce the make probability. A near answer might still convert a wide-open shot. This differs from the current correctness and timing rules above.

An early tabletop two-point test used tight, one-step and wide-open columns. Correct answers started at 60, 80 and 100 percent. A defined partial answer started at 30, 50 and 75. Wrong guesses started at 0, 5 and 15. A correct defender subtracted 25, 15 or 10 percentage points respectively. Blanks and timeouts always missed. A proposed three-point multiplier was two thirds. These are historical rehearsal numbers, never a public tuning commitment.

**Rehearsal example.** Ask for two colors. On a wide-open play the shooter gives one, the defender gives both. With a fixed draw of 70, the shooter's 75 would go in and the contested 65 misses. With a draw of 60 the same defense cannot erase the opening. Compare against a version that gives junk answers zero chance. Do not award partial credit without a published rubric.

**Three blocks.** One proposed variant lets offense retry after a true block with five seconds on the clock. The third block switches possession. A natural miss or defensive rebound switches immediately. Another variant switches on the first block. The release alternates after each resolved play. Compare retries, waiting time and clarity before adding any counters.

**A standalone steal duel.** In the old human version the better defensive answer wins the ball. A successful protection resumes the play with time left. Ties and failed gambles need explicit rules. Avoid repeated steal questions on one trip. The existing solo steal already has its own resolution.

**Style and spectacle.** A decisive move, difficult clue or rare recovery could earn a larger animation or a better replay. A simple finish should still look plausible. Keep range, handedness, body momentum, shot value and outcome stable. No secret comeback, humiliation penalty or comedy reroll.

## Try to break the design

Repeat one drive with a defender who bites and one who holds. Then compare standing shots, spamming Cross, alternating two moves to escape a cooldown, wiggling across a threshold, camping outside, deliberate misses for a joke, and junk answers against passing. Switch sides and inputs. Record distance, coverage, release, clue level, lock time, ruling, points, style and next owner. Compare expected points per possession and time spent waiting. A repeatable edge across every defense warrants investigation. A memorable line is never a balance fix.
