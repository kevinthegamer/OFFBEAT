# Do You Know Ball — an Offbeat game

**Start here if you have never seen the conversation.** You play streetball against somebody. You can beat them with a crossover, lose the bucket because you blanked on an easy reference, and get caught on tape doing both. The person filming already knows where to cut.

The game has two measures of skill. How well can you create or close space? How much of the world, including the odd corners of your feed, stuck in your head? The point is the moment a friend hears a clue and says “I know exactly who would get that.”

## Which version is this?

**Release** · Play solo as Seven. Choose a computer rival. First to five or more wins. Chase a separate personal best for style. No login. Open [the offline game](studio/engineering/blacktop/Blacktop.html) or follow [BUILD.md](BUILD.md) for the static release. Blacktop is the internal name of the game implementation. Offbeat is the studio credit.

**Review only** · [Offline harness](studio/engineering/blacktop/Blacktop.html#test) exposes other score targets, Free Court, a CPU ladder and diagnostic state. The public build excludes those controls. Older README files, review films and screenshots show earlier menus. When in doubt use BUILD.md, the built page and the source.

**Earlier prototype** · [court/](court/README.md) contains daily boards and pass-the-device play. The main game still imports its bank, matcher and vendor files. Keep those dependencies intact.

## Read the project in this order

| Time | Open | What to take away |
| --- | --- | --- |
| 2 minutes | [The original pitch and the decisions behind it](studio/design/vision.md) | Why the basketball and trivia need each other, what changed, what to preserve |
| 4 minutes | [The people at the park](studio/design/park.md) | Seven, Check, creator rivals, the regulars, guest appearances, player identities and the comedy test |
| 4 minutes | [One possession and the Script Machine](studio/design/possession.md) | Exact current rules, how defense matters, how the ref knows and which experiments are still on paper |
| As needed | [Question writing and future modes](studio/design/playbook.md) | Example prompts, grading, content review, bonus formats, multiplayer and the old seven-round idea |
| Before visual work | [Art, motion and evidence](studio/design/direction.md) | Approved references, character sheets, camera rules, sound, demo standards and open visual gaps |

## How to pick up the work

1. Check the current branch and local changes. Take the maintainer’s latest assignment. The design backlog is a record of possibilities. It does not authorize a gameplay change, a new service or publication.
2. From the repository root, run `node build.cjs`. Only `dist/` is the static site. For the offline game, open the generated file linked above in a WebGL 2 browser. Do a possession on both sides before changing either.
3. From `studio/engineering/blacktop`, run `npm run test:rules`, then `node check-launch.cjs chromium` and `node check-launch.cjs chromium landscape` with Chrome installed. See [the test matrix](CONTRIBUTING.md) for specialized checks. Rebuild after source edits. Keep the generated offline file in sync.
4. At handoff, give the next person the changes, commands, actual results, failures, evidence and what remains open. Update the relevant chapter when the rules or direction change. Label a proposal as a proposal until a decision and playable evidence exist.

**Launch boundary at this handoff.** The solo candidate reached local testing. Real phone keyboards, the X in-app browser, sustained device performance and the live share card still need verification. Hosting, public URL, README, repository naming and launch copy belong to the launch owner. Confirm their current status separately. No assumption that a background worker or live deployment exists.

## Suggested skills

Use game playtesting for input, mobile controls and full sessions. Use Three.js/WebGL and inverse kinematics for animation work. Use question editing and independent answer review for trivia. Use code review before merging. All essential context is in this tree. The game needs no private account, paid model, original chat or external AI to run.
