# Working on OFFBEAT

Read [HANDOFF.md](HANDOFF.md) before editing the main game. Use the [test matrix](CONTRIBUTING.md) and keep changes focused.

- The playable build and sources are in `studio/engineering/blacktop`. Regenerate `Blacktop.html` from source with `npm run build`. Do not edit the bundle by hand.
- Keep vendored notices, support offline play, and keep art references separate from gameplay.
- Keep local credentials, personal data and machine-specific paths out of commits.
- Report evidence, remaining gaps and tests skipped. Do not claim visual approval based on a single still or automated checks.
