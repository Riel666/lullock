// Lullock — bootstrap: pose a shot state when asked, run the fixed-step loop,
// draw every frame, and let the night dim and quiet as the puzzle settles.
import { FIELD } from './config.js';
import { audioChime, audioSetDim, audioSetMuted, audioStart } from './audio.js';
import { createInput } from './input.js';
import {
  EVENT_CONSTELLATION,
  EVENT_DONE,
  EVENT_SETTLE,
  PHASE_DONE,
  createPuzzle,
  restart,
  step,
} from './puzzle.js';
import { draw } from './render.js';
import { autopilot, pose } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

let state = createPuzzle(seed);
if (shot) state = pose(state, shot, seed);
const input = createInput(canvas);
const shotMode = shot !== null;

let last = performance.now();
let frames = 0;
let announced = '';

function announce(text) {
  if (text === announced) return;
  announced = text;
  status.textContent = text;
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const frameInput = input.consume();
  const events = step(state, dt, frameInput);
  if (frameInput.start) audioStart();
  audioSetMuted(input.muted);
  audioSetDim(state.dim);
  for (const e of events) {
    if (e === EVENT_SETTLE) audioChime();
    if (e === EVENT_CONSTELLATION) audioChime();
    if (e === EVENT_DONE && frameInput.restart) state = restart(state);
  }
  if (state.phase === PHASE_DONE && frameInput.restart) state = restart(state);
  draw(ctx, state);
  frames += 1;
  if (shotMode) {
    // A posed shot is one frozen moment: hold it still for the camera.
    state.time = 1.2;
    if (frames >= 2) window.__shotReady = true;
  } else {
    if (state.phase === 'play') announce('A ring is turning. Bring its gold star to the moonbeam.');
    else if (state.phase === 'breath') announce('Breathe in as the circle grows, out as it shrinks.');
    else if (state.phase === 'done') announce('Sleep well. Press R to settle another night.');
  }
  requestAnimationFrame(frame);
}

// Headless probe hook: `node --input-type=module -e` imports shots.js directly.
window.__lullock = { autopilot, state: () => state };
requestAnimationFrame(frame);
