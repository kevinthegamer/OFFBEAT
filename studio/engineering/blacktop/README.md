# Do You Know Ball? · Blacktop

[Play the full CPU match](Blacktop.html) · [Watch the highlights](proof/showcase.mp4) · [View model sheets](match-review.html#sheets) · [See the lineup](proof/roster.jpg) · [Watch the creators](proof/creators.mp4) · [Watch the automatic cuts](proof/wing-cuts.mp4) · [Watch a game](proof/blacktop.mp4) · [Compare to the art targets](match-review.html)

Open Blacktop.html in a WebGL 2 browser. Everything needed for play is inside the file. Use the left and right keys or tap the arrows on Tonight’s Rival. Choose How to Play for a scouting report. Pick a winning score, then Play 1v1. Free court keeps your selected rival on defense, resets after each shot and removes the shot clock. The default is a game to 11 with alternating possessions.

**King’s Court** is a solo ladder. Select King’s Court on the title screen and hit Play ladder. Beat Check, Dash, Mirror, Fuse and Rewind in order, first to five in each game. A loss sends you back to Check. Select King’s Court again to restore your prior 1v1 opponent and score limit. Free Court is separate.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | WASD or arrows | Drag the stick |
| Sprint | Hold Shift | Push the stick all the way |
| Cross or steal | X | Cross or Steal |
| Shoot or contest | Tap Space on offense, hold it on defense | Shoot or hold Contest |
| Advance after the result | Enter | Next |
| Pause and replay | Escape | Pause icon |

On offense, the camera follows the ball handler with a raised view behind Seven at the top of the key. Crossing onto either wing cuts to its sideline view. Returning inside the lane restores the top view. On defense, you see the whole possession in first person, including the question, shot, result and replay.

**Five matchups.** Check is the returning two-way player. Dash presses hard and bursts to the basket. Mirror fades away from the defender. Fuse stays in the paint and attacks the rim. Rewind hesitates before his three. The four creators are original fictional characters. Each has a distinct kit, scoring gesture, tactical weakness and short reactions to the play.

**Try a drive.** From the check, hold Shift and W and tap X. Sprint into an open lane to trigger the dunk question. Check starts reading the same move after it scores. You can also shoot manually at any point. Deep attempts and tight defense require a correct answer before your opponent gets it right. Normal spacing gives you time. A close contest makes defensive trivia easier. A timed swipe near a low dribble can earn a takeaway. Numeric questions show the permitted difference. Style points are separate from the game score. The local best for each target is saved in browser storage if available.

### From the locker room to live play

[Select any of the six players](match-review.html#sheets) to inspect their neutral turn, pose and details. Each sheet renders the playable rig. Run `npm run record:sheets` whenever its geometry or materials change. Inspect every player from both sides, including the fit of face details. Then check the same rig in the live lighting.

[Jump to a play](match-review.html#film) in the edited reel. The browser received scripted input with a reproducible question order. The capture reads correct answers from the test interface and types them through the normal controls. The highlights combine separate games. The [uncut race to five](proof/blacktop.mp4) shows the actual pacing. The [turnover sequence](proof/turnover.mp4) includes a miss, steal and violation. Use `npm run record:turnover` to repeat it. Rebuild the highlights with `npm run record:showcase` and verify local playback with `npm run test:review`. These steps use Chrome, ffmpeg and ffprobe.

To see the referee, choose Free Court. While standing still, shoot as soon as each of your first three possessions begins and answer correctly. The Script Machine prints a ruling. Dre, Next and Miss Pat comment in text on other runs of play. Courtside reactions leave points and possession untouched.

### Inspect the sunset court

Use `node check-composition.cjs --capture` to compare the live rear camera to the gameplay baseline at 1.47 seconds and save takes/rear-check.jpg. The [earlier sideline study](match-review.html#alignment) remains archived for art direction.

Run `npm run test:hands` to check held poses, wrist rotation and screen travel on a steal and contest. Add ` -- --capture` to save takes/hands.jpg. Run `npm run test:kings` to play through the ladder in Chrome, including a loss and restart.

Open [Match review](match-review.html). Reference compares the two-player or solo art target against the selected frame. Before / After pairs each view with the corresponding moment from the sideline build. These are separate runs of the same scripted play, so the exact bounce can differ. Use the wipe or side-by-side view. The controlled studies use a fixed pose and camera. The other images, including the left and right wing cuts, come directly from the browser during play.

[Scrub the same 24 samples in two builds](match-review.html#motion) to see which changes survive movement. [Compare the opening frame with the art](proof/comparison.jpg).

The [drive sheet](proof/drive-sheet.jpg) follows a single crossover through the shot and landing at 24 selected instants, using the gameplay camera without the HUD. After a rig change run `node capture-drive.cjs` and compare takes/drive.jpg with this baseline. The companion takes/drive.json measures projected player height, framing, ball height and ball center to nearest wrist distance for each tile. Overlap by another player is visible only in the image. Check the hand on the ball, the outside foot, shoulder clearance, the point of release and both landings.

The sunset, city, cloth, skin shading, crowd and court are drawn in real time. The scene renders to a multisampled texture and signal.js composites it with a light raster, warm color and grain. Text and input stay sharp above the picture. The pass uses [Three.js r180 FullScreenQuad](https://github.com/mrdoob/three.js/blob/r180/examples/jsm/postprocessing/Pass.js), vendored unchanged in [Pass.js](../../../court/vendor/Pass.js) from the same 0.180.0 package as the engine. The [MIT license](../../../court/vendor/three-LICENSE) is included in the offline file. Playwright drives Chrome, esbuild bundles the assets, and FFmpeg encodes the match film.

### Build and verification

From this folder with Node, Chrome and ffmpeg installed, run these commands.

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run test:creators
node check-regulation.cjs
node rig-check.cjs
mkdir -p proof takes
npm run record
npm run record:creators
node showcase.cjs
cp takes/roster.jpg proof/roster.jpg
node capture-drive.cjs
node capture-study.cjs
node check-match-review.cjs
```

The tests exercise rules, 100 seeded games and 30 additional regulation games against the five opponents, project the handler and shot into the live camera across three screen sizes, then play complete touch games using Chrome emulation. The creator browser tests cycle through the roster and play each new matchup through the final score, replay, rematch and return to title. The separate regulation test uses real keyboard events for the default 11-point game, including a missed shot, a clock violation, a defensive stop and a rematch. The recorder drives a first-to-five match with a seeded question draw, types the expected answers, and captures the browser compositor plus this game's audio. It uses the same rules as normal play. The test hash exposes state for local inspection.

The creator reel uses a seeded deal, ordinary movement and a pass on each defensive question. It trims the quiz wait and our empty possessions. The portrait script writes a controlled lineup to takes/roster.jpg.

The [comparison viewer](match-review.html) separates the two controlled close-ups from live match frames. The studies use the same Three.js scene and rigs with a deliberately positioned camera. Only the title, live frames and full-game film represent the game cameras. The [timing reel](proof/game-cadence.mp4) uses one input trace on a simulated 60 Hz timeline. The [display readings](proof/game-cadence.json) come from separate real-time browser runs.

- run.js owns movement, contact, the defender, possession timing and scoring. The simulation steps at 120 Hz.
- trivia.js mixes short cards, numeric prompts and the shared culture bank with aliases and typo handling.
- roster.js defines rivals, matchup notes and reactions. athletes.js builds articulated players, steps, reaches and gestures. Character poses update at 40 Hz.
- venue*.js builds the court, sky, crowd, hoop and shadow pass. broadcast.js directs the camera and lighting presentation. The camera tracks at display cadence.
- tipoff.html, tipoff.css, tipoff.js and mix.js own the overlays, sound, controls and replay. build-game.cjs bundles everything offline.

### Known limits

This is half-court single-player against the CPU. It uses one venue, one human player and one of five CPU opponents with a simulated answer clock. The CPU does not read your typed answer. Local human and online matches are outside this build. Some low-poly clothing overlaps at extreme bends. A wall or fence behind the lens is culled, and the backboard fades on reverse angles. WebGL performance and soft-keyboard behavior still need verification on physical phones.
