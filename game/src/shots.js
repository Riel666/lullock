// Lullock — posed states for honest screenshots (?shot=start|play|end): the
// same game, the same rules, frozen at three moments of one night — the
// brighter opening, a ring turning halfway through the second constellation,
// and the closing breathing cue. A tiny autopilot turns the rings for the
// play-test probe, steering each unlocked ring toward its target.
import { BREATH_IN, BREATH_OUT, RING_RADII } from './config.js';
import {
  PHASE_BREATH,
  PHASE_PAUSE,
  PHASE_PLAY,
  PHASE_TITLE,
  createPuzzle,
  step,
  wrapAngle,
} from './puzzle.js';

export function pose(state, name, seed) {
  const fresh = createPuzzle(seed);
  if (name === 'start') {
    fresh.phase = PHASE_TITLE;
    return fresh;
  }
  fresh.phase = PHASE_PLAY;
  if (name === 'play') {
    // Second constellation, night already dimmed, first ring settled and the
    // second ring caught mid-turn a little short of the moonbeam.
    fresh.constellation = 1;
    fresh.dim = 0.78;
    fresh.dimTarget = 0.78;
    fresh.rings[0].locked = true;
    fresh.rings[0].angle = fresh.rings[0].target;
    fresh.rings[1].angle = fresh.rings[1].target + 0.55;
    fresh.rings[2].angle = fresh.rings[2].target - 1.9;
    fresh.selected = 1;
    return fresh;
  }
  if (name === 'end') {
    fresh.phase = PHASE_BREATH;
    fresh.constellation = 2;
    fresh.dim = 0.5;
    fresh.dimTarget = 0.5;
    for (const r of fresh.rings) { r.locked = true; r.angle = r.target; }
    // Mid-inhale of the first slow breath: the circle half grown.
    fresh.breathT = BREATH_IN * 0.5;
    return fresh;
  }
  return fresh;
}

// Steer every unlocked ring toward its target at the game's own slow speed.
export function autopilot(state) {
  const input = { left: false, right: false, drag: 0, select: -1, start: true, restart: false };
  if (state.phase === PHASE_PLAY) {
    const ring = state.rings.find((r) => !r.locked);
    if (ring) {
      const i = state.rings.indexOf(ring);
      input.select = i;
      const d = wrapAngle(ring.target - ring.angle);
      if (d > 0.02) input.right = true;
      else if (d < -0.02) input.left = true;
    }
  }
  return input;
}

// Run the real rules headlessly and report how the night went.
export function probe(seed) {
  let state = createPuzzle(seed);
  const dt = 1 / 60;
  let steps = 0;
  let settles = 0;
  let constellations = 0;
  const events = [];
  while (steps < 60 * 600 && state.phase !== 'done') {
    const evs = step(state, dt, autopilot(state));
    for (const e of evs) {
      events.push(e);
      if (e === 'settle') settles += 1;
      if (e === 'constellation') constellations += 1;
    }
    steps += 1;
  }
  return {
    steps,
    seconds: +(steps * dt).toFixed(1),
    settles,
    constellations,
    phase: state.phase,
    dim: +state.dim.toFixed(3),
    breathsDone: state.breathsDone,
    events,
  };
}

export { PHASE_BREATH, PHASE_PAUSE, PHASE_PLAY, PHASE_TITLE, RING_RADII, BREATH_OUT };
