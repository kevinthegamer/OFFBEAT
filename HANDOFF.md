# OFFBEAT · AI handoff

Work from this checkout alone. The playable game is **Blacktop**. Read [the game guide](studio/engineering/blacktop/README.md) for the source map and [review notes](studio/engineering/blacktop/REVIEW.md) for open issues. Build and test from `studio/engineering/blacktop/`. The older `court/` game shares the question bank, matcher and vendored assets.

## First assignment

Reproduce a planted foot sliding during a fast direction change. Begin with `stepFoot` in `athletes.js`, then inspect the hip and ankle solve. Record a baseline before changing the code.

1. Use Seven against Check in a fresh game. For a reproducible diagnostic use a fixed random value of 0.49 on a test Match and a 120 Hz simulation. Take the first 60 steps at rest. Sprint toward the hoop for 110 steps, crossing once on the first sprint step. Release for 45 steps, then sprint with x = 1 and z = −0.4 for 60 steps. Finish by driving straight. Sample the actual posed scene every third simulation step.
2. Track both shoes in world space across consecutive contacts. Distinguish toe roll and flight from a planted shoe sliding. Inspect the same change from both wings. An earlier exploratory probe measured about 10 cm of right-foot travel in one contact frame. Treat that as a lead to reproduce. The probe incorrectly classified some sprint flight as a missing plant.
3. A trial that held the foot beyond its reach limit and added a recovery hop increased slide and stretched the leg. It was discarded. Check swing timing and touchdown velocity before changing reach constraints. Keep a separate straight crossover-to-dunk control via `node capture-drive.cjs`.
4. Compare baseline and candidate at identical simulation steps. Report maximum and typical contact drift, leg reach, clipping, and visible changes to weight transfer. Reject a fix that moves the error to the other foot, breaks the drive or hides contact with a camera cut. Follow [the test matrix](CONTRIBUTING.md) and show the resulting motion.

## Direction to preserve

- Keep the elevated rear view at the top, automatic left and right wing cuts, and first-person defense through replay. The archived low-angle shot is a style study.
- Preserve the 120 Hz simulation, 40 Hz pose updates and display-rate camera. Verify that the defensive wrists stay put between pose ticks.
- Compare against both images in [studio/art](studio/art). Match silhouette, texture, rim lighting, crowd variety and weight in the **playable scene**. Keep art out of runtime backgrounds. A passing camera check only establishes framing.
- Leave trivia, opponent behavior, shot timing, and ladder progression intact for the movement pass. Later work includes sideline animation and crowd variety. Human 2v2 and online matches are future ideas.
- Keep the original game controls accessible on touch and keyboard. Check phone emulation separately from real hardware. Report exactly what was tested.

## Suggested skills

Use Three.js/WebGL animation and inverse kinematics for contact, game playtesting for matching inputs, and code review for unintended changes. No paid model, external service or private project history is required. A human maintainer decides visual acceptance.
