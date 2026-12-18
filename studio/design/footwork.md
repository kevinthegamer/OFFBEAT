# Footwork investigation

**Backlog.** Use this procedure when the selected task concerns foot contact. Work in [the game source](../engineering/blacktop/).

Reproduce a planted foot sliding during a fast direction change. Begin with `stepFoot` in `athletes.js`, then inspect the hip and ankle solve. Record a baseline before changing the code.

1. Use Seven against Check in a fresh game. For a reproducible diagnostic use a fixed random value of 0.49 on a test Match and a 120 Hz simulation. Take the first 60 steps at rest. Sprint toward the hoop for 110 steps, crossing once on the first sprint step. Release for 45 steps, then sprint with x = 1 and z = −0.4 for 60 steps. Finish by driving straight. Sample the actual posed scene every third simulation step.
2. Track both shoes in world space across consecutive contacts. Distinguish toe roll and flight from a planted shoe sliding. Inspect the same change from both wings. An earlier exploratory probe measured about 10 cm of right-foot travel in one contact frame. Treat that as a lead to reproduce. The probe incorrectly classified some sprint flight as a missing plant.
3. A trial that held the foot beyond its reach limit and added a recovery hop increased slide and stretched the leg. It was discarded. Check swing timing and touchdown velocity before changing reach constraints. Keep a separate straight crossover-to-dunk control via `node capture-drive.cjs`.
4. Compare baseline and candidate at identical simulation steps. Report maximum and typical contact drift, leg reach, clipping, and visible changes to weight transfer. Reject a fix that moves the error to the other foot, breaks the drive or hides contact with a camera cut. Follow [the test matrix](../../CONTRIBUTING.md) and show the resulting motion.

[Return to the handoff](../../HANDOFF.md)
