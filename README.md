# Do You Know Ball? — an Offbeat game

**Break ankles. Get the reference. Finish at the rim.**

A streetball game where the shot button is a trivia button. Beat your defender with a crossover, then type the answer before the clock runs out. Blank on a song you've heard 400 times and the guy filming already knows where to cut the clip.

### ▶ [Play free in your browser](https://kevinthegamer.github.io/OFFBEAT/)

No download, no account. Works on a phone or a computer with a modern browser.

![Seven facing Check on the sunset court](studio/engineering/blacktop/proof/game-court.jpg)

## How to play

You're **Seven**. Pick a rival. First to five wins.

- **Move:** WASD or the arrow keys. Hold **Shift** and tap **X** to cross. On a phone, use the stick and buttons.
- **Shoot:** press **Space** whenever you like. Then type the answer and press **Enter**. Get open first and the question gets easier.
- **Defend:** stay close, hold **Space** to contest or time **X** for a steal. Answer right to stop the shot.
- **Style:** correct answers, harder questions, streaks and speed earn style points. Your best style score is saved in your browser.

The park is watching. The ref trusts an ancient computer and a dot-matrix printer, and Dre has been taping over the same cassette since June.

## Built in public

I'm Kevin the Gamer. I'm not an engineer. I directed a crew of AI agents to build this, covering the art, the movement, the rules and the tests, and I'm building the rest in the open. It's rough in places. That's the point: you get to see it get better.

The game grew out of **OFFBEAT**, a daily "think different" quiz made by my friend Carson. Offbeat is now the studio name, and this is its first game.

## Give feedback

- Hit **Feedback** in the game, or [open an issue](https://github.com/kevinthegamer/OFFBEAT/issues/new/choose).
- Not on GitHub? Reply to the launch post on X.
- Most useful: an answer it wrongly marked wrong, a spot where you got stuck, or a glitch with your device and browser.

## Help build it

Bug fixes, smoother movement, better questions and phone testing are all welcome. No experience needed for question ideas. Read [Contributing](CONTRIBUTING.md) and the [AI handoff](HANDOFF.md), which explains the whole project to a new person or an AI agent.

### Build it yourself

With Node.js 22 or newer, from the repository root:

```sh
node build.cjs
```

The playable site lands in `dist/`. See [BUILD.md](BUILD.md) for tests and release checks.

## License

The code is under the [MIT License](LICENSE). The characters, art, names, story, video and the "Do You Know Ball" and "Offbeat" names are not covered by it; please ask before reusing them. Third-party software and font notices are in [court/vendor](court/vendor).
