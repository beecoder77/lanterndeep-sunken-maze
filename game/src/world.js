// The run itself: one coral gardener, smooth movement against hedge
// walls, daylight that burns down, sun keys and vine gates, sun-seeds,
// sun-jars, topiary beasts on patrol, and a garden map that fills in as
// the gardener reaches new paths.

import { LEVELS, PLAYER, OIL, SCORE } from './config.js';
import { generateLevel, bfsPath, cellIndex, doorBetween, WALL_N, WALL_E, WALL_S, WALL_W } from './maze-gen.js';

export const EVENT_SHARD = 'shard';
export const EVENT_KEY = 'key';
export const EVENT_DOOR = 'door';
export const EVENT_FLASK = 'flask';
export const EVENT_CAUGHT = 'caught';
export const EVENT_EXIT = 'exit';
export const EVENT_STEP = 'step';
export const EVENT_LOW_OIL = 'low-oil';

export function createRun(levelIndex, seed) {
  const level = LEVELS[levelIndex];
  const maze = generateLevel(level, seed + levelIndex * 101);
  const run = {
    levelIndex,
    level,
    maze,
    seed,
    time: 0,
    steps: 0,
    shardsTaken: 0,
    keysHeld: new Set(), // door ids: each sun key fits one vine gate
    keysUsed: 0,
    caught: 0,
    oil: OIL.full,
    lowOilWarned: false,
    finished: false,
    finishTime: 0,
    player: {
      x: maze.start.x + 0.5,
      y: maze.start.y + 0.5,
      cellX: maze.start.x,
      cellY: maze.start.y,
      facing: 1,
      moving: 0,
      walkPhase: 0,
      invulnerable: 0,
    },
    checkpoint: { x: maze.start.x + 0.5, y: maze.start.y + 0.5 },
    openedDoors: new Set(),
    takenShards: new Set(),
    takenKeys: new Set(),
    takenFlasks: new Set(),
    explored: new Uint8Array(maze.cols * maze.rows),
    exploredCount: 0,
    sentinels: maze.sentinels.map((spec, i) => ({
      patrol: spec.patrol,
      speed: spec.speed,
      at: (i * 3) % spec.patrol.length,
      heading: 1,
      x: spec.patrol[(i * 3) % spec.patrol.length].x + 0.5,
      y: spec.patrol[(i * 3) % spec.patrol.length].y + 0.5,
    })),
    clickPath: null,
    message: level.lesson,
    messageUntil: 6,
    events: [],
  };
  revealAround(run);
  return run;
}

/** Sight radius right now: full daylight, or dusk when it runs out. */
export function lightRadius(run) {
  const share = Math.max(0, Math.min(1, run.oil / 35));
  return PLAYER.dimLightRadius + (PLAYER.lightRadius - PLAYER.dimLightRadius) * share;
}

function revealAround(run) {
  const { maze, player } = run;
  const radius = lightRadius(run) + 0.6;
  const x0 = Math.max(0, Math.floor(player.x - radius));
  const x1 = Math.min(maze.cols - 1, Math.ceil(player.x + radius));
  const y0 = Math.max(0, Math.floor(player.y - radius));
  const y1 = Math.min(maze.rows - 1, Math.ceil(player.y + radius));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x + 0.5 - player.x;
      const dy = y + 0.5 - player.y;
      if (dx * dx + dy * dy > radius * radius) continue;
      const at = cellIndex(maze, x, y);
      if (!run.explored[at]) {
        run.explored[at] = 1;
        run.exploredCount += 1;
      }
    }
  }
}

function wallSegmentsAround(maze, px, py, openedDoors) {
  // Every wall edge of the 3x3 cells around the player, as a thick segment
  // the player's circle must not cross. Closed doors block like walls.
  const segments = [];
  const cx = Math.floor(px);
  const cy = Math.floor(py);
  const half = 0.09;
  for (let y = cy - 1; y <= cy + 1; y += 1) {
    for (let x = cx - 1; x <= cx + 1; x += 1) {
      if (x < 0 || y < 0 || x >= maze.cols || y >= maze.rows) continue;
      const walls = maze.walls[cellIndex(maze, x, y)];
      if (walls & WALL_N) segments.push({ x0: x - half, y0: y - half, x1: x + 1 + half, y1: y + half });
      if (walls & WALL_S) segments.push({ x0: x - half, y0: y + 1 - half, x1: x + 1 + half, y1: y + 1 + half });
      if (walls & WALL_W) segments.push({ x0: x - half, y0: y - half, x1: x + half, y1: y + 1 + half });
      if (walls & WALL_E) segments.push({ x0: x + 1 - half, y0: y - half, x1: x + 1 + half, y1: y + 1 + half });
    }
  }
  for (const door of maze.doors) {
    if (openedDoors.has(door.id)) continue;
    if (door.ax === door.bx) {
      const y = Math.max(door.ay, door.by);
      segments.push({ x0: door.ax - half, y0: y - half, x1: door.ax + 1 + half, y1: y + half, door });
    } else {
      const x = Math.max(door.ax, door.bx);
      segments.push({ x0: x - half, y0: door.ay - half, x1: x + half, y1: door.ay + 1 + half, door });
    }
  }
  return segments;
}

