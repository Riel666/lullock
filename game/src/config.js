// Lullock — every tuning number in one place: the field, the rings, the
// constellations, the dimming steps, the breathing cue, and the palette.
export const FIELD = { width: 1280, height: 720 };
export const CENTER = { x: 640, y: 348 };

export const RING_RADII = [118, 184, 250];
export const RING_SLOTS = 8;
// How fast a ring may turn: slow on purpose, a tired hand never hurries.
export const ROTATE_SPEED = 0.55; // radians per second at full hold
export const DRAG_SPEED = 0.004; // radians per dragged pixel
// A ring settles when its gold star sits this close to the moonbeam notch.
export const SNAP_TOLERANCE = 0.09; // radians, about 5 degrees
export const SETTLE_PAUSE = 1.4; // seconds the finished constellation lingers

// One constellation per ring set: name, the target angle of each ring's gold
// star (0 = straight up, under the moonbeam), and which slots carry the dim
// companion stars that make the ring readable.
export const CONSTELLATIONS = [
  {
    name: 'The Sleeper',
    targets: [0.0, 0.0, 0.0],
    companions: [[2, 5], [1, 4, 6], [3, 6]],
  },
  {
    name: 'The Lantern',
    targets: [0.0, 0.0, 0.0],
    companions: [[1, 6], [2, 5], [0, 4]],
  },
  {
    name: 'The Quiet River',
    targets: [0.0, 0.0, 0.0],
    companions: [[3, 4], [0, 6], [1, 5]],
  },
];

// Brightness of the whole scene as the night deepens: opening, after each
// constellation, and during the breathing cue.
export const DIM_STEPS = [1.0, 0.8, 0.64, 0.5];
export const DIM_EASE = 0.35; // per second, how gently the light falls

export const BREATH_IN = 4; // seconds, the circle grows
export const BREATH_OUT = 6; // seconds, the circle shrinks
export const BREATH_COUNT = 3; // slow breaths before the night ends

export const PALETTE = {
  skyTop: [10, 15, 42],
  skyBottom: [24, 30, 68],
  moon: '#f4ead2',
  moonGlow: 'rgba(244, 234, 210, 0.16)',
  ring: 'rgba(190, 200, 235, 0.34)',
  ringSelected: 'rgba(244, 234, 210, 0.85)',
  star: '#e8ecff',
  gold: '#f2d98c',
  text: '#dfe4f7',
  muted: '#9aa3c4',
  hill: [13, 18, 40],
  breath: '#c9d4f2',
};
