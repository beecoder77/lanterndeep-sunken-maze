// GLASSGARDEN boot and main loop: title, six hedge gardens under glass, the
// finish card between them, pause, restart, mute, and click-to-walk. The
// ?shot= scenes stage deterministic frames for the entry's screenshots.

import { VIEW, LEVELS, SHARD_COLOUR, KEY_COLOUR, EXIT_GLOW } from './config.js';
import { createRun, stepRun, walkToCell } from './world.js';
import {
  EVENT_SHARD, EVENT_KEY, EVENT_DOOR, EVENT_FLASK,
  EVENT_CAUGHT, EVENT_EXIT, EVENT_STEP, EVENT_LOW_OIL,
} from './world.js';
import { drawRun, drawTitle, drawFinish, drawPaused, burstAt, TITLE_BUTTON, NEXT_BUTTON } from './render.js';
import { installInput, walkWish, takePressed } from './input.js';
import { cellAtPixel } from './geometry.js';
import { stageShot } from './shots.js';
import {
  ensureAudio, toggleMute, dripAmbience, playStep, playShard, playKey,
  playDoor, playFlask, playCaught, playLowOil, playFinish, playClick,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 7);

let screen = 'title';
let seed = Math.floor(Math.random() * 100000) + 1;
let run = createRun(0, seed);
let bestDepth = 0;
try {
  bestDepth = Number(localStorage.getItem('glassgarden-best-garden') || 0);
} catch {
  bestDepth = 0;
}

function announce(text) {
  status.textContent = text;
}

function startDepth(levelIndex) {
  run = createRun(levelIndex, seed);
  screen = 'play';
  announce(`${run.level.name}. ${run.level.lesson}`);
}

function startCampaign() {
  seed = Math.floor(Math.random() * 100000) + 1;
  startDepth(0);
}

function rememberDepth(levelIndex) {
  bestDepth = Math.max(bestDepth, levelIndex + 1);
  try {
    localStorage.setItem('glassgarden-best-garden', String(bestDepth));
  } catch {
    // A browser that refuses storage still plays the whole game.
  }
}

function handleRunEvents() {
  for (const event of run.events) {
    if (event === EVENT_SHARD) {
      playShard();
      burstAt(run.player.x, run.player.y, SHARD_COLOUR, 16);
    } else if (event === EVENT_KEY) {
      playKey();
      burstAt(run.player.x, run.player.y, KEY_COLOUR, 14);
    } else if (event === EVENT_DOOR) {
      playDoor();
      burstAt(run.player.x, run.player.y, '#ff9f43', 18);
    } else if (event === EVENT_FLASK) {
      playFlask();
      burstAt(run.player.x, run.player.y, '#ffb35c', 12);
    } else if (event === EVENT_CAUGHT) {
      playCaught();
      burstAt(run.player.x, run.player.y, '#ff5d73', 20);
    } else if (event === EVENT_LOW_OIL) {
      playLowOil();
    } else if (event === EVENT_STEP) {
      playStep(walkWish().sprint);
    } else if (event === EVENT_EXIT) {
      playFinish();
      burstAt(run.maze.exit.x + 0.5, run.maze.exit.y + 0.5, EXIT_GLOW, 42);
      rememberDepth(run.levelIndex);
      screen = 'finish';
      announce(`Through the sun gate in ${run.finishTime.toFixed(1)} seconds, ${run.steps} steps.`);
    }
  }
}

function inside(box, x, y) {
  return x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
}

function onPointer(x, y) {
  ensureAudio();
  if (screen === 'title' && inside(TITLE_BUTTON, x, y)) {
    playClick();
    startCampaign();
    return;
  }
  if (screen === 'finish' && inside(NEXT_BUTTON, x, y)) {
    playClick();
    if (run.levelIndex + 1 < LEVELS.length) startDepth(run.levelIndex + 1);
    else startCampaign();
    return;
  }
  if (screen === 'play') {
    const cell = cellAtPixel(run.maze, x, y);
    if (cell && walkToCell(run, cell.x, cell.y)) playClick();
  }
}

installInput(canvas, onPointer);

function handleKeys() {
  for (const code of takePressed()) {
    ensureAudio();
    if (code === 'KeyM') {
      announce(toggleMute() ? 'Sound off.' : 'Sound on.');
    } else if (screen === 'title' && (code === 'Enter' || code === 'Space')) {
      startCampaign();
    } else if (screen === 'play' && (code === 'KeyP' || code === 'Escape')) {
      screen = 'pause';
    } else if (screen === 'pause' && (code === 'KeyP' || code === 'Enter' || code === 'Escape')) {
      screen = 'play';
    } else if ((screen === 'play' || screen === 'pause') && code === 'KeyR') {
      startDepth(run.levelIndex);
    } else if (screen === 'finish' && (code === 'Enter' || code === 'Space')) {
      if (run.levelIndex + 1 < LEVELS.length) startDepth(run.levelIndex + 1);
      else startCampaign();
    }
  }
}

if (shotName) {
  const staged = stageShot(shotName, shotSeed);
  run = staged.run;
  screen = staged.screen;
  const drawShot = () => {
    const now = 12.5;
    if (screen === 'title') drawTitle(ctx, run, now, 3);
    else if (screen === 'finish') drawFinish(ctx, run, now, false);
    else drawRun(ctx, run, now, 0);
  };
  drawShot();
  requestAnimationFrame(drawShot);
} else {
  let last = performance.now();
  const frame = (stamp) => {
    const dt = Math.min(0.05, (stamp - last) / 1000);
    last = stamp;
    const now = stamp / 1000;
    handleKeys();
    if (screen === 'play') {
      stepRun(run, dt, walkWish());
      handleRunEvents();
      dripAmbience(dt);
      drawRun(ctx, run, now, dt);
    } else if (screen === 'title') {
      drawTitle(ctx, run, now, bestDepth);
    } else if (screen === 'finish') {
      drawFinish(ctx, run, now, run.levelIndex + 1 >= LEVELS.length);
    } else if (screen === 'pause') {
      drawRun(ctx, run, now, 0);
      drawPaused(ctx);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
