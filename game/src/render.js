// Lullock — one frame of the night: the sky, the moon, the three rings, the
// constellation lines, the breathing circle, and the quiet words on each screen.
// Everything dims with state.dim, so the scene falls gently from the brighter
// opening to the dark end; nothing ever jumps in light.
import {
  BREATH_COUNT,
  BREATH_IN,
  BREATH_OUT,
  CENTER,
  FIELD,
  PALETTE,
  RING_RADII,
  RING_SLOTS,
} from './config.js';
import {
  PHASE_BREATH,
  PHASE_DONE,
  PHASE_PAUSE,
  PHASE_PLAY,
  PHASE_TITLE,
  breathPhase,
  companions,
  constellationName,
  settledCount,
} from './puzzle.js';

const TAU = Math.PI * 2;

function shade(rgb, k) {
  return `rgb(${Math.round(rgb[0] * k)}, ${Math.round(rgb[1] * k)}, ${Math.round(rgb[2] * k)})`;
}

function starPoint(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  // Four soft rays, so a star reads as a star even when small.
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - r * 2.2, y);
  ctx.lineTo(x + r * 2.2, y);
  ctx.moveTo(x, y - r * 2.2);
  ctx.lineTo(x, y + r * 2.2);
  ctx.stroke();
}

function drawSky(ctx, state) {
  const dim = state.dim;
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  g.addColorStop(0, shade(PALETTE.skyTop, dim));
  g.addColorStop(1, shade(PALETTE.skyBottom, dim));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const s of state.sky) {
    const tw = 0.55 + 0.45 * Math.sin(state.time * s.tw + s.ph);
    ctx.globalAlpha = (0.25 + 0.6 * tw) * dim;
    starPoint(ctx, s.x * FIELD.width, s.y * FIELD.height, s.r, PALETTE.star);
  }
  ctx.globalAlpha = 1;
}

