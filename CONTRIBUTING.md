# Contributing to Do You Know Ball

Start by playing a possession. If you find a problem, check the issue list and include a way to reproduce it. For a new feature, describe what the player will notice and how you would test it.

## Send a change

1. Fork this public repository and make a branch for one fix.
2. Read [the current handoff](HANDOFF.md). Work in `studio/engineering/blacktop` for the main game. Edit the sources, then regenerate `Blacktop.html` with `npm run build`.
3. Run `npm run test:rules` after the [initial setup](README.md#build-and-test). Run the relevant browser checks below. Tell us which checks you ran and which you skipped.
4. Submit a pull request to `main`. For a visible change, include before and after frames using the same opponent, camera, input and viewport. Include a short motion clip if timing is affected.

| Area | Verification from the Blacktop folder |
| --- | --- |
| Game flow and camera | `npm test` and `npm run test:regulation` |
| Model or animation | `node rig-check.cjs`, `npm run test:hands`, `node capture-drive.cjs` |
| Opponents and ladder | `npm run test:creators` and `npm run test:kings` |
| Comparison viewer | `npm run test:review` |
| Character sheets | `npm run record:sheets` and inspect all six players |

Use Chrome for browser checks. For new footage install ffmpeg and ffprobe. Keep scratch recordings in `takes/`. Follow the [recording guide](studio/engineering/blacktop/README.md) for a full refresh. Leave existing evidence alone for unrelated fixes.

## Useful reports

- **Movement** — Give the input order, player, direction of travel and when the slip starts. Show the feet, ball and defender in the same shot.
- **Trivia** — Include the prompt, expected answer, acceptable variants, difficulty, and a public source. Mix broad knowledge with internet references. Flag a confusing question even if you know the answer.
- **Mobile** — Include device, browser, orientation and what happens when the keyboard opens. Distinguish a real phone from emulation.

Submit only work you can share. Keep player names and designs fictional. Remove personal data, credentials, local paths and private URLs from logs and captures. Preserve third-party notices. Discuss licensing with the maintainer before reusing or distributing project assets.
