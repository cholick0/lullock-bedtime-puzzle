// Lullock — shared tuning for the whole session.
// One slow, unhurried wind-down: nothing here is a score, a timer or a
// fail state. Every number below is chosen so the session feels calm:
// the wheel drifts on its own, a ring settles gently, the room dims a
// little with each settled ring, and the breathing cue is slow.

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 600;

// The moon wheel: three concentric rings the player turns by dragging.
export const WHEEL_CENTER_X = 480;
export const WHEEL_CENTER_Y = 300;
export const RING_RADII = [70, 120, 170];
export const RING_COUNT = 3;
export const SEGMENTS_PER_RING = 8;

// How close a ring must be to its home angle before it settles (degrees).
export const SETTLE_WINDOW_DEGREES = 7;
// How long a settling ring takes to ease into place (seconds).
export const SETTLE_SECONDS = 1.2;
// The wheel's own drift, so the scene is alive without being rushed.
export const DRIFT_DEGREES_PER_SECOND = 0.4;
// Dragging a ring turns it at this fraction of the pointer's angle.
export const DRAG_TURNS = 1;

// The room dims from 0 (bright opening) to this as rings settle.
export const DIM_PER_SETTLED_RING = 1 / 3;
export const MAX_DIM_ALPHA = 0.55;

// The breathing cue: three slow breaths, then good night.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;

// Palette: a calm low-contrast night, readable even at full dim.
export const PALETTE = {
  skyTop: '#1b2340',
  skyBottom: '#2e2a4e',
  star: '#e8e4f5',
  ringLine: '#8f88b8',
  ringSettled: '#f5d98a',
  guide: '#b7aef0',
  moon: '#f7e8b8',
  text: '#efeaf7',
  textDim: '#b9b2d6',
};
