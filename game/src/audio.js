// Lullock — soft sound, generated, never a file.
// A very quiet two-note pad hums underneath the session, a gentle chime
// marks a ring settling, and a soft swell follows each breath. The master
// volume falls as the room dims, so the session quiets as it darkens.
// Audio only starts after the player's first gesture, as browsers require.

import { PALETTE } from './config.js';

// Keep the pad barely there: it should be felt, not listened to.
const PAD_GAIN = 0.035;
const CHIME_GAIN = 0.12;
const BREATH_GAIN = 0.06;

export function createAudio() {
  let context = null;
  let master = null;
  let padOscillators = [];
  let started = false;

  function ensure() {
    if (context) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    return true;
  }

  // Start the pad the first time the player touches the game.
  function start() {
    if (started || !ensure()) return;
    started = true;
    if (context.state === 'suspended') void context.resume();
    const frequencies = [55, 82.5, 110.3];
    for (const frequency of frequencies) {
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      gain.gain.value = PAD_GAIN / frequencies.length;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      padOscillators.push(oscillator);
    }
    master.gain.linearRampToValueAtTime(1, context.currentTime + 2);
  }

  // dim is 0 (bright) to 1 (fully dimmed): the pad fades with the light.
  function setDim(dim) {
    if (!master || !context) return;
    const level = 1 - dim * 0.7;
    master.gain.setTargetAtTime(level, context.currentTime, 0.8);
  }

  function chime() {
    if (!ensure() || !started) return;
    const now = context.currentTime;
    for (const [frequency, delay] of [[523.25, 0], [783.99, 0.18]]) {
      const oscillator = context.createOscillator();
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, now + delay);
      gain.gain.linearRampToValueAtTime(CHIME_GAIN, now + delay + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 2.2);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now + delay);
      oscillator.stop(now + delay + 2.4);
    }
  }

  // A slow swell that follows the breathing circle as it grows and shrinks.
  function breatheSwell(rising) {
    if (!ensure() || !started) return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = rising ? 261.63 : 196.0;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(BREATH_GAIN, now + 1.5);
    gain.gain.linearRampToValueAtTime(0.0001, now + 3.5);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 3.6);
  }

  function dispose() {
    for (const oscillator of padOscillators) {
      try { oscillator.stop(); } catch { /* already stopped */ }
    }
    padOscillators = [];
    if (context) void context.close();
    context = null;
    master = null;
    started = false;
  }

  return { start, setDim, chime, breatheSwell, dispose };
}

// Keep the palette import honest: the audio module shares the session's
// tuning, and the pad's warmth is voiced to sit under the gold accents.
export const AUDIO_ACCENT = PALETTE.ringSettled;
