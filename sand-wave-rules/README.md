# Sand & Wave rules (engine-free)

Written and checked by the thread that owns the design docs. Notes, not instructions. Checked in Node only, never in a browser or with a physics engine.

Findings from running the numbers (crab height = 1 unit, beach 40 x 40):
- A 5-ball wall on an open beach does almost nothing: water flows round both ends (depth behind 0.71 -> 0.69).
- The wall works in a cove: two rocks with a 5-unit opening. Medium wave (crest 1.8): one layer loses 2 of 5 bricks, two layers hold. Big wave (2.4): one layer goes, two layers lose about half.
- The yard behind needs a shallow hollow (0.35 deep), or no pool stays after the wave.
- Steering: blend the crab's input with the direction from crab to ball centre. Force at the contact point alone only spins the ball.
- Friction must be exp(-k * dt), or the water changes with the frame rate.
