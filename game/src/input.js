// Lullock — pointer and keyboard, kept deliberately gentle.
// Drag a ring in a circle to turn it; the arrow keys turn the outermost
// unsettled ring a little at a time; R begins a new session once the
// breathing cue has finished. Nothing here is fast: a drag turns the ring
// at the pointer's own pace, and the keys nudge it one small step.

import { RING_RADII, WHEEL_CENTER_X, WHEEL_CENTER_Y } from './config.js';

function pointerAngle(event, rect) {
  const x = event.clientX - rect.left - WHEEL_CENTER_X;
  const y = event.clientY - rect.top - WHEEL_CENTER_Y;
  return (Math.atan2(y, x) * 180) / Math.PI;
}

function pointerRadius(event, rect) {
  const x = event.clientX - rect.left - WHEEL_CENTER_X;
  const y = event.clientY - rect.top - WHEEL_CENTER_Y;
  return Math.hypot(x, y);
}

export function attachInput(canvas, puzzle, callbacks) {
  let draggingRing = -1;
  let lastAngle = 0;

  function onPointerDown(event) {
    callbacks.onFirstGesture();
    const rect = canvas.getBoundingClientRect();
    const radius = pointerRadius(event, rect);
    const ring = puzzle.ringAtRadius(radius, RING_RADII);
    if (ring < 0 || puzzle.rings[ring].settled) return;
    draggingRing = ring;
    lastAngle = pointerAngle(event, rect);
    canvas.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event) {
    if (draggingRing < 0) return;
    const rect = canvas.getBoundingClientRect();
    const angle = pointerAngle(event, rect);
    let delta = angle - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngle = angle;
    puzzle.turnRing(draggingRing, delta);
  }

  function onPointerUp() {
    draggingRing = -1;
  }

  function onKeyDown(event) {
    callbacks.onFirstGesture();
    if (event.key === 'r' || event.key === 'R') {
      callbacks.onRestart();
      return;
    }
    const step = event.key === 'ArrowLeft' ? -3 : event.key === 'ArrowRight' ? 3 : 0;
    if (step === 0) return;
    const target = puzzle.rings.findIndex((ring) => !ring.settled && !ring.settling);
    if (target >= 0) puzzle.turnRing(target, step);
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);

  return function detach() {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
  };
}
