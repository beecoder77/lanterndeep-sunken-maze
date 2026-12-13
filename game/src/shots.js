// Screenshot scenes behind ?shot=cover|early|deep|finish. Each scene plays
// the real rules forward with an autopilot that fetches sun keys, detours
// for a sun-seed, opens vine gates and heads for the EXIT sun gate — so
// every frame is a moment a real run passes through, seed-identical.

import { createRun, stepRun } from './world.js';
import { bfsPath } from './maze-gen.js';

const STEP = 1 / 30;

/** Waypoints a competent gardener visits: each sun key, its vine gate, then EXIT. */
function routeWaypoints(run, shardDetour) {
  const { maze } = run;
  const points = [];
  maze.doors.forEach((door, i) => {
    const key = maze.keys.find((k) => k.doorId === door.id);
    if (key) points.push({ x: key.x, y: key.y });
    if (shardDetour) {
      maze.shards.slice(i * 2, i * 2 + 2).forEach((s) => points.push({ x: s.x, y: s.y }));
    }
    points.push({ x: door.ax, y: door.ay });
    points.push({ x: door.bx, y: door.by });
  });
  points.push({ x: maze.exit.x, y: maze.exit.y });
  return points;
}

function steerToward(run, waypoint) {
  const path = bfsPath(run.maze, run.player.cellX, run.player.cellY, waypoint.x, waypoint.y, run.openedDoors);
  if (!path || path.length < 2) return { dx: 0, dy: 0, sprint: false };
  const next = path[1];
  const tx = next.x + 0.5 - run.player.x;
  const ty = next.y + 0.5 - run.player.y;
  const length = Math.hypot(tx, ty) || 1;
  return { dx: tx / length, dy: ty / length, sprint: false };
}

/**
 * Play `run` along its route until `stop(run)` says the frame is ready or
 * the run finishes. The gardener is shielded from catches while staging so
 * a topiary beast cannot throw the frame back to a checkpoint.
 */
function playRoute(run, stop, maxSeconds) {
  const points = routeWaypoints(run, true);
  let at = 0;
  for (let t = 0; t < maxSeconds && !run.finished; t += STEP) {
    while (at < points.length
      && run.player.cellX === points[at].x && run.player.cellY === points[at].y) at += 1;
    if (at >= points.length) break;
    const reachable = bfsPath(run.maze, run.player.cellX, run.player.cellY, points[at].x, points[at].y, run.openedDoors);
    if (!reachable) {
      at += 1;
      continue;
    }
    run.player.invulnerable = 5;
    stepRun(run, STEP, steerToward(run, points[at]));
    if (stop(run)) break;
  }
  run.player.invulnerable = 0;
  run.events.length = 0;
  return run;
}

function exploredShare(run) {
  return run.exploredCount / (run.maze.cols * run.maze.rows);
}

/**
 * Stage a named scene and return { run, screen } for the main loop to draw:
 * cover is a late-run frame near EXIT, early shows the map just filling,
 * deep is the violet garden, finish is the sun-gate card with real numbers.
 */
export function stageShot(name, seed) {
  if (name === 'early') {
    const run = createRun(0, seed);
    playRoute(run, (r) => exploredShare(r) > 0.3, 90);
    run.message = 'The garden map fills as you walk.';
    run.messageUntil = run.time + 60;
    return { run, screen: 'play' };
  }
  if (name === 'deep') {
    const run = createRun(4, seed);
    playRoute(run, (r) => exploredShare(r) > 0.46 && r.keysUsed >= 1, 240);
    run.oil = Math.min(run.oil, 17);
    run.message = 'Daylight is fading. Find a sun-jar, or hurry.';
    run.messageUntil = run.time + 60;
    return { run, screen: 'play' };
  }
  if (name === 'finish') {
    const run = createRun(0, seed);
    playRoute(run, () => false, 300);
    return { run, screen: 'finish' };
  }
  // cover: the Citrus Court late in the run — map mostly filled, a vine
  // gate opened, sun-seeds in hand, the coral EXIT gate ahead.
  const run = createRun(2, seed);
  playRoute(run, (r) => exploredShare(r) > 0.8 && r.keysUsed >= 2
    && Math.abs(r.player.cellX - r.maze.exit.x) + Math.abs(r.player.cellY - r.maze.exit.y) <= 7, 300);
  run.message = 'Sun-thread lit — the coral EXIT gate is just ahead!';
  run.messageUntil = run.time + 60;
  return { run, screen: 'play' };
}
