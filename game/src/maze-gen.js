// Maze generation: a recursive-backtracker labyrinth, braided with a few
// loops so a wrong turn can be recovered from, then dressed with the run's
// furniture — vine gates on the true route, their sun keys hidden in the
// region before them, sun-seeds in the dead ends, sun-jars, topiary beasts.

import { makeRng, rngInt, shuffled, pick } from './random.js';

export const WALL_N = 1;
export const WALL_E = 2;
export const WALL_S = 4;
export const WALL_W = 8;

export const DIRS = [
  { dx: 0, dy: -1, wall: WALL_N, opposite: WALL_S, name: 'north' },
  { dx: 1, dy: 0, wall: WALL_E, opposite: WALL_W, name: 'east' },
  { dx: 0, dy: 1, wall: WALL_S, opposite: WALL_N, name: 'south' },
  { dx: -1, dy: 0, wall: WALL_W, opposite: WALL_E, name: 'west' },
];

export function cellIndex(maze, x, y) {
  return y * maze.cols + x;
}

export function inBounds(maze, x, y) {
  return x >= 0 && y >= 0 && x < maze.cols && y < maze.rows;
}

/** Can you walk from (x, y) one step in `dir`? Doors block unless opened. */
export function canWalk(maze, x, y, dir, openedDoors) {
  const nx = x + dir.dx;
  const ny = y + dir.dy;
  if (!inBounds(maze, nx, ny)) return false;
  if (maze.walls[cellIndex(maze, x, y)] & dir.wall) return false;
  const door = doorBetween(maze, x, y, nx, ny);
  if (door && !(openedDoors && openedDoors.has(door.id))) return false;
  return true;
}

/** The door on the edge between two neighbouring cells, or null. */
export function doorBetween(maze, x, y, nx, ny) {
  for (const door of maze.doors) {
    if ((door.ax === x && door.ay === y && door.bx === nx && door.by === ny)
      || (door.ax === nx && door.ay === ny && door.bx === x && door.by === y)) return door;
  }
  return null;
}

/** Breadth-first distances from a cell; -1 where unreachable. */
export function bfsDistances(maze, sx, sy, openedDoors) {
  const dist = new Int32Array(maze.cols * maze.rows).fill(-1);
  const queue = [cellIndex(maze, sx, sy)];
  dist[queue[0]] = 0;
  for (let head = 0; head < queue.length; head += 1) {
    const at = queue[head];
    const x = at % maze.cols;
    const y = Math.floor(at / maze.cols);
    for (const dir of DIRS) {
      if (!canWalk(maze, x, y, dir, openedDoors)) continue;
      const next = cellIndex(maze, x + dir.dx, y + dir.dy);
      if (dist[next] === -1) {
        dist[next] = dist[at] + 1;
        queue.push(next);
      }
    }
  }
  return dist;
}

/** The shortest cell path from start to goal, both ends included. */
export function bfsPath(maze, sx, sy, gx, gy, openedDoors) {
  const prev = new Int32Array(maze.cols * maze.rows).fill(-2);
  const start = cellIndex(maze, sx, sy);
  const goal = cellIndex(maze, gx, gy);
  prev[start] = -1;
  const queue = [start];
  for (let head = 0; head < queue.length; head += 1) {
    const at = queue[head];
    if (at === goal) break;
    const x = at % maze.cols;
    const y = Math.floor(at / maze.cols);
    for (const dir of DIRS) {
      if (!canWalk(maze, x, y, dir, openedDoors)) continue;
      const next = cellIndex(maze, x + dir.dx, y + dir.dy);
      if (prev[next] === -2) {
        prev[next] = at;
        queue.push(next);
      }
    }
  }
  if (prev[goal] === -2) return null;
  const path = [];
  for (let at = goal; at !== -1; at = prev[at]) {
    path.push({ x: at % maze.cols, y: Math.floor(at / maze.cols) });
  }
  return path.reverse();
}

function carvePerfectMaze(rng, cols, rows) {
  const walls = new Uint8Array(cols * rows).fill(15);
  const seen = new Uint8Array(cols * rows);
  const stack = [{ x: 0, y: rows - 1 }];
  seen[cellIndex({ cols }, 0, rows - 1)] = 1;
  while (stack.length) {
    const here = stack[stack.length - 1];
    const options = DIRS.filter((dir) => {
      const nx = here.x + dir.dx;
      const ny = here.y + dir.dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !seen[ny * cols + nx];
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const dir = pick(rng, options);
    const nx = here.x + dir.dx;
    const ny = here.y + dir.dy;
    walls[here.y * cols + here.x] &= ~dir.wall;
    walls[ny * cols + nx] &= ~dir.opposite;
    seen[ny * cols + nx] = 1;
    stack.push({ x: nx, y: ny });
  }
  return walls;
}

function braidLoops(rng, maze, count) {
  // Knock through a few interior walls: loops mean a sentinel can be dodged
  // and a wrong turn is a detour, not a dead sentence.
  let knocked = 0;
  for (let tries = 0; tries < count * 30 && knocked < count; tries += 1) {
    const x = rngInt(rng, maze.cols);
    const y = rngInt(rng, maze.rows);
    const dir = pick(rng, DIRS);
    const nx = x + dir.dx;
    const ny = y + dir.dy;
    if (!inBounds(maze, nx, ny)) continue;
    if (!(maze.walls[cellIndex(maze, x, y)] & dir.wall)) continue;
    maze.walls[cellIndex(maze, x, y)] &= ~dir.wall;
    maze.walls[cellIndex(maze, nx, ny)] &= ~dir.opposite;
    knocked += 1;
  }
}

function deadEnds(maze) {
  const out = [];
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      const open = DIRS.filter((dir) => canWalk(maze, x, y, dir, null)).length;
      if (open === 1) out.push({ x, y });
    }
  }
  return out;
}

