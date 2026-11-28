// Lullock — the pure puzzle logic: three rings turn, settle, and dim the night.
// No DOM here, so Node can test it directly. A ring is settled when its gold
// star sits under the moonbeam notch at the top; a constellation is complete
// when all three rings have settled, and the night then dims one step.
import {
  BREATH_COUNT,
  BREATH_IN,
  BREATH_OUT,
  CONSTELLATIONS,
  DIM_STEPS,
  RING_RADII,
  RING_SLOTS,
  ROTATE_SPEED,
  SETTLE_PAUSE,
  SNAP_TOLERANCE,
} from './config.js';
import { mulberry32, range } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_PAUSE = 'pause';
export const PHASE_BREATH = 'breath';
export const PHASE_DONE = 'done';

export const EVENT_SETTLE = 'settle';
export const EVENT_CONSTELLATION = 'constellation';
export const EVENT_DONE = 'done';

export function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function freshRings(rng, constellation) {
  const def = CONSTELLATIONS[constellation];
  return RING_RADII.map((radius, i) => {
    let angle = range(rng, -Math.PI, Math.PI);
    // A fresh ring never starts settled: keep it well away from its target.
    if (Math.abs(wrapAngle(angle - def.targets[i])) < 0.6) angle += 1.2;
    return { radius, angle: wrapAngle(angle), target: def.targets[i], locked: false, spin: 0 };
  });
}

export function createPuzzle(seed) {
  const rng = mulberry32(seed);
  const sky = [];
  for (let i = 0; i < 90; i += 1) {
    sky.push({ x: rng(), y: rng() * 0.62, r: range(rng, 0.6, 1.9), tw: range(rng, 0.4, 1.4), ph: range(rng, 0, Math.PI * 2) });
  }
  return {
    seed,
    phase: PHASE_TITLE,
    constellation: 0,
    rings: freshRings(rng, 0),
    sky,
    selected: 0,
    dim: DIM_STEPS[0],
    dimTarget: DIM_STEPS[0],
    pauseT: 0,
    breathT: 0,
    breathsDone: 0,
    nights: 0,
    time: 0,
  };
}

export function constellationName(state) {
  return CONSTELLATIONS[state.constellation].name;
}

export function companions(state, ringIndex) {
  return CONSTELLATIONS[state.constellation].companions[ringIndex];
}

export function settledCount(state) {
  return state.rings.filter((r) => r.locked).length;
}

export function isComplete(state) {
  return state.rings.every((r) => r.locked);
}

// Where the breathing circle is in its slow cycle: 0..1 in, then 1..0 out.
export function breathPhase(state) {
  const cycle = BREATH_IN + BREATH_OUT;
  const t = state.breathT % cycle;
  if (t < BREATH_IN) return { inhale: true, k: t / BREATH_IN, breath: Math.floor(state.breathT / cycle) + 1 };
  return { inhale: false, k: 1 - (t - BREATH_IN) / BREATH_OUT, breath: Math.floor(state.breathT / cycle) + 1 };
}

function resetNight(state, seed) {
  const fresh = createPuzzle(seed);
  fresh.nights = state.nights + 1;
  fresh.phase = PHASE_PLAY;
  return fresh;
}

export function step(state, dt, input) {
  const events = [];
  state.time += dt;
  const target = DIM_STEPS[state.phase === PHASE_BREATH || state.phase === PHASE_DONE
    ? CONSTELLATIONS.length : state.constellation];
  state.dimTarget = target;
  state.dim += (state.dimTarget - state.dim) * Math.min(1, 0.35 * dt);

  if (state.phase === PHASE_TITLE) {
    if (input.start) state.phase = PHASE_PLAY;
    return events;
  }
  if (state.phase === PHASE_DONE) {
    if (input.restart) return events.concat([EVENT_DONE]);
    return events;
  }
  if (state.phase === PHASE_BREATH) {
    state.breathT += dt;
    state.breathsDone = Math.floor(state.breathT / (BREATH_IN + BREATH_OUT));
    if (state.breathsDone >= BREATH_COUNT) {
      state.phase = PHASE_DONE;
      events.push(EVENT_DONE);
    }
    return events;
  }
  if (state.phase === PHASE_PAUSE) {
    state.pauseT += dt;
    if (state.pauseT >= SETTLE_PAUSE) {
      state.constellation += 1;
      if (state.constellation >= CONSTELLATIONS.length) {
        state.phase = PHASE_BREATH;
        state.breathT = 0;
        state.breathsDone = 0;
      } else {
        const rng = mulberry32(state.seed + state.constellation * 7919);
        state.rings = freshRings(rng, state.constellation);
        state.phase = PHASE_PLAY;
      }
    }
    return events;
  }

  // PHASE_PLAY: choose a ring, then turn it — slowly, never in a hurry.
  if (input.select >= 0 && input.select < state.rings.length) state.selected = input.select;
  const ring = state.rings[state.selected];
  let vel = 0;
  if (!ring.locked) {
    if (input.left) vel -= ROTATE_SPEED;
    if (input.right) vel += ROTATE_SPEED;
    vel += (input.drag || 0) / Math.max(dt, 0.001);
    // A drag is a nudge, never a spin: cap what one frame may turn.
    vel = Math.max(-ROTATE_SPEED * 1.6, Math.min(ROTATE_SPEED * 1.6, vel));
  }
  ring.spin += (vel - ring.spin) * Math.min(1, 14 * dt);
  ring.angle = wrapAngle(ring.angle + ring.spin * dt);
  if (!ring.locked && Math.abs(wrapAngle(ring.angle - ring.target)) < SNAP_TOLERANCE) {
    ring.locked = true;
    ring.angle = ring.target;
    ring.spin = 0;
    events.push(EVENT_SETTLE);
    if (isComplete(state)) {
      state.phase = PHASE_PAUSE;
      state.pauseT = 0;
      events.push(EVENT_CONSTELLATION);
    }
  }
  return events;
}

export function restart(state) {
  return resetNight(state, state.seed + 101);
}