function drawHills(ctx, state) {
  const dim = state.dim;
  ctx.fillStyle = shade(PALETTE.hill, dim);
  ctx.beginPath();
  ctx.moveTo(0, FIELD.height);
  ctx.lineTo(0, 640);
  for (let x = 0; x <= FIELD.width; x += 40) {
    ctx.lineTo(x, 640 - 26 * Math.sin(x * 0.004 + 1.3) - 12 * Math.sin(x * 0.011 + 0.5));
  }
  ctx.lineTo(FIELD.width, FIELD.height);
  ctx.closePath();
  ctx.fill();
  // A few sleepy lights in the valley, dimmer as the night deepens.
  ctx.globalAlpha = 0.75 * dim;
  ctx.fillStyle = PALETTE.gold;
  for (const [x, y] of [[180, 668], [420, 682], [980, 672], [1140, 684]]) {
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, state) {
  const dim = state.dim;
  ctx.save();
  ctx.globalAlpha = 0.9 * dim;
  ctx.fillStyle = PALETTE.moonGlow;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 96, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = dim;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, 62, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(180, 168, 130, ${0.5 * dim})`;
  for (const [dx, dy, r] of [[-18, -12, 9], [14, 8, 12], [-6, 22, 7], [24, -20, 5]]) {
    ctx.beginPath();
    ctx.arc(CENTER.x + dx, CENTER.y + dy, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// The moonbeam notch at the top of the rings: where every gold star belongs.
function drawNotch(ctx, state) {
  const dim = state.dim;
  ctx.save();
  ctx.globalAlpha = 0.9 * dim;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  const r = RING_RADII[2] + 26;
  ctx.beginPath();
  ctx.moveTo(CENTER.x - 16, CENTER.y - r);
  ctx.lineTo(CENTER.x, CENTER.y - r - 14);
  ctx.lineTo(CENTER.x + 16, CENTER.y - r);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  // Below the chevron, clear of the title and the constellation name.
  ctx.fillText('the moonbeam', CENTER.x, CENTER.y - r + 38);
  ctx.restore();
}

function drawRing(ctx, state, i) {
  const ring = state.rings[i];
  const dim = state.dim;
  const selected = state.selected === i && state.phase === PHASE_PLAY;
  ctx.save();
  ctx.globalAlpha = dim;
  ctx.strokeStyle = selected ? PALETTE.ringSelected : PALETTE.ring;
  ctx.lineWidth = selected ? 2.5 : 1.5;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, ring.radius, 0, TAU);
  ctx.stroke();
  // Companion stars sit on the ring; the gold star is the one to settle.
  for (const slot of companions(state, i)) {
    const a = ring.angle + (slot / RING_SLOTS) * TAU - Math.PI / 2;
    const x = CENTER.x + Math.cos(a) * ring.radius;
    const y = CENTER.y + Math.sin(a) * ring.radius;
    starPoint(ctx, x, y, 3.2, PALETTE.star);
  }
  const ga = ring.angle - Math.PI / 2;
  const gx = CENTER.x + Math.cos(ga) * ring.radius;
  const gy = CENTER.y + Math.sin(ga) * ring.radius;
  if (ring.locked) {
    ctx.globalAlpha = dim;
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gx, gy, 11, 0, TAU);
    ctx.stroke();
  }
  starPoint(ctx, gx, gy, ring.locked ? 6 : 5, PALETTE.gold);
  ctx.restore();
}

function drawConstellationLines(ctx, state) {
  if (settledCount(state) === 0) return;
  ctx.save();
  ctx.globalAlpha = 0.55 * state.dim;
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  let started = false;
  for (const ring of state.rings) {
    if (!ring.locked) continue;
    const a = ring.angle - Math.PI / 2;
    const x = CENTER.x + Math.cos(a) * ring.radius;
    const y = CENTER.y + Math.sin(a) * ring.radius;
    if (!started) { ctx.moveTo(CENTER.x, CENTER.y); ctx.lineTo(x, y); started = true; }
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function text(ctx, s, x, y, font, color, align = 'center') {
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = align;
  ctx.fillText(s, x, y);
}

function drawHud(ctx, state) {
  const dim = state.dim;
  ctx.save();
  ctx.globalAlpha = dim;
  text(ctx, 'L U L L O C K', CENTER.x, 52, '28px system-ui, sans-serif', PALETTE.text);
  if (state.phase === PHASE_PLAY || state.phase === PHASE_PAUSE) {
    text(ctx, constellationName(state), CENTER.x, 84, 'italic 19px system-ui, sans-serif', PALETTE.muted);
    const n = settledCount(state);
    text(ctx, n === 3 ? 'the constellation is complete — breathe, the night is dimming'
      : `${n} of 3 stars settled — turn a ring, bring its gold star to the moonbeam`,
      CENTER.x, FIELD.height - 34, '16px system-ui, sans-serif', PALETTE.muted);
    text(ctx, 'no score · no timer · nothing to fail', CENTER.x, FIELD.height - 12,
      '13px system-ui, sans-serif', PALETTE.muted);
  }
  ctx.restore();
}

function drawBreath(ctx, state) {
  const bp = breathPhase(state);
  const dim = state.dim;
  const maxR = 150;
  const r = 46 + bp.k * (maxR - 46);
  ctx.save();
  ctx.globalAlpha = 0.9 * dim;
  ctx.strokeStyle = PALETTE.breath;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, r, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.25 * dim;
  ctx.fillStyle = PALETTE.breath;
  ctx.beginPath();
  ctx.arc(CENTER.x, CENTER.y, r, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = dim;
  text(ctx, bp.inhale ? 'breathe in…' : 'breathe out…', CENTER.x, CENTER.y - 6,
    '30px system-ui, sans-serif', PALETTE.text);
  text(ctx, `slow breath ${bp.breath} of ${BREATH_COUNT}`, CENTER.x, CENTER.y + 30,
    '16px system-ui, sans-serif', PALETTE.muted);
  text(ctx, 'the night is done — let it carry you to sleep', CENTER.x, FIELD.height - 34,
    '16px system-ui, sans-serif', PALETTE.muted);
  ctx.restore();
}

function drawTitle(ctx, state) {
  ctx.save();
  ctx.globalAlpha = state.dim;
  text(ctx, 'Lullock', CENTER.x, 210, '72px Georgia, serif', PALETTE.text);
  text(ctx, 'the bedtime puzzle that dims you to sleep', CENTER.x, 252,
    'italic 22px Georgia, serif', PALETTE.muted);
  text(ctx, 'Turn the rings. Settle the stars. Let the night grow dark and quiet.',
    CENTER.x, 560, '18px system-ui, sans-serif', PALETTE.text);
  text(ctx, 'Click or press Enter to begin  ·  ← → turn a ring  ·  1 2 3 choose a ring  ·  M mute',
    CENTER.x, 596, '15px system-ui, sans-serif', PALETTE.muted);
  if (state.nights > 0) {
    text(ctx, `${state.nights} night${state.nights === 1 ? '' : 's'} settled before this one`,
      CENTER.x, 628, '14px system-ui, sans-serif', PALETTE.muted);
  }
  ctx.restore();
}

function drawDone(ctx, state) {
  ctx.save();
  ctx.globalAlpha = state.dim;
  text(ctx, 'Sleep well.', CENTER.x, 330, '56px Georgia, serif', PALETTE.text);
  text(ctx, 'Three constellations settled, three slow breaths taken.', CENTER.x, 378,
    '19px system-ui, sans-serif', PALETTE.muted);
  text(ctx, 'Press R to settle another night', CENTER.x, 420,
    '16px system-ui, sans-serif', PALETTE.muted);
  ctx.restore();
}

export function draw(ctx, state) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, state);
  // During the breathing cue and the farewell the moon steps aside: the
  // breathing circle takes its place, so its words stay readable.
  if (state.phase !== PHASE_BREATH && state.phase !== PHASE_DONE) drawMoon(ctx, state);
  drawHills(ctx, state);
  if (state.phase !== PHASE_TITLE) {
    if (state.phase === PHASE_PLAY || state.phase === PHASE_PAUSE) {
      drawNotch(ctx, state);
      drawHud(ctx, state);
    }
    for (let i = 0; i < state.rings.length; i += 1) drawRing(ctx, state, i);
    drawConstellationLines(ctx, state);
  }
  if (state.phase === PHASE_TITLE) drawTitle(ctx, state);
  if (state.phase === PHASE_BREATH) drawBreath(ctx, state);
  if (state.phase === PHASE_DONE) drawDone(ctx, state);
  // The dimming veil: the whole scene falls together, never in a jump.
  if (state.dim < 1) {
    ctx.fillStyle = `rgba(4, 6, 18, ${(1 - state.dim) * 0.55})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }
}

export { BREATH_IN, BREATH_OUT };
