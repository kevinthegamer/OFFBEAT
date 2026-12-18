# What the game should look and feel like

[Handoff](../../HANDOFF.md) · [Original pitch](vision.md) · [Characters](park.md) · [Possession rules](possession.md)

## Which image wins a disagreement?

[Seven at sunset](../art/07-a.png) sets the visual direction. [The two-player matchup](../art/rivals-court.png) sets the relationship between Seven, Check and the court. Use both. A reference still shows the intended finish. It cannot prove that the playable scene has reached it.

![Seven, the selected gameplay direction](../art/07-a.png)

![Rival matchup reference](../art/rivals-court.png)

Direction A is the gameplay choice. The other two explorations had details worth liking, but one lost the early-console feel and the other pushed too far toward a comic panel for motion. Do not average the three. The goal is a recognizable early-2000s streetball mood with an original cast, graphic identity and court.

| Look for | How to judge it in play |
| --- | --- |
| People | Broad angular face planes, readable brows and eyes, braids, wrist tape, loose kits with painted folds, weight in the shoes and a low athletic stance. Distinguish Seven and Check even in grayscale. |
| Place | Worn teal surface, scuffed lines, brick, chain link, water towers, a weathered board and a neighborhood crowd close enough to care. Give the fence sitters and regulars different poses and reasons to watch. |
| Light | Sunset from orange into violet, warm edges on skin and cloth, useful shadows under the ball and feet. Preserve face and hand visibility against bright sky and dark clothing. |
| Broadcast | Ink, cream, gold, oversized slanted display type and compact score graphics. Use upright readable type for the clue. Keep surface grain and scanlines off the live text. |
| Motion | A visible plant, shoulder fake, change of hand, transfer of weight and a landing that bears the player's mass. The wrist follows the ball through the bounce, gather and release. No camera trick should hide a bad contact. |

## Camera rules that survived feedback

The high rear view from the original gameplay film is the reference for control at the top of the key. Enter the left wing and the view changes to that sideline. Enter the right wing and see its counterpart. Return to the middle and restore the rear view. The court position drives the cut. No camera picker. Check for chatter at the boundary and disorientation after reversal.

Keep defense in first person through pressure, question, release, outcome and defensive replay. The handler stays in front. Check that forearms and wrists stay anchored when moving and between pose updates. The low, dramatic sideline frame is an art study. It should never displace the default control camera merely because it looks closer in a still.

The project deliberately separates **120 Hz simulation**, **40 Hz character poses** and **display-rate camera updates**. The desired motion sits between 30 and 60 poses per second, with clear athletic beats. This is an artistic cadence, not a measured frame-rate guarantee. Check smooth input and camera tracking alongside stepped poses, especially on faster displays.

## Three beats for a new shot

1. **Drive.** Hold the action wide enough to see both feet, the ball and defender. Teal sells one direction. Orange either bites or holds. Before any coverage text, a phone viewer should know who won the step. A squeak and two bounces can do more than commentary.
2. **Checkpoint.** Bring the ball into a held gather with breathing and slight tension. Reveal the full clue, an unmistakable input and time. Keep typing clear of the keyboard. Give an audio cue a visible equivalent. Preserve position and momentum for the exit.
3. **Payoff.** Continue the same reach into the make, miss or strip. A swish, two dry rim hits or a crowd intake should agree with the outcome. Score once. Give the player time to read why. Reserve a desk cut for a real observation at a dead ball. A future category takeover can use a TV wall between plays.

## Production method

The court, rigs, motion, effects and cameras are built in Three.js. The same mesh and proportions must hold up across views. Use the [six character sheets](../engineering/blacktop/match-review.html#sheets) to check faces, silhouettes, joint placement and wardrobe before reviewing the same characters under the live sun. Regenerate sheets after rig or material changes. More triangles alone cannot fix timing, scale or light. Compare a single proposed external asset against the procedural equivalent before proposing a pipeline change. No Blender, generated video, remote inference or paid art service is required.

[athletes.js](../engineering/blacktop/athletes.js) owns the player construction and posing. [broadcast.js](../engineering/blacktop/broadcast.js) stages the scene and cameras. [venue.js](../engineering/blacktop/venue.js) and its neighboring venue modules build the court. [signal.js](../engineering/blacktop/signal.js) handles the image treatment. [mix.js](../engineering/blacktop/mix.js) synthesizes the sound. Keep reference art out of runtime backgrounds.

## Review the right evidence

| Evidence | What it can establish |
| --- | --- |
| [Uncut game](../engineering/blacktop/proof/blacktop.mp4) and [turnovers](../engineering/blacktop/proof/turnover.mp4) | Pacing, inputs, defensive view, miss, steal and violation in the recorded version |
| [Wing cuts](../engineering/blacktop/proof/wing-cuts.mp4), [hands](../engineering/blacktop/proof/hands.jpg) and [drive](../engineering/blacktop/proof/drive-sheet.jpg) | Direction changes, first-person stability and ball contact at sampled instants |
| [Timing study](../engineering/blacktop/proof/game-cadence.mp4) | The same move at alternative sampling rates on a simulated timeline |
| [Highlights](../engineering/blacktop/proof/showcase.mp4) and [creator reel](../engineering/blacktop/proof/creators.mp4) | Edited sequences showing breadth. Scripted answers, cuts and timing edits can mask friction. |
| [Comparison viewer](../engineering/blacktop/match-review.html) and [technical notes](../engineering/blacktop/REVIEW.md) | Matched viewpoints and older evidence. Use BUILD.md for today's menu. |

For a new demo, show what a stranger actually sees. Capture title, first control, key and both wings, a drive, contested shot, typing, a miss, defense, a steal or violation, the result and rematch. If showing a rare reaction from the harness, label that separately. Record build, viewport, device, inputs, edits and any scripted answers. Keep an uncut run alongside the reel. Do not use old footage to claim the current launch menu has extra modes.

**Still open.** Shoe slide and loading during fast changes of direction, bent-knee cloth, first-person fingers and hand-to-ball contact, lighting, crowd repetition and individualized reactions. See the [footwork reproduction](footwork.md). Compare like for like on both wings and at phone size. Ask for creative judgment on moving gameplay. Passing tests establishes function, not visual parity.
