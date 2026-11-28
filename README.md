# lullock

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Riel666/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Riel666/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a bedtime puzzle that dims you to sleep. One slow session: turn three
moonlit rings until each gold star settles under the moonbeam, and the night
grows darker and quieter with every constellation you complete. Three
constellations — the Sleeper, the Lantern, the Quiet River — then a short
breathing cue closes the night. No score, no timer, no fail state, no fast
action: just a calm wind-down for an adult who plays to switch off.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. Static files only — no install, no network.
`node main.ts` with `MAKEFUN_OUTPUT_DIR` set copies `game/` and `screenshots/`
and writes `dossier.json` (152,212 bytes). Screenshots are real renders of the game
in headless Chromium at 1280x720: `1-start.jpg` (32,355 bytes), `2-play.jpg`
(35,355 bytes), `3-end.jpg` (23,249 bytes) — each under the 256 KiB cap.

Headless play-tests with the real rules: an autopilot settles all three
constellations in 58.1 s (9 rings, 3 constellations) and reaches the breathing
cue, which runs its 3 slow breaths to the end screen; Node smoke tests of the
pure puzzle logic (ring rotation, settle detection, constellation advance,
breath timing, dim steps) all pass.

## How to play

- Click a ring (or press 1, 2, 3) to choose it, then drag or hold ← → to turn
  it — slowly. Bring each gold star up to the moonbeam notch at the top.
- A ring settles with a soft chime when its star is under the beam; the night
  dims a little with every constellation.
- After the third constellation, follow the breathing circle: breathe in as it
  grows, breathe out as it shrinks. Three slow breaths, then sleep well.
- Enter starts, R settles another night, M mutes the sound.
