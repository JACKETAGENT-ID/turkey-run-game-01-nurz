// FARMYARD BREAKOUT — the game loop and the screen state machine.
// Title → play → escaped or caught → title again. The world steps on a
// fixed 1/60 s clock whatever the display's rate; the renderer draws the
// current frame. ?shot=<name> stages one deterministic screenshot scene
// instead of opening the title screen.

import { FIELD, STEP, BEST_KEY } from './config.js';
import { createWorld, resetWorld, stepWorld, EVENT_PICKUP, EVENT_STUMBLE, EVENT_SPOTTED, EVENT_HURT, EVENT_STAGE_CLEAR, EVENT_ESCAPED, EVENT_CAUGHT } from './world.js';
import { render, SCREEN_TITLE, SCREEN_PLAY, SCREEN_ESCAPED, SCREEN_CAUGHT } from './render.js';
import { attachInput, isHeld, wasPressed, takeClick, endOfFrame, KEY_LEFT, KEY_RIGHT, KEY_JUMP, KEY_HIDE, KEY_SPRINT, KEY_START, KEY_RESTART } from './input.js';
import { unlockAudio, playPickup, playThud, playAlarm, playHurt, playEscape, playClick, playSwish, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 1) || 1;
const shotName = params.get('shot');

const world = createWorld(seed);
let screen = SCREEN_TITLE;
let best = 0;
// A read-only handle for local playtesting (title → play → end → restart).
window.__farmyardBreakout = { world, get screen() { return screen; }, get best() { return best; } };
try {
  best = Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
} catch {
  best = 0;
}

function saveBest() {
  try {
    window.localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // A browser that refuses storage still plays the game.
  }
}

function announce(message) {
  if (statusLine) statusLine.textContent = message;
}

function startRun() {
  resetWorld(world);
  screen = SCREEN_PLAY;
  playClick();
  announce('The run begins. Sneak past the farmer, reach the back door.');
}

function restartRun() {
  startRun();
}

function handleEvents(events) {
  for (const event of events) {
    if (event === EVENT_PICKUP) playPickup();
    else if (event === EVENT_STUMBLE) playThud();
    else if (event === EVENT_SPOTTED) playAlarm();
    else if (event === EVENT_HURT) playHurt();
    else if (event === EVENT_STAGE_CLEAR) playEscape();
    else if (event === EVENT_ESCAPED) {
      playEscape();
      if (world.score > best) {
        best = world.score;
        saveBest();
      }
      screen = SCREEN_ESCAPED;
      announce(`Escaped! Score ${world.score}. Press R to run again.`);
    } else if (event === EVENT_CAUGHT) {
      playHurt();
      if (world.score > best) {
        best = world.score;
        saveBest();
      }
      screen = SCREEN_CAUGHT;
      announce(`Caught! Score ${world.score}. Press R to run again.`);
    }
  }
}

attachInput(canvas);
window.addEventListener('keydown', (event) => {
  unlockAudio();
  if (event.code === 'KeyM') toggleMute();
});
canvas.addEventListener('mousedown', () => unlockAudio());

let lastTime = 0;
let accumulator = 0;
let previousKnifeAngle = world.knifeAngle;

function frame(now) {
  const elapsed = Math.min(0.25, (now - lastTime) / 1000 || 0);
  lastTime = now;
  const click = takeClick();

  if (screen === SCREEN_TITLE) {
    if (wasPressed(KEY_START) || click !== null) startRun();
  } else if (screen === SCREEN_ESCAPED || screen === SCREEN_CAUGHT) {
    if (wasPressed(KEY_RESTART) || click !== null) restartRun();
  } else {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const move = (isHeld(KEY_RIGHT) ? 1 : 0) - (isHeld(KEY_LEFT) ? 1 : 0);
      const jump = wasPressed(KEY_JUMP) || click !== null;
      const input = {
        move,
        jump,
        hide: isHeld(KEY_HIDE),
        sprint: isHeld(KEY_SPRINT),
      };
      const events = stepWorld(world, input);
      handleEvents(events);
      // The knife's swish as it sweeps past the turkey.
      if (world.layout.knife && Math.sign(world.knifeAngle) !== Math.sign(previousKnifeAngle)) {
        if (Math.abs(world.knifeTip.x - (world.turkey.x + 29)) < 300) playSwish();
      }
      previousKnifeAngle = world.knifeAngle;
      if (world.over !== null) break;
    }
  }

  render(ctx, world, screen, best, world.time);
  endOfFrame();
  requestAnimationFrame(frame);
}

if (shotName !== null) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  render(ctx, world, screen, best, world.time);
  announce(`Screenshot scene: ${shotName}.`);
} else {
  announce('Farmyard Breakout. Press Enter to start.');
  requestAnimationFrame((now) => {
    lastTime = now;
    requestAnimationFrame(frame);
  });
}
