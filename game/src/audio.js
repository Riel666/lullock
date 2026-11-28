// Lullock — synthesized WebAudio sound, no audio files: a low two-note pad that
// hums under the night, and one soft chime each time a ring settles. The pad
// fades with the dimming scene, so the night grows quieter as it grows darker.
// Nothing plays until the first gesture, as browsers require.
let ctx = null;
let padGain = null;
let muted = false;
let dimLevel = 1;

function ensure() {
  if (ctx) return true;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    padGain = ctx.createGain();
    padGain.gain.value = 0;
    padGain.connect(ctx.destination);
    for (const [freq, g] of [[110, 0.5], [164.81, 0.32], [220, 0.18]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const og = ctx.createGain();
      og.gain.value = g;
      osc.connect(og);
      og.connect(padGain);
      osc.start();
    }
    // A breath-slow swell on the pad, so the hum never sits still.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(padGain.gain);
    lfo.start();
    return true;
  } catch {
    return false;
  }
}

export function audioStart() {
  if (!ensure()) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (padGain) padGain.gain.linearRampToValueAtTime(0.05 * dimLevel, ctx.currentTime + 2);
}

export function audioSetDim(d) {
  dimLevel = d;
  if (ctx && padGain && !muted) {
    padGain.gain.linearRampToValueAtTime(0.05 * dimLevel, ctx.currentTime + 1.5);
  }
}

export function audioSetMuted(m) {
  muted = m;
  if (ctx && padGain) {
    padGain.gain.linearRampToValueAtTime(m ? 0 : 0.05 * dimLevel, ctx.currentTime + 0.4);
  }
}

export function audioChime() {
  if (!ensure() || muted) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const t = ctx.currentTime;
  for (const [freq, at] of [[880, 0], [1318.5, 0.12]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t + at);
    g.gain.linearRampToValueAtTime(0.09 * dimLevel, t + at + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + 1.6);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t + at);
    osc.stop(t + at + 1.7);
  }
}
