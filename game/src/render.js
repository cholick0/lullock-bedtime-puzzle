// Lullock — everything the player sees, drawn on one canvas.
// The scene is a quiet night sky over the moon wheel: stars that breathe
// almost imperceptibly, three rings turning around a soft glow, a faint
// guide beam at the top, and — once the rings have settled — a full moon
// and the slow breathing circle. As rings settle the whole scene dims a
// little, so the player can see the night deepening as they wind down.
// The palette stays low-contrast and readable even at full dim.

import {
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  MAX_DIM_ALPHA,
  PALETTE,
  RING_RADII,
  SEGMENTS_PER_RING,
  WHEEL_CENTER_X,
  WHEEL_CENTER_Y,
} from './config.js';

const TAU = Math.PI * 2;
const STAR_COUNT = 90;

// Stars are placed once, with a fixed seed, so the sky never jumps.
function makeStars() {
  let seed = 20261129;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i += 1) {
    stars.push({
      x: next() * CANVAS_WIDTH,
      y: next() * CANVAS_HEIGHT * 0.85,
      radius: 0.6 + next() * 1.4,
      phase: next() * TAU,
      speed: 0.2 + next() * 0.5,
    });
  }
  return stars;
}

function angleToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

function drawSky(ctx, timeSeconds, dim) {
  const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  void dim;
}

function drawStars(ctx, stars, timeSeconds) {
  for (const star of stars) {
    const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(timeSeconds * star.speed + star.phase));
    ctx.globalAlpha = twinkle * 0.8;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawGuideBeam(ctx) {
  // The beam hangs just above the wheel's top, clear of the hint line.
  const top = WHEEL_CENTER_Y - RING_RADII[RING_RADII.length - 1] - 20;
  ctx.save();
  ctx.strokeStyle = PALETTE.guide;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 9]);
  ctx.beginPath();
  ctx.moveTo(WHEEL_CENTER_X, top + 44);
  ctx.lineTo(WHEEL_CENTER_X, top);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PALETTE.guide;
  ctx.beginPath();
  ctx.arc(WHEEL_CENTER_X, top - 6, 5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawRing(ctx, ring, radius, timeSeconds) {
  const segmentAngle = TAU / SEGMENTS_PER_RING;
  const rotation = angleToRadians(ring.angle);
  ctx.save();
  ctx.translate(WHEEL_CENTER_X, WHEEL_CENTER_Y);
  ctx.rotate(rotation);
  // The ring's band.
  ctx.strokeStyle = ring.settled ? PALETTE.ringSettled : PALETTE.ringLine;
  ctx.globalAlpha = ring.settled ? 0.95 : 0.6;
  ctx.lineWidth = ring.settled ? 5 : 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.stroke();
  // Segment ticks around the band.
  ctx.lineWidth = 1.5;
  for (let i = 0; i < SEGMENTS_PER_RING; i += 1) {
    const a = i * segmentAngle;
    const inner = radius - 9;
    const outer = radius + 9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
    ctx.stroke();
  }
  // The golden moon segment: the piece that belongs under the guide beam.
  // It is drawn at the top of the ring (-90 degrees), so when a ring's
  // angle eases to 0 the moon sits exactly under the beam.
  const moonArc = segmentAngle * 0.62;
  const moonCenter = -Math.PI / 2;
  ctx.globalAlpha = ring.settled ? 1 : 0.85;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(0, 0, radius + 7, moonCenter - moonArc / 2, moonCenter + moonArc / 2);
  ctx.arc(0, 0, radius - 7, moonCenter + moonArc / 2, moonCenter - moonArc / 2, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  void timeSeconds;
}

function drawMoon(ctx, progress) {
  // The full moon rises gently as the last ring settles.
  const radius = 46 * progress;
  if (radius <= 0.5) return;
  const glow = ctx.createRadialGradient(
    WHEEL_CENTER_X, WHEEL_CENTER_Y, radius * 0.4,
    WHEEL_CENTER_X, WHEEL_CENTER_Y, radius * 2.4,
  );
  glow.addColorStop(0, 'rgba(247, 232, 184, 0.35)');
  glow.addColorStop(1, 'rgba(247, 232, 184, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.moon;
  ctx.globalAlpha = 0.35 + 0.65 * progress;
  ctx.beginPath();
  ctx.arc(WHEEL_CENTER_X, WHEEL_CENTER_Y, radius, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBreathingCircle(ctx, breathPhase, inhale) {
  // breathPhase is 0..1 through the current inhale or exhale.
  const eased = inhale
    ? 0.5 - 0.5 * Math.cos(breathPhase * Math.PI)
    : 0.5 + 0.5 * Math.cos(breathPhase * Math.PI);
  const radius = 52 + eased * 74;
  ctx.save();
  ctx.strokeStyle = PALETTE.moon;
  ctx.globalAlpha = 0.35 + 0.45 * eased;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(WHEEL_CENTER_X, WHEEL_CENTER_Y, radius, 0, TAU);
  ctx.stroke();
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(WHEEL_CENTER_X, WHEEL_CENTER_Y, 10 + eased * 8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawText(ctx, text, y, size, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CANVAS_WIDTH / 2, y);
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const stars = makeStars();

  // state: { phase: 'play' | 'breathing' | 'done', dim, puzzle,
  //          moonProgress, breathPhase, breathInhale, breathsDone,
  //          timeSeconds }
  function draw(state) {
    const { dim, puzzle, timeSeconds } = state;
    drawSky(ctx, timeSeconds, dim);
    drawStars(ctx, stars, timeSeconds);

    if (state.phase === 'play') {
      drawGuideBeam(ctx);
      for (let i = 0; i < puzzle.rings.length; i += 1) {
        drawRing(ctx, puzzle.rings[i], RING_RADII[i], timeSeconds);
      }
      const settled = puzzle.settledCount();
      drawText(ctx, 'Lullock', 48, 30, PALETTE.text, 0.95);
      drawText(
        ctx,
        settled === 0
          ? 'Drag a ring to turn it — guide each golden moon to the light above.'
          : `${settled} of 3 moons home — the night deepens as you settle each one.`,
        86, 17, PALETTE.textDim, 0.9,
      );
      drawText(ctx, 'No score. No timer. Just the slow turning of the wheel.', 566, 15, PALETTE.textDim, 0.75);
    } else {
      drawMoon(ctx, state.moonProgress);
      if (state.phase === 'breathing') {
        drawBreathingCircle(ctx, state.breathPhase, state.breathInhale);
        drawText(ctx, state.breathInhale ? 'Breathe in…' : 'Breathe out…', 120, 26, PALETTE.text, 0.95);
        drawText(ctx, `Breath ${Math.min(state.breathsDone + 1, 3)} of 3 — slow, all the way down.`, 566, 16, PALETTE.textDim, 0.85);
      } else {
        drawText(ctx, 'Good night.', 300, 40, PALETTE.text, 0.95);
        drawText(ctx, 'The wheel is still. Sleep well.', 350, 19, PALETTE.textDim, 0.9);
        drawText(ctx, 'Press R to begin again, whenever you like.', 566, 15, PALETTE.textDim, 0.7);
      }
    }

    // The dimming veil: the night deepens with every settled ring.
    if (dim > 0) {
      ctx.fillStyle = `rgba(8, 8, 24, ${dim * MAX_DIM_ALPHA})`;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }

  return { draw };
}
