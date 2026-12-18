# OFFBEAT · Do You Know Ball?

**Break ankles. Get the reference. Finish at the rim.** Kevin the Gamer’s streetball trivia project, built with Three.js and AI-assisted development.

![Live Blacktop gameplay with Seven facing Check on the sunset court](studio/engineering/blacktop/proof/game-court.jpg)

[Download the game](https://github.com/kevinthegamer/OFFBEAT/raw/refs/heads/main/studio/engineering/blacktop/Blacktop.html) · [Watch the highlights](studio/engineering/blacktop/proof/showcase.mp4) · [Contribute](CONTRIBUTING.md) · [AI handoff](HANDOFF.md)

## Play in one file

Save **Blacktop.html** and open it in a WebGL 2 browser. If you downloaded the repository, open `studio/engineering/blacktop/Blacktop.html`. The game works offline. No account or installation is required.

1. Pick **Play 1v1** for a CPU matchup, **Free court** to practice, or **King’s Court → Play ladder** to face five rivals in a row.
2. Move with **WASD** or arrow keys. Hold **Shift** and tap **X** to cross. Press **Space** to take a shot or drive into an open lane for a dunk.
3. Type an answer and press **Enter**. Better spacing earns easier questions. On defense, hold **Space** to contest or time **X** for a steal. On a phone, use the stick and action buttons.

The [full controls and matchup guide](studio/engineering/blacktop/README.md) covers scoring, reactions and replay. The [earlier daily trivia prototype](court/README.md) also has a separate local pass-and-play mode.

## Help build the next possession

Blacktop is a work in progress. The current focus is believable footwork through a hard cut, more natural dribbling and a livelier crowd. See a glitch? [Open an issue](https://github.com/kevinthegamer/OFFBEAT/issues) with the matchup, controls and a short clip. Trivia writers can propose a clue, accepted answers and a reliable source.

Open `studio/engineering/blacktop/match-review.html` locally to compare the [art target](studio/art/rivals-court.png) with gameplay, inspect the six [model sheets](studio/engineering/blacktop/proof/sheets), or jump between plays. The highlight reel uses scripted inputs. [The uncut game](studio/engineering/blacktop/proof/blacktop.mp4) shows normal timing.

## Build and test

Use a current Node.js LTS and npm. The browser checks need Google Chrome. The game itself needs neither Node nor Chrome specifically.

```sh
cd studio/engineering/blacktop
npm ci --ignore-scripts
npm run build
npm run test:rules
```

See [Contributing](CONTRIBUTING.md) for browser tests and recording instructions. Third-party software and font notices are in [court/vendor](court/vendor). This preview does not grant a separate project-wide license.
