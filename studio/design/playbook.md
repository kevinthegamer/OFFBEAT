# What makes a good question here?

[Handoff](../../HANDOFF.md) · [The original pitch](vision.md) · [How a shot resolves](possession.md)

## The intended reaction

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

## What is actually dealt

[The active deck](../engineering/blacktop/trivia.js) mixes short cards, numbers and selected entries from [the shared bank](../../court/questions.js). The bank alone is not the full deck. The short pool covers everyday knowledge, the league, TV and film, music, old internet and current feeds. A made shot, a missed shot and a steal question can all consume a prompt.

- First prompt uses a short card. On non-easy draws, prompts 4, 9, 14 and so on use numeric questions. A hard draw after the second prompt can pick a rare card. Other eligible draws can use the middle pool. The deck tracks answers already used and replenishes a depleted pool.
- The shared [matcher](../../court/matcher.js) normalizes case, accents, articles and punctuation and accepts registered alternatives. The active game adds limited typo forgiveness for longer alphabetic answers. A nonzero grade counts as correct. This is not free-form semantic similarity.
- Numeric cards require a whole-number entry within the stated inclusive tolerance. Test both endpoints and one value on either side. A close wrong name and a close number are different questions.
- Some pools reference the shared array by index. Reordering or inserting a question can silently change difficulty and the earlier daily boards. Verify the mapping and run the tests. Do not assume every card in the 42-question prototype appears in the release.
- Everything runs locally. Somebody with the source can see the answers. A local style record is a personal challenge. Never promote it as independently verified competition.

## Editorial method for a new batch

1. Write down the moment, who might recognize it, what a casual player can infer, the one thing to type and why the reveal is satisfying.
2. Find the original public material and independent support. Keep the direct URLs, date checked, attribution and uncertainty. If the origin is missing, look for two independent accounts and label what remains uncertain. Research notes and model opinions are leads.
3. Record a stable ID, topic, era, difficulty, clue, canonical answer, allowed variants, any tolerance and unit, likely wrong answers, optional hint, short reveal, rights status, reviewer and recheck date.
4. Ask a culture reviewer whether the clue lands and another reader whether a different answer would be defensible. Resolve disputes before adding variants. Check that a misspelling is not another plausible answer. Do a timed read on a small screen with the keyboard up.
5. Use original descriptions. Avoid lifted footage, lyrics, voice imitation, humiliating a real person, private-feed trivia or a sound-only question. Provide an equivalent text clue. Correct stale answers and record why they changed.
6. Try a mixed group with different ages and feeds. Track where players blank, which answers got unfairly rejected, time spent reading, and whether somebody wanted a rematch. Separate recognition from typing speed. No analytics service is needed for this exercise.

**An editorial trial, not a release quota.** Try four broadly accessible clues, two recognizable internet moments and one optional deep cut per seven. Vary the communities and eras. For a direct-versus-indirect experiment, give different players different versions of the same moment. A person who already saw the answer cannot evaluate its surprise twice.

## The seven-round story that preceded the match

The early board opened with a Vine callback, moved through a food mascot and creator detail, tried a progressive travel clue at halftime, then closed with a reaction image, viral audio and a livestream response. Its beats were Tip-off, First run, Heat check, Context ladder, Back door, Clutch and Buzzer beater. It tested pacing. It never became the public scoring contract.

The [earlier playable prototype](../../court/README.md) has six rotating daily boards and shared-device matches with different prompts, category picks on shots two and five, and letter spins on three and six. It uses a separate timer and scoring system. The shared device version is useful for testing handoff friction.

## Format shelf · future design

The surprise should be *when* a familiar rule appears. Before either player answers, explain the rule, who picks, and what is at stake. One modifier per possession. No changing the question until somebody gets one they like. Keep the same court, the same opponent and a clear way back into the possession.

| Format | What makes it interesting | Rule to settle first |
| --- | --- | --- |
| Category board | A bank of old TVs comes alive at a dead ball. The defender, leader or alternating picker chooses a topic. | Try alternating picks before giving a leader more power. Announce who picks and prevent rerolls. |
| Phrase wheel | Spin to expose letters in a shared phrase, then type the solve. | Give both sides identical information and a non-motion equivalent. |
| Read the room | A real audience poll decides the value of an answer. What is the first thing people do when a video buffers? | Collect responses first. Group equivalent replies before play and show counts after locking. Invented survey results are out. |
| Closest estimate | Both players answer with a number in a stated unit. | Compare absolute error. For minutes in a week, 10,000 is closer to 10,080 than 10,200. Agree on ties in advance. Solo already uses tolerance. |
| Context ladder | A second and third hint gradually restore the missing context. | Test identical hints at ten and twenty seconds against one complete clue. Compare fixed baskets with a style bonus for fewer hints. |
| Timeline, remix or grouping | Order related moments, spot a false origin story, or group clues by a reference. | Limit reading load, verify every claim, give a clear objective answer and use accessible controls. |

## How the same idea could scale

**Current solo.** A human versus a computer, alternating offense and defense, personal best. Rival selection is a choice of opponent. There is one public game mode.

**Human duel.** Let the ball handler and defender answer the same prompt privately. Hold both results until lock. An early proposal gives correctness priority, then speed with a half-second ties-to-possession window. An alternative removes speed where typing devices differ. Test matched devices and pass-and-hide separately. The player who goes second must never see the first answer. A defender could earn a block or a smaller contest effect. These are open decisions.

**Two versus two.** The pass, screen or defensive switch identifies the shooter and primary defender. Those two type. Teammates can advise in a short huddle. Rotate the active role to prevent one person answering everything. Decide whether play is shared-device, local multi-device or remote before choosing any networking approach.

**King’s Court has two meanings.** The review build already has a CPU ladder of five first-to-five games in roster order. Lose and restart at Check. The social idea is winner stays, a waiting challenger gets next, and a cap such as three wins limits the queue. Early paper tests considered three matched clues plus a tiebreak and a challenger advantage on a persistent tie. Neither a public queue nor online matchmaking exists.

**Tournaments and guests.** Use a guest already present in the story, establish their tell and give both sides equivalent opportunities. See [the guest book](park.md). A funny interruption should never grant an invisible competitive advantage.

The expansion order is a decision for the maintainer. The current launch keeps the small solo experience deliberate. Community feedback can help choose which experiment earns a place next.
