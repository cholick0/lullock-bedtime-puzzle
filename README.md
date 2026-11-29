[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/cholick0/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/cholick0/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — the bedtime puzzle that dims you to sleep

A complete, original, playable web app built for a [make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) bounty. One slow session, no score, no timer, no fail state: turn three rings of the moon wheel until each golden moon settles under the light above. With every settled moon the night deepens and the sound quiets, and when the last moon is home the full moon rises and a short breathing cue — three slow breaths in and out — closes the session.

## Play it

Serve `game/` with any static HTTP server and open `game/index.html` in desktop Chrome. No install, no network.

```sh
python3 -m http.server -d game 8080
# open http://localhost:8080
```

- **Drag** a ring in a circle to turn it; **arrow keys** nudge the outermost unsettled ring; **R** begins again after the breathing cue.
- A ring settles on its own when its golden moon drifts close to the guide beam — gently, never with a snap.
- Sound is generated live with WebAudio (a quiet pad, a soft chime per settled moon, a swell per breath) and starts on your first gesture. It fades as the room dims.

## How it is built

- `game/index.html` — the page: one canvas, no network requests.
- `game/src/config.js` — the session's tuning: drift, settle window, dimming, breaths, palette.
- `game/src/puzzle.js` — the moon wheel's state: ring angles, drift, gentle settling. Pure logic, no DOM.
- `game/src/render.js` — everything drawn: night sky, stars, rings, moon, breathing circle.
- `game/src/input.js` — pointer drag and keyboard, kept deliberately gentle.
- `game/src/audio.js` — soft generated sound that quiets as the room dims.
- `game/src/main.js` — the session loop: play, then breathing, then good night.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — the session at its start, dimmed in the middle, and at the closing breathing cue.

## Screenshots

The three stages of one session: the bright opening, two moons home as the night deepens, and the breathing cue that closes it.
