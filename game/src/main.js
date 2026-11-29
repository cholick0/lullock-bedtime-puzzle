// Lullock — the session's heartbeat: one slow puzzle, then breathing.
// The game loop advances the wheel, counts the settled rings, deepens
// the dim a little with each one, and — when the last moon is home —
// lets the moon rise and guides three slow breaths before wishing the
// player good night. Nothing is timed against the player: the only
// clock here is the breath itself.
//
// For screenshots, the page accepts ?shot=start, ?shot=dimmed or
// ?shot=breathe, which opens the session already at that stage.

import { createAudio } from './audio.js';
import {
  BREATH_COUNT,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  DIM_PER_SETTLED_RING,
} from './config.js';
import { attachInput } from './input.js';
import { createPuzzle } from './puzzle.js';
import { createRenderer } from './render.js';

const canvas = document.getElementById('wheel');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const audio = createAudio();
const puzzle = createPuzzle();
const renderer = createRenderer(canvas);

const state = {
  phase: 'play',
  dim: 0,
  puzzle,
  moonProgress: 0,
  breathPhase: 0,
  breathInhale: true,
  breathsDone: 0,
  timeSeconds: 0,
};

function applyShotParam() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (shot === 'dimmed') {
    puzzle.rings[0].angle = 0;
    puzzle.rings[0].settled = true;
    puzzle.rings[1].angle = 0;
    puzzle.rings[1].settled = true;
    state.dim = 2 * DIM_PER_SETTLED_RING;
  } else if (shot === 'breathe') {
    for (const ring of puzzle.rings) {
      ring.angle = 0;
      ring.settled = true;
    }
    state.phase = 'breathing';
    state.dim = 1;
    state.moonProgress = 1;
    state.breathPhase = 0.35;
    state.breathInhale = true;
    state.breathsDone = 0;
  }
}

function beginBreathing() {
  state.phase = 'breathing';
  state.breathPhase = 0;
  state.breathInhale = true;
  state.breathsDone = 0;
  audio.breatheSwell(true);
}

function restart() {
  if (state.phase !== 'done') return;
  puzzle.reset();
  state.phase = 'play';
  state.dim = 0;
  state.moonProgress = 0;
  state.breathPhase = 0;
  state.breathInhale = true;
  state.breathsDone = 0;
}

attachInput(canvas, puzzle, {
  onFirstGesture: () => audio.start(),
  onRestart: restart,
});

let lastTimestamp = null;
function frame(timestamp) {
  if (lastTimestamp === null) lastTimestamp = timestamp;
  const dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
  lastTimestamp = timestamp;
  state.timeSeconds += dt;

  if (state.phase === 'play') {
    const newlySettled = puzzle.update(dt);
    for (const ring of newlySettled) {
      void ring;
      audio.chime();
    }
    state.dim = puzzle.settledCount() * DIM_PER_SETTLED_RING;
    audio.setDim(state.dim);
    if (puzzle.allSettled()) beginBreathing();
  } else if (state.phase === 'breathing') {
    const length = state.breathInhale ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
    state.breathPhase += dt / length;
    state.moonProgress = Math.min(1, state.moonProgress + dt / 3);
    if (state.breathPhase >= 1) {
      state.breathPhase = 0;
      if (state.breathInhale) {
        state.breathInhale = false;
        audio.breatheSwell(false);
      } else {
        state.breathInhale = true;
        state.breathsDone += 1;
        if (state.breathsDone >= BREATH_COUNT) {
          state.phase = 'done';
        } else {
          audio.breatheSwell(true);
        }
      }
    }
  }

  renderer.draw(state);
  requestAnimationFrame(frame);
}

applyShotParam();
requestAnimationFrame(frame);
