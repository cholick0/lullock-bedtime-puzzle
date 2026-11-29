// Lullock — the moon wheel's state: three rings, one slow puzzle.
// Each ring carries one golden moon segment. The player turns a ring by
// dragging it; when its moon segment drifts close to the guide beam at
// the top of the wheel, the ring eases into place and locks with a soft
// chime. There is no wrong move: a ring that is not near the guide simply
// keeps turning, and the wheel's own drift never pushes a settled ring
// out of place. When all three rings have settled, the moon rises and
// the session moves to its breathing cue.

import {
  DRIFT_DEGREES_PER_SECOND,
  RING_COUNT,
  SEGMENTS_PER_RING,
  SETTLE_SECONDS,
  SETTLE_WINDOW_DEGREES,
} from './config.js';

const FULL_CIRCLE = 360;
const SEGMENT_DEGREES = FULL_CIRCLE / SEGMENTS_PER_RING;
// The guide beam points straight up from the wheel's centre.
const GUIDE_ANGLE = -90;

// Keep an angle inside (-180, 180] so "how far from home" is always the
// short way round.
export function wrapAngle(degrees) {
  let wrapped = degrees % FULL_CIRCLE;
  if (wrapped > 180) wrapped -= FULL_CIRCLE;
  if (wrapped <= -180) wrapped += FULL_CIRCLE;
  return wrapped;
}

export function createPuzzle(random) {
  const pick = random ?? Math.random;
  // Each ring starts scattered: a random offset that is never already
  // inside the settle window, so the player always has turning to do.
  const rings = [];
  for (let ring = 0; ring < RING_COUNT; ring += 1) {
    let offset = (pick() * FULL_CIRCLE - 180) | 0;
    while (Math.abs(wrapAngle(offset)) < SETTLE_WINDOW_DEGREES + 10) {
      offset = (pick() * FULL_CIRCLE - 180) | 0;
    }
    rings.push({
      angle: offset,
      settled: false,
      settling: false,
      settleProgress: 0,
      settleFrom: 0,
    });
  }

  function settledCount() {
    return rings.filter((ring) => ring.settled).length;
  }

  function allSettled() {
    return settledCount() === RING_COUNT;
  }

  // Advance the wheel by dt seconds: the free drift, and any ring that is
  // easing into its home angle. Returns the rings that settled this step.
  function update(dtSeconds) {
    const newlySettled = [];
    for (const ring of rings) {
      if (ring.settled) continue;
      if (ring.settling) {
        ring.settleProgress += dtSeconds / SETTLE_SECONDS;
        const t = Math.min(1, ring.settleProgress);
        // Ease out: fast at first, then a gentle stop, never a snap.
        const eased = 1 - (1 - t) * (1 - t);
        ring.angle = ring.settleFrom * (1 - eased);
        if (t >= 1) {
          ring.angle = 0;
          ring.settling = false;
          ring.settled = true;
          newlySettled.push(ring);
        }
        continue;
      }
      ring.angle = wrapAngle(ring.angle + DRIFT_DEGREES_PER_SECOND * dtSeconds);
      if (Math.abs(wrapAngle(ring.angle)) <= SETTLE_WINDOW_DEGREES) {
        ring.settling = true;
        ring.settleProgress = 0;
        ring.settleFrom = ring.angle;
      }
    }
    return newlySettled;
  }

  // Turn a ring by the pointer's movement. A settled ring never moves.
  function turnRing(index, deltaDegrees) {
    const ring = rings[index];
    if (!ring || ring.settled || ring.settling) return;
    ring.angle = wrapAngle(ring.angle + deltaDegrees);
  }

  // Which ring, if any, sits under a point on the wheel (by radius).
  function ringAtRadius(radius, radii) {
    let best = -1;
    let bestGap = Infinity;
    for (let i = 0; i < radii.length; i += 1) {
      const gap = Math.abs(radius - radii[i]);
      if (gap < bestGap) {
        bestGap = gap;
        best = i;
      }
    }
    return bestGap <= 26 ? best : -1;
  }

  function reset(randomFn) {
    const fresh = createPuzzle(randomFn ?? pick);
    rings.length = 0;
    for (const ring of fresh.rings) rings.push(ring);
  }

  return {
    rings,
    settledCount,
    allSettled,
    update,
    turnRing,
    ringAtRadius,
    reset,
    segmentDegrees: SEGMENT_DEGREES,
    guideAngle: GUIDE_ANGLE,
  };
}