/**
 * Build one garden: maze, start, EXIT sun gate, vine gates with sun keys,
 * sun-seeds, sun-jars and topiary patrols. Deterministic in (level, seed).
 */
export function generateLevel(level, seed) {
  const rng = makeRng(seed * 7919 + level.cols * 131 + level.rows);
  const maze = {
    cols: level.cols,
    rows: level.rows,
    walls: carvePerfectMaze(rng, level.cols, level.rows),
    doors: [],
    start: { x: 0, y: level.rows - 1 },
    exit: { x: level.cols - 1, y: 0 },
    keys: [],
    shards: [],
    flasks: [],
    sentinels: [],
    seed,
  };
  braidLoops(rng, maze, level.loops);

  // The gate stands in the cell the maze makes hardest to reach.
  const fromStart = bfsDistances(maze, maze.start.x, maze.start.y, null);
  let farthest = 0;
  for (let i = 0; i < fromStart.length; i += 1) {
    if (fromStart[i] > fromStart[farthest]) farthest = i;
  }
  maze.exit = { x: farthest % maze.cols, y: Math.floor(farthest / maze.cols) };
  const solution = bfsPath(maze, maze.start.x, maze.start.y, maze.exit.x, maze.exit.y, null);
  maze.solutionLength = solution.length - 1;

  // Doors sit on the true route, spread along it. Each key waits in the
  // region reachable before its door, preferably down a dead end.
  const taken = new Set([cellIndex(maze, maze.start.x, maze.start.y), cellIndex(maze, maze.exit.x, maze.exit.y)]);
  for (let d = 0; d < level.doors; d += 1) {
    const at = Math.floor(((d + 1) / (level.doors + 1)) * (solution.length - 2)) + 1;
    const a = solution[at];
    const b = solution[at + 1];
    if (!a || !b || doorBetween(maze, a.x, a.y, b.x, b.y)) continue;
    const door = { id: maze.doors.length, ax: a.x, ay: a.y, bx: b.x, by: b.y };
    maze.doors.push(door);
    // The key waits beyond the doors already passed but before this one,
    // down a dead end whose detour is a choice, not a second maze.
    const earlierDoors = new Set(maze.doors.slice(0, -1).map((d) => d.id));
    const reachable = bfsDistances(maze, maze.start.x, maze.start.y, earlierDoors);
    const toDoor = bfsDistances(maze, a.x, a.y, earlierDoors);
    const onRoute = new Set(solution.map((c) => cellIndex(maze, c.x, c.y)));
    const detour = (c) => reachable[cellIndex(maze, c.x, c.y)] + toDoor[cellIndex(maze, c.x, c.y)];
    const candidates = deadEnds(maze)
      .filter((c) => reachable[cellIndex(maze, c.x, c.y)] > 4
        && toDoor[cellIndex(maze, c.x, c.y)] > 2
        && !taken.has(cellIndex(maze, c.x, c.y)))
      .sort((p, q) => (onRoute.has(cellIndex(maze, p.x, p.y)) ? 26 : 0) + detour(p)
        - ((onRoute.has(cellIndex(maze, q.x, q.y)) ? 26 : 0) + detour(q)));
    const keyCell = candidates.length ? candidates[rngInt(rng, Math.min(3, candidates.length))] : null;
    if (keyCell) {
      maze.keys.push({ x: keyCell.x, y: keyCell.y, doorId: door.id });
      taken.add(cellIndex(maze, keyCell.x, keyCell.y));
    }
  }

  // Shards reward the dead ends; flasks sit where a careful runner needs them.
  const ends = shuffled(rng, deadEnds(maze).filter((c) => !taken.has(cellIndex(maze, c.x, c.y))));
  for (const cell of ends.slice(0, level.shards)) {
    maze.shards.push({ x: cell.x, y: cell.y });
    taken.add(cellIndex(maze, cell.x, cell.y));
  }
  const openCells = [];
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      if (!taken.has(cellIndex(maze, x, y)) && fromStart[cellIndex(maze, x, y)] > 6) openCells.push({ x, y });
    }
  }
  for (const cell of shuffled(rng, openCells).slice(0, level.flasks)) {
    maze.flasks.push({ x: cell.x, y: cell.y });
    taken.add(cellIndex(maze, cell.x, cell.y));
  }

  // Sentinels patrol a long corridor route and turn at its ends.
  const allDoorsOpen = new Set(maze.doors.map((door) => door.id));
  for (let s = 0; s < level.sentinels; s += 1) {
    const anchor = solution[Math.floor(((s + 1) / (level.sentinels + 1)) * (solution.length - 1))];
    const dist = bfsDistances(maze, anchor.x, anchor.y, allDoorsOpen);
    let far = cellIndex(maze, anchor.x, anchor.y);
    for (let i = 0; i < dist.length; i += 1) {
      if (dist[i] > 10 && dist[i] < 22 && rng() < 0.3) far = i;
    }
    const patrol = bfsPath(maze, anchor.x, anchor.y, far % maze.cols, Math.floor(far / maze.cols), allDoorsOpen);
    if (patrol && patrol.length > 5) {
      maze.sentinels.push({ patrol, speed: 1.55 + s * 0.22 });
    }
  }
  return maze;
}