function pushOutOfWalls(run) {
  const { maze, player } = run;
  for (const seg of wallSegmentsAround(maze, player.x, player.y, run.openedDoors)) {
    const nearestX = Math.max(seg.x0, Math.min(seg.x1, player.x));
    const nearestY = Math.max(seg.y0, Math.min(seg.y1, player.y));
    let dx = player.x - nearestX;
    let dy = player.y - nearestY;
    const distSq = dx * dx + dy * dy;
    if (distSq >= PLAYER.radius * PLAYER.radius) continue;
    if (distSq < 1e-9) {
      dx = 0;
      dy = -1;
    }
    const dist = Math.sqrt(Math.max(distSq, 1e-9));
    player.x = nearestX + (dx / dist) * PLAYER.radius;
    player.y = nearestY + (dy / dist) * PLAYER.radius;
  }
  player.x = Math.max(PLAYER.radius, Math.min(maze.cols - PLAYER.radius, player.x));
  player.y = Math.max(PLAYER.radius, Math.min(maze.rows - PLAYER.radius, player.y));
}

function tryOpenNearbyDoor(run) {
  const { maze, player } = run;
  for (const door of maze.doors) {
    if (run.openedDoors.has(door.id)) continue;
    // Standing in either cell the vine gate guards, carrying its sun key,
    // works the lock. Keys fit one door each, so this can never spend the
    // wrong key or seal the route shut.
    const atDoor = (player.cellX === door.ax && player.cellY === door.ay)
      || (player.cellX === door.bx && player.cellY === door.by);
    if (!atDoor) continue;
    if (run.keysHeld.has(door.id)) {
      run.keysHeld.delete(door.id);
      run.keysUsed += 1;
      run.openedDoors.add(door.id);
      run.checkpoint = { x: player.x, y: player.y };
      run.message = 'The vine gate swings open. Checkpoint set.';
      run.messageUntil = run.time + 3.5;
      run.events.push(EVENT_DOOR);
    } else if (run.time > run.messageUntil) {
      run.message = run.keysHeld.size
        ? 'Locked. Your sun key fits a different vine gate.'
        : 'Locked. A sun key somewhere behind you fits this vine gate.';
      run.messageUntil = run.time + 3;
    }
  }
}

function collectPickups(run) {
  const { maze, player } = run;
  const near = (cell) => Math.hypot(player.x - (cell.x + 0.5), player.y - (cell.y + 0.5)) < 0.55;
  maze.shards.forEach((shard, i) => {
    if (!run.takenShards.has(i) && near(shard)) {
      run.takenShards.add(i);
      run.shardsTaken += 1;
      run.events.push(EVENT_SHARD);
    }
  });
  maze.keys.forEach((key, i) => {
    if (!run.takenKeys.has(i) && near(key)) {
      run.takenKeys.add(i);
      run.keysHeld.add(key.doorId);
      run.message = 'Sun key taken. It fits one vine gate, marked in gold.';
      run.messageUntil = run.time + 3.5;
      run.events.push(EVENT_KEY);
    }
  });
  maze.flasks.forEach((flask, i) => {
    if (!run.takenFlasks.has(i) && near(flask)) {
      run.takenFlasks.add(i);
      run.oil = Math.min(OIL.full, run.oil + OIL.flask);
      run.lowOilWarned = false;
      run.message = 'Sun-jar opened. Daylight floods back.';
      run.messageUntil = run.time + 3;
      run.events.push(EVENT_FLASK);
    }
  });
}

function stepSentinels(run, dt) {
  for (const sentinel of run.sentinels) {
    let remaining = sentinel.speed * dt * (run.oil <= 0 ? 1.18 : 1);
    while (remaining > 0) {
      const target = sentinel.patrol[sentinel.at + sentinel.heading];
      if (!target) {
        sentinel.heading *= -1;
        continue;
      }
      const tx = target.x + 0.5;
      const ty = target.y + 0.5;
      const dx = tx - sentinel.x;
      const dy = ty - sentinel.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= remaining) {
        sentinel.x = tx;
        sentinel.y = ty;
        sentinel.at += sentinel.heading;
        remaining -= dist;
        if (sentinel.at <= 0 || sentinel.at >= sentinel.patrol.length - 1) sentinel.heading *= -1;
      } else {
        sentinel.x += (dx / dist) * remaining;
        sentinel.y += (dy / dist) * remaining;
        remaining = 0;
      }
    }
    const player = run.player;
    if (player.invulnerable <= 0 && Math.hypot(player.x - sentinel.x, player.y - sentinel.y) < 0.52) {
      run.caught += 1;
      run.time += SCORE.caughtPenalty;
      player.x = run.checkpoint.x;
      player.y = run.checkpoint.y;
      player.invulnerable = 2;
      run.clickPath = null;
      run.message = `Caught. The topiary beast drags you back — +${SCORE.caughtPenalty}s.`;
      run.messageUntil = run.time + 3.5;
      run.events.push(EVENT_CAUGHT);
    }
  }
}

