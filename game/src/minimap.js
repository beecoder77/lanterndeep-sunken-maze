// The garden map: a map that fills as you go. Explored corridors are
// inked in hedge green on cream, the EXIT gate blazes coral once seen,
// vine gates and sun keys appear when mapped, and the gardener is a
// coral dot with a sun halo. Unexplored ground stays blank paper.

import { EXIT_GLOW, KEY_COLOUR, SENTINEL_COLOUR } from './config.js';
import { MINIMAP_BOX } from './geometry.js';
import { cellIndex, WALL_N, WALL_E, WALL_S, WALL_W } from './maze-gen.js';

export function drawMinimap(ctx, run, now) {
  const { maze } = run;
  const box = MINIMAP_BOX;
  const cell = Math.min(box.width / maze.cols, box.height / maze.rows);
  const width = cell * maze.cols;
  const height = cell * maze.rows;
  const x0 = box.x + (box.width - width) / 2;
  const y0 = box.y + (box.height - height) / 2;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 252, 240, 0.95)';
  ctx.strokeStyle = 'rgba(30, 107, 58, 0.5)';
  ctx.lineWidth = 1;
  roundRect(ctx, box.x - 6, box.y - 6, box.width + 12, box.height + 12, 10);
  ctx.fill();
  ctx.stroke();

  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      if (!run.explored[cellIndex(maze, x, y)]) continue;
      ctx.fillStyle = 'rgba(46, 158, 87, 0.22)';
      ctx.fillRect(x0 + x * cell, y0 + y * cell, cell, cell);
    }
  }

  ctx.strokeStyle = 'rgba(20, 83, 45, 0.92)';
  ctx.lineWidth = Math.max(1.4, cell * 0.2);
  ctx.beginPath();
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      if (!run.explored[cellIndex(maze, x, y)]) continue;
      const walls = maze.walls[cellIndex(maze, x, y)];
      const px = x0 + x * cell;
      const py = y0 + y * cell;
      if (walls & WALL_N) { ctx.moveTo(px, py); ctx.lineTo(px + cell, py); }
      if (walls & WALL_W) { ctx.moveTo(px, py); ctx.lineTo(px, py + cell); }
      if (walls & WALL_E) { ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); }
      if (walls & WALL_S) { ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); }
    }
  }
  ctx.stroke();

  for (const door of maze.doors) {
    if (run.openedDoors.has(door.id)) continue;
    const seen = run.explored[cellIndex(maze, door.ax, door.ay)] || run.explored[cellIndex(maze, door.bx, door.by)];
    if (!seen) continue;
    ctx.fillStyle = '#ff9f43';
    const mx = x0 + ((door.ax + door.bx) / 2 + 0.5) * cell;
    const my = y0 + ((door.ay + door.by) / 2 + 0.5) * cell;
    ctx.fillRect(mx - cell * 0.32, my - cell * 0.32, cell * 0.64, cell * 0.64);
  }
  maze.keys.forEach((key, i) => {
    if (run.takenKeys.has(i) || !run.explored[cellIndex(maze, key.x, key.y)]) return;
    ctx.fillStyle = KEY_COLOUR;
    ctx.beginPath();
    ctx.arc(x0 + (key.x + 0.5) * cell, y0 + (key.y + 0.5) * cell, cell * 0.3, 0, Math.PI * 2);
    ctx.fill();
  });

  if (run.explored[cellIndex(maze, maze.exit.x, maze.exit.y)]) {
    const pulse = 0.65 + 0.35 * Math.sin(now * 4);
    ctx.fillStyle = EXIT_GLOW;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(x0 + (maze.exit.x + 0.5) * cell, y0 + (maze.exit.y + 0.5) * cell, cell * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  for (const sentinel of run.sentinels) {
    const sx = Math.floor(sentinel.x);
    const sy = Math.floor(sentinel.y);
    if (!run.explored[cellIndex(maze, sx, sy)]) continue;
    ctx.fillStyle = SENTINEL_COLOUR;
    ctx.beginPath();
    ctx.arc(x0 + sentinel.x * cell, y0 + sentinel.y * cell, cell * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  const px = x0 + run.player.x * cell;
  const py = y0 + run.player.y * cell;
  const halo = ctx.createRadialGradient(px, py, 0, px, py, cell * 1.6);
  halo.addColorStop(0, 'rgba(255, 140, 66, 0.85)');
  halo.addColorStop(1, 'rgba(255, 140, 66, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(px, py, cell * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff5a3c';
  ctx.beginPath();
  ctx.arc(px, py, Math.max(2.6, cell * 0.42), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}
