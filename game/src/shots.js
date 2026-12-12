// Screenshot scenes behind ?shot=cover|title|deep|finish. Each scene plays
// the real rules forward with an autopilot that fetches keys, detours for a
// shard, opens portcullises and heads for the gate — so every frame is a
// moment a real run passes through, and the same seed frames it identically.

import { createRun, stepRun } from './world.js';
import { bfsPath } from './maze-gen.js';

const STEP = 1 / 30;

/** Waypoints a competent bearer visits: each key, its door, then the gate. */
function routeWaypoints(run, shardDetour) {
  const { maze } = run;
  const points = [];
  maze.doors.forEach((door, i) => {
    const key = maze.keys.find((k) => k.doorId === door.id);
    if (key) points.push({ x: key.x, y: key.y });
    if (shardDetour && i === 0 && maze.shards.length) {
      points.push({ x: maze.shards[0].x, y: maze.shards[0].y });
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
 * the run finishes. The bearer is shielded from catches while staging so a
 * patrol cannot throw the frame back to a checkpoint.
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
 * cover and deep are mid-run frames, title is the menu over a charted maze,
 * finish is the through-the-gate card with a real run's numbers.
 */
export function stageShot(name, seed) {
  if (name === 'title') {
    const run = createRun(0, seed);
    playRoute(run, (r) => exploredShare(r) > 0.4, 90);
    run.explored.fill(1);
    run.exploredCount = run.maze.cols * run.maze.rows;
    run.message = '';
    run.messageUntil = 0;
    return { run, screen: 'title' };
  }
  if (name === 'deep') {
    const run = createRun(4, seed);
    playRoute(run, (r) => exploredShare(r) > 0.46 && r.keysUsed >= 1, 240);
    run.oil = Math.min(run.oil, 17);
    run.message = 'The flame gutters. Find oil, or finish in the dark.';
    run.messageUntil = run.time + 60;
    return { run, screen: 'play' };
  }
  if (name === 'finish') {
    const run = createRun(0, seed);
    playRoute(run, () => false, 300);
    return { run, screen: 'finish' };
  }
  // cover: the Sunken Library mid-run — chart half lit, a door opened,
  // shards in hand, the gate still ahead.
  const run = createRun(2, seed);
  playRoute(run, (r) => exploredShare(r) > 0.52 && r.keysUsed >= 1, 240);
  run.message = 'Two portcullises, two keys. The gate burns green beyond.';
  run.messageUntil = run.time + 60;
  return { run, screen: 'play' };
}
