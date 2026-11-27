// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. Screens move
// title -> play -> (paused) -> over, and over restarts into play.
//
// ?seed=N fixes the spawn pattern. ?shot=title|run|knife|escaped|caught
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createWorld, EV_CAUGHT, EV_CORN, EV_ESCAPED, EV_FLAP, EV_GOLD, EV_HIT, EV_JUMP, EV_PIE } from './engine.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.farmerX(), audio.isMuted());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.gobble();
    announce('Running! Dodge the farm, reach the Freedom Gate.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    if (world.state.over === 'escaped') {
      audio.escaped();
      announce(`You escaped! Score ${world.state.score}.`);
    } else {
      audio.caught();
      audio.gobble();
      announce(`Caught! Score ${world.state.score}. Best ${best}.`);
    }
  }

  function playEvents(events) {
    if (events & EV_JUMP) audio.jump();
    if (events & EV_FLAP) audio.flap();
    if (events & EV_CORN) audio.corn();
    if (events & EV_GOLD) audio.golden();
    if (events & EV_PIE) audio.pie();
    if (events & EV_HIT) {
      audio.thud();
      announce(world.state.feathers === 1 ? 'Hit! One feather left.' : `Hit! ${world.state.feathers} feathers left.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    const actions = input.takeActions();
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Running!');
      }
    }
    if (screen === SCREEN_TITLE && (actions & ACTION_CONFIRM)) startGame();
    else if (screen === SCREEN_OVER && (actions & ACTION_CONFIRM) && world.state.overT > 0.35) startGame();
    else if (screen === SCREEN_PAUSED && (actions & ACTION_CONFIRM)) screen = SCREEN_PLAY;

    if (screen === SCREEN_PLAY || screen === SCREEN_OVER) {
      const stepInput = {
        jump: screen === SCREEN_PLAY && (actions & ACTION_JUMP) !== 0,
        duck: input.duck(),
      };
      // A jump pressed between fixed steps is queued for the next one.
      let jumpQueued = stepInput.jump;
      while (accumulator >= STEP && (screen === SCREEN_PLAY || screen === SCREEN_OVER)) {
        const events = world.step(STEP, { jump: jumpQueued, duck: stepInput.duck });
        jumpQueued = false;
        playEvents(events);
        accumulator -= STEP;
        if (world.state.over && screen === SCREEN_PLAY) {
          endGame();
          break;
        }
      }
    } else {
      accumulator = 0;
      // The title and pause screens still breathe: advance the world's clock
      // (leaves, light) without moving the run.
      if (screen === SCREEN_TITLE) world.state.time += 1 / 60;
    }
    renderer.draw(world.state, screen, best, world.farmerX(), audio.isMuted());
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  // A small handle for automated play-tests: read the run, nudge the screens.
  window.__gobble = {
    state: () => ({
      screen,
      score: world.state.score,
      distanceM: Math.floor(world.state.distanceM),
      feathers: world.state.feathers,
      over: world.state.over,
    }),
    start: () => startGame(),
  };

  announce('Gobble Run. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
