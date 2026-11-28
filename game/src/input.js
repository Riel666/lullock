// Lullock — keyboard and pointer into one small state: choose a ring, turn it,
// start, settle another night, mute. A drag is a slow turn, never a flick.
import { CENTER, DRAG_SPEED, RING_RADII } from './config.js';

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    drag: 0,
    select: -1,
    start: false,
    restart: false,
    muted: false,
  };
  let dragging = false;
  let lastX = 0;

  function nearestRing(x, y) {
    const d = Math.hypot(x - CENTER.x, y - CENTER.y);
    let best = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < RING_RADII.length; i += 1) {
      const diff = Math.abs(d - RING_RADII[i]);
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    }
    return bestDiff < 46 ? best : -1;
  }

  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = canvasPoint(e);
    const ring = nearestRing(p.x, p.y);
    if (ring >= 0) input.select = ring;
    else input.start = true;
    dragging = true;
    lastX = p.x;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const p = canvasPoint(e);
    input.drag += (p.x - lastX) * DRAG_SPEED;
    lastX = p.x;
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { input.left = true; e.preventDefault(); }
    else if (e.key === 'ArrowRight') { input.right = true; e.preventDefault(); }
    else if (e.key === '1' || e.key === '2' || e.key === '3') input.select = Number(e.key) - 1;
    else if (e.key === 'Enter' || e.key === ' ') { input.start = true; e.preventDefault(); }
    else if (e.key === 'r' || e.key === 'R') input.restart = true;
    else if (e.key === 'm' || e.key === 'M') input.muted = !input.muted;
  });
  window.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') input.left = false;
    else if (e.key === 'ArrowRight') input.right = false;
  });

  // One-frame buttons, consumed by the loop after each step.
  input.consume = () => {
    const frame = {
      left: input.left,
      right: input.right,
      drag: input.drag,
      select: input.select,
      start: input.start,
      restart: input.restart,
    };
    input.drag = 0;
    input.select = -1;
    input.start = false;
    input.restart = false;
    return frame;
  };
  return input;
}