/** Send the bearer walking to a clicked cell along charted corridors. */
export function walkToCell(run, gx, gy) {
  const path = bfsPath(run.maze, run.player.cellX, run.player.cellY, gx, gy, run.openedDoors);
  run.clickPath = path && path.length > 1 ? path.slice(1) : null;
  return Boolean(run.clickPath);
}

/**
 * Advance the run. `input` is { dx, dy, sprint } with dx/dy in -1..1; a
 * clicked route steers when no key is held. Events land in run.events.
 */
export function stepRun(run, dt, input) {
  run.events.length = 0;
  if (run.finished) return;
  run.time += dt;
  const player = run.player;
  player.invulnerable = Math.max(0, player.invulnerable - dt);

  let dx = input.dx;
  let dy = input.dy;
  if (dx !== 0 || dy !== 0) run.clickPath = null;
  if ((dx === 0 && dy === 0) && run.clickPath && run.clickPath.length) {
    const target = run.clickPath[0];
    const tx = target.x + 0.5 - player.x;
    const ty = target.y + 0.5 - player.y;
    if (Math.hypot(tx, ty) < 0.12) {
      run.clickPath.shift();
    } else if (Math.abs(tx) > Math.abs(ty)) {
      dx = Math.sign(tx);
    } else {
      dy = Math.sign(ty);
    }
  }

  const sprinting = input.sprint && (dx !== 0 || dy !== 0);
  const speed = (sprinting ? PLAYER.sprintSpeed : PLAYER.speed) * (run.oil <= 0 ? 0.78 : 1);
  const length = Math.hypot(dx, dy) || 1;
  player.moving = dx !== 0 || dy !== 0 ? 1 : Math.max(0, player.moving - dt * 6);
  if (dx !== 0) player.facing = Math.sign(dx);
  if (dx !== 0 || dy !== 0) {
    player.x += (dx / length) * speed * dt;
    player.y += (dy / length) * speed * dt;
    // Corridor centring: walking one axis eases you toward the middle of
    // the passage, so corners never snag on a wall end. It is the difference
    // between a maze that flows and one that fights back.
    if (dx === 0) player.x += (Math.floor(player.x) + 0.5 - player.x) * Math.min(1, dt * 7);
    if (dy === 0) player.y += (Math.floor(player.y) + 0.5 - player.y) * Math.min(1, dt * 7);
    player.walkPhase += dt * (sprinting ? 13 : 10);
    pushOutOfWalls(run);
  }

  const cellX = Math.floor(player.x);
  const cellY = Math.floor(player.y);
  if (cellX !== player.cellX || cellY !== player.cellY) {
    player.cellX = cellX;
    player.cellY = cellY;
    run.steps += 1;
    run.events.push(EVENT_STEP);
  }

  const drain = (OIL.full / run.level.oilSeconds) * dt * (sprinting ? OIL.sprintDrain : 1);
  run.oil = Math.max(0, run.oil - drain);
  if (run.oil < 22 && !run.lowOilWarned) {
    run.lowOilWarned = true;
    run.message = 'Daylight is fading. Find a sun-jar, or hurry.';
    run.messageUntil = run.time + 4;
    run.events.push(EVENT_LOW_OIL);
  }

  tryOpenNearbyDoor(run);
  collectPickups(run);
  stepSentinels(run, dt);
  revealAround(run);

  if (cellX === run.maze.exit.x && cellY === run.maze.exit.y) {
    run.finished = true;
    run.finishTime = run.time;
    run.events.push(EVENT_EXIT);
  }
}

/** Score and rank for a finished (or in-progress) run. */
export function scoreRun(run) {
  const timeBonus = Math.max(0, Math.round((run.level.parSeconds * 1.6 - run.time) * 6));
  const oilBonus = Math.round(run.oil * 3);
  const score = run.shardsTaken * SCORE.shard
    + run.keysUsed * SCORE.keyUsed
    + run.exploredCount * SCORE.exploredPerCell
    + (run.finished ? 500 + timeBonus + oilBonus : 0)
    - run.caught * 120;
  const par = 500 + run.maze.shards.length * SCORE.shard + run.level.parSeconds * 4;
  const share = score / par;
  const rank = share >= 1.05 ? 'S' : share >= 0.88 ? 'A' : share >= 0.7 ? 'B' : 'C';
  return { score: Math.max(0, score), rank, timeBonus, oilBonus };
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  const tenths = Math.floor((seconds - whole) * 10);
  return `${minutes}:${String(rest).padStart(2, '0')}.${tenths}`;
}

export { doorBetween };
