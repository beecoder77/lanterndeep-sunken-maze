// Drawing the flooded temple: wet stone walls with lit top edges, puddled
// floors, a lantern that pushes the dark back, the green gate burning at the
// far end, and fog over every corridor your light has not reached yet.

import { VIEW, EXIT_GLOW, SHARD_COLOUR, KEY_COLOUR, SENTINEL_COLOUR, LEVELS } from './config.js';
import { mazeGeometry } from './geometry.js';
import { cellIndex, WALL_N, WALL_E, WALL_S, WALL_W } from './maze-gen.js';
import { cellHash } from './random.js';
import { lightRadius, formatTime, scoreRun } from './world.js';
import { drawSidePanel, drawMessage } from './hud.js';
import { roundRect } from './minimap.js';

const bursts = [];

/** A small fountain of sparks at a cell position, for pickups and gates. */
export function burstAt(cellX, cellY, colour, count) {
  for (let i = 0; i < (count || 14); i += 1) {
    const angle = (i / (count || 14)) * Math.PI * 2 + Math.random() * 0.4;
    bursts.push({
      x: cellX, y: cellY,
      vx: Math.cos(angle) * (0.8 + Math.random() * 1.6),
      vy: Math.sin(angle) * (0.8 + Math.random() * 1.6) - 0.7,
      life: 0.65 + Math.random() * 0.4,
      age: 0,
      colour,
    });
  }
}

function drawBursts(ctx, geo, dt) {
  for (let i = bursts.length - 1; i >= 0; i -= 1) {
    const p = bursts[i];
    p.age += dt;
    if (p.age >= p.life) {
      bursts.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 2.4 * dt;
    ctx.globalAlpha = 1 - p.age / p.life;
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(geo.x + p.x * geo.cell, geo.y + p.y * geo.cell, Math.max(1.6, geo.cell * 0.07), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloor(ctx, run, geo) {
  const { maze, level } = run;
  const theme = level.theme;
  ctx.fillStyle = theme.water;
  ctx.fillRect(geo.x - 10, geo.y - 10, geo.width + 20, geo.height + 20);
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      const px = geo.x + x * geo.cell;
      const py = geo.y + y * geo.cell;
      ctx.fillStyle = (x + y) % 2 ? theme.floor : theme.floorAlt;
      ctx.fillRect(px, py, geo.cell, geo.cell);
      const wear = cellHash(x, y, maze.seed);
      if (wear > 0.72) {
        // A puddle catching the light that is not there yet.
        ctx.fillStyle = 'rgba(190, 235, 255, 0.10)';
        ctx.beginPath();
        ctx.ellipse(px + geo.cell * (0.3 + wear * 0.4), py + geo.cell * 0.62, geo.cell * 0.3, geo.cell * 0.13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (wear < 0.16) {
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + geo.cell * 0.2, py + geo.cell * 0.8);
        ctx.lineTo(px + geo.cell * 0.45, py + geo.cell * 0.5);
        ctx.lineTo(px + geo.cell * 0.7, py + geo.cell * 0.62);
        ctx.stroke();
      }
    }
  }
}

function wallSegment(ctx, x0, y0, x1, y1, thickness, theme) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.lineWidth = thickness;
  ctx.beginPath();
  ctx.moveTo(x0, y0 + thickness * 0.32);
  ctx.lineTo(x1, y1 + thickness * 0.32);
  ctx.stroke();
  ctx.strokeStyle = theme.wall;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = theme.wallTop;
  ctx.lineWidth = thickness * 0.52;
  ctx.beginPath();
  ctx.moveTo(x0, y0 - thickness * 0.14);
  ctx.lineTo(x1, y1 - thickness * 0.14);
  ctx.stroke();
  ctx.strokeStyle = theme.wallEdge;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = Math.max(1, thickness * 0.12);
  ctx.beginPath();
  ctx.moveTo(x0, y0 - thickness * 0.36);
  ctx.lineTo(x1, y1 - thickness * 0.36);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawWalls(ctx, run, geo) {
  const { maze, level } = run;
  const thickness = Math.max(5, geo.cell * 0.3);
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      const walls = maze.walls[cellIndex(maze, x, y)];
      const px = geo.x + x * geo.cell;
      const py = geo.y + y * geo.cell;
      const c = geo.cell;
      if (walls & WALL_N) wallSegment(ctx, px, py, px + c, py, thickness, level.theme);
      if (walls & WALL_W) wallSegment(ctx, px, py, px, py + c, thickness, level.theme);
      if (x === maze.cols - 1 && (walls & WALL_E)) wallSegment(ctx, px + c, py, px + c, py + c, thickness, level.theme);
      if (y === maze.rows - 1 && (walls & WALL_S)) wallSegment(ctx, px, py + c, px + c, py + c, thickness, level.theme);
    }
  }
}

function drawExitGate(ctx, run, geo, now) {
  const { maze } = run;
  const cx = geo.x + (maze.exit.x + 0.5) * geo.cell;
  const cy = geo.y + (maze.exit.y + 0.5) * geo.cell;
  const r = geo.cell * 0.46;
  const pulse = 0.75 + 0.25 * Math.sin(now * 3.2);
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3.1);
  glow.addColorStop(0, `rgba(168, 255, 122, ${0.5 * pulse})`);
  glow.addColorStop(1, 'rgba(168, 255, 122, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 3.1, 0, Math.PI * 2);
  ctx.fill();
  // The arch: two pillars, a lintel, and light pouring through.
  ctx.fillStyle = '#12351f';
  ctx.strokeStyle = EXIT_GLOW;
  ctx.lineWidth = Math.max(2, geo.cell * 0.07);
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  ctx.lineTo(cx - r, cy - r * 0.25);
  ctx.quadraticCurveTo(cx, cy - r * 1.35, cx + r, cy - r * 0.25);
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const inner = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  inner.addColorStop(0, '#eaffd8');
  inner.addColorStop(1, EXIT_GLOW);
  ctx.fillStyle = inner;
  ctx.globalAlpha = 0.85 * pulse;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.62, cy + r);
  ctx.lineTo(cx - r * 0.62, cy - r * 0.2);
  ctx.quadraticCurveTo(cx, cy - r * 0.95, cx + r * 0.62, cy - r * 0.2);
  ctx.lineTo(cx + r * 0.62, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#eaffd8';
  ctx.font = `700 ${Math.max(11, geo.cell * 0.34)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('EXIT', cx, maze.exit.y === 0 ? cy + r * 1.85 : cy - r * 1.5);
}

function drawDoors(ctx, run, geo) {
  const { maze } = run;
  for (const door of maze.doors) {
    const opened = run.openedDoors.has(door.id);
    const vertical = door.ax !== door.bx; // door plane runs north-south
    const mx = geo.x + ((door.ax + door.bx) / 2 + 0.5) * geo.cell;
    const my = geo.y + ((door.ay + door.by) / 2 + 0.5) * geo.cell;
    const half = geo.cell * 0.5;
    ctx.save();
    ctx.translate(mx, my);
    if (vertical) ctx.rotate(Math.PI / 2);
    if (opened) {
      ctx.fillStyle = 'rgba(255, 159, 67, 0.25)';
      ctx.fillRect(-half, -geo.cell * 0.08, geo.cell, geo.cell * 0.16);
    } else {
      ctx.fillStyle = '#2a1c10';
      ctx.fillRect(-half, -geo.cell * 0.17, geo.cell, geo.cell * 0.34);
      ctx.fillStyle = '#8a5a2b';
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(-half + (i * geo.cell) / 5 + 2, -geo.cell * 0.17, geo.cell * 0.09, geo.cell * 0.34);
      }
      ctx.fillStyle = '#c98a3d';
      ctx.fillRect(-half, -geo.cell * 0.05, geo.cell, geo.cell * 0.1);
      ctx.fillStyle = KEY_COLOUR;
      ctx.beginPath();
      ctx.arc(0, 0, geo.cell * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2a1c10';
      ctx.beginPath();
      ctx.arc(0, -geo.cell * 0.02, geo.cell * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-geo.cell * 0.025, 0, geo.cell * 0.05, geo.cell * 0.08);
    }
    ctx.restore();
  }
}

function drawPickups(ctx, run, geo, now) {
  const { maze } = run;
  maze.shards.forEach((shard, i) => {
    if (run.takenShards.has(i)) return;
    const cx = geo.x + (shard.x + 0.5) * geo.cell;
    const cy = geo.y + (shard.y + 0.5) * geo.cell + Math.sin(now * 2.6 + i) * geo.cell * 0.05;
    const r = geo.cell * 0.24;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.6);
    glow.addColorStop(0, 'rgba(126, 231, 255, 0.55)');
    glow.addColorStop(1, 'rgba(126, 231, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SHARD_COLOUR;
    ctx.strokeStyle = '#e6fbff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx + r * 0.62, cy);
    ctx.lineTo(cx, cy + r);
    ctx.lineTo(cx - r * 0.62, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
  maze.keys.forEach((key, i) => {
    if (run.takenKeys.has(i)) return;
    const cx = geo.x + (key.x + 0.5) * geo.cell;
    const cy = geo.y + (key.y + 0.5) * geo.cell + Math.sin(now * 3 + i * 2) * geo.cell * 0.04;
    const r = geo.cell * 0.2;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 3);
    glow.addColorStop(0, 'rgba(255, 209, 102, 0.6)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = KEY_COLOUR;
    ctx.lineWidth = Math.max(2.4, geo.cell * 0.09);
    ctx.beginPath();
    ctx.arc(cx - r * 0.7, cy, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.1, cy);
    ctx.lineTo(cx + r * 1.5, cy);
    ctx.moveTo(cx + r * 1.05, cy);
    ctx.lineTo(cx + r * 1.05, cy + r * 0.62);
    ctx.moveTo(cx + r * 1.5, cy);
    ctx.lineTo(cx + r * 1.5, cy + r * 0.8);
    ctx.stroke();
  });
  maze.flasks.forEach((flask, i) => {
    if (run.takenFlasks.has(i)) return;
    const cx = geo.x + (flask.x + 0.5) * geo.cell;
    const cy = geo.y + (flask.y + 0.5) * geo.cell;
    const w = geo.cell * 0.3;
    const h = geo.cell * 0.42;
    ctx.fillStyle = '#7a3b12';
    roundRect(ctx, cx - w / 2, cy - h / 2, w, h, w * 0.35);
    ctx.fill();
    ctx.fillStyle = '#ff9f43';
    roundRect(ctx, cx - w / 2 + 2, cy - h * 0.08, w - 4, h * 0.52, w * 0.3);
    ctx.fill();
    ctx.fillStyle = '#e8c39a';
    ctx.fillRect(cx - w * 0.18, cy - h / 2 - geo.cell * 0.09, w * 0.36, geo.cell * 0.1);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(cx, cy + h * 0.16, geo.cell * 0.07, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawSentinels(ctx, run, geo, now) {
  for (const sentinel of run.sentinels) {
    const cx = geo.x + sentinel.x * geo.cell;
    const cy = geo.y + sentinel.y * geo.cell + Math.sin(now * 3.4 + sentinel.x) * geo.cell * 0.05;
    const r = geo.cell * 0.34;
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2.7);
    glow.addColorStop(0, 'rgba(255, 93, 115, 0.5)');
    glow.addColorStop(1, 'rgba(255, 93, 115, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c0f16';
    ctx.strokeStyle = SENTINEL_COLOUR;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 0.82, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 93, 115, 0.65)';
    ctx.beginPath();
    for (let i = -1; i <= 1; i += 1) {
      ctx.moveTo(cx + i * r * 0.45, cy + r * 0.85);
      ctx.quadraticCurveTo(cx + i * r * 0.7, cy + r * 1.3, cx + i * r * 0.35, cy + r * 1.55);
    }
    ctx.stroke();
    ctx.fillStyle = '#ffd7dd';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * r * 0.34, cy - r * 0.18, r * 0.17, r * 0.26, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = SENTINEL_COLOUR;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(cx + side * r * 0.34, cy - r * 0.14, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLanternBearer(ctx, run, geo, now) {
  const player = run.player;
  const cx = geo.x + player.x * geo.cell;
  const cy = geo.y + player.y * geo.cell;
  const r = geo.cell * 0.42;
  const bob = Math.sin(player.walkPhase) * geo.cell * 0.045 * player.moving;
  const flicker = 0.92 + 0.08 * Math.sin(now * 11) * Math.sin(now * 5.3);
  const light = lightRadius(run) * geo.cell * flicker;
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, light);
  glow.addColorStop(0, 'rgba(255, 224, 150, 0.34)');
  glow.addColorStop(0.55, 'rgba(255, 190, 90, 0.13)');
  glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, light, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  if (player.invulnerable > 0 && Math.floor(now * 9) % 2 === 0) ctx.globalAlpha = 0.45;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + r * 0.95, r * 0.85, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak
  const cloak = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
  cloak.addColorStop(0, '#2e6f8e');
  cloak.addColorStop(1, '#173d52');
  ctx.fillStyle = cloak;
  ctx.strokeStyle = '#9fd8e8';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 1.05 + bob);
  ctx.quadraticCurveTo(cx + r * 0.95, cy - r * 0.2 + bob, cx + r * 0.78, cy + r * 0.92);
  ctx.quadraticCurveTo(cx, cy + r * 0.68, cx - r * 0.78, cy + r * 0.92);
  ctx.quadraticCurveTo(cx - r * 0.95, cy - r * 0.2 + bob, cx, cy - r * 1.05 + bob);
  ctx.fill();
  ctx.stroke();
  // Hood and face in shadow, eyes catching the flame.
  ctx.fillStyle = '#0d2433';
  ctx.beginPath();
  ctx.ellipse(cx, cy - r * 0.52 + bob, r * 0.46, r * 0.52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(cx + side * r * 0.18 + player.facing * r * 0.08, cy - r * 0.52 + bob, Math.max(1.4, r * 0.07), 0, Math.PI * 2);
    ctx.fill();
  }
  // The lantern, swinging from one hand.
  const swing = Math.sin(player.walkPhase * 0.9) * 0.22 * player.moving + Math.sin(now * 1.7) * 0.05;
  const handX = cx + player.facing * r * 0.85;
  const handY = cy + r * 0.05 + bob;
  const lampX = handX + Math.sin(swing) * r * 0.5;
  const lampY = handY + r * 0.62;
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.lineTo(lampX, lampY - r * 0.3);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, r * 1.5);
  lampGlow.addColorStop(0, 'rgba(255, 236, 180, 0.95)');
  lampGlow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = lampGlow;
  ctx.beginPath();
  ctx.arc(lampX, lampY, r * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a12';
  roundRect(ctx, lampX - r * 0.24, lampY - r * 0.3, r * 0.48, r * 0.62, r * 0.12);
  ctx.fill();
  ctx.fillStyle = '#ffdf8a';
  roundRect(ctx, lampX - r * 0.15, lampY - r * 0.18, r * 0.3, r * 0.4, r * 0.08);
  ctx.fill();
  ctx.restore();
}

function drawFog(ctx, run, geo) {
  const { maze, player } = run;
  const radius = lightRadius(run);
  for (let y = 0; y < maze.rows; y += 1) {
    for (let x = 0; x < maze.cols; x += 1) {
      const dist = Math.hypot(x + 0.5 - player.x, y + 0.5 - player.y);
      const explored = run.explored[cellIndex(maze, x, y)];
      let alpha;
      if (dist <= radius) alpha = Math.max(0, (dist / radius - 0.55)) * 0.55;
      else alpha = explored ? 0.30 : 0.60;
      if (alpha <= 0.01) continue;
      ctx.fillStyle = `rgba(3, 8, 14, ${alpha})`;
      ctx.fillRect(geo.x + x * geo.cell - 0.5, geo.y + y * geo.cell - 0.5, geo.cell + 1, geo.cell + 1);
    }
  }
}

function drawDustMotes(ctx, run, geo, now) {
  ctx.fillStyle = 'rgba(255, 236, 190, 0.5)';
  for (let i = 0; i < 46; i += 1) {
    const seedA = cellHash(i, 7, run.maze.seed);
    const seedB = cellHash(i, 13, run.maze.seed);
    const mx = geo.x + ((seedA + now * 0.006 * (0.4 + seedB)) % 1) * geo.width;
    const my = geo.y + ((seedB + Math.sin(now * 0.35 + i) * 0.008 + 1) % 1) * geo.height;
    ctx.globalAlpha = 0.14 + seedA * 0.3;
    ctx.beginPath();
    ctx.arc(mx, my, 1.3 + seedB * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** One frame of a run: maze, fog, chart, numbers. */
export function drawRun(ctx, run, now, dt) {
  const geo = mazeGeometry(run.maze);
  const backdrop = ctx.createRadialGradient(430, 380, 80, 640, 400, 900);
  backdrop.addColorStop(0, '#0d2733');
  backdrop.addColorStop(1, '#04090f');
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  roundRect(ctx, geo.x - 12, geo.y - 12, geo.width + 24, geo.height + 24, 16);
  ctx.clip();
  drawFloor(ctx, run, geo);
  drawPickups(ctx, run, geo, now);
  drawWalls(ctx, run, geo);
  drawDoors(ctx, run, geo);
  drawSentinels(ctx, run, geo, now);
  drawFog(ctx, run, geo);
  // The gate burns through the fog: the way out is always marked.
  drawExitGate(ctx, run, geo, now);
  drawLanternBearer(ctx, run, geo, now);
  drawDustMotes(ctx, run, geo, now);
  drawBursts(ctx, geo, dt || 0);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.4)';
  ctx.lineWidth = 1.5;
  roundRect(ctx, geo.x - 12, geo.y - 12, geo.width + 24, geo.height + 24, 16);
  ctx.stroke();
  drawSidePanel(ctx, run, now);
  drawMessage(ctx, run, geo);
  return geo;
}

export const TITLE_BUTTON = { x: 440, y: 618, width: 400, height: 64 };
export const NEXT_BUTTON = { x: 390, y: 620, width: 500, height: 60 };

function drawButton(ctx, box, label, now) {
  const pulse = 0.85 + 0.15 * Math.sin(now * 3);
  ctx.save();
  const gradient = ctx.createLinearGradient(box.x, box.y, box.x, box.y + box.height);
  gradient.addColorStop(0, '#ffcf6e');
  gradient.addColorStop(1, '#e08a2e');
  ctx.fillStyle = gradient;
  ctx.globalAlpha = pulse;
  roundRect(ctx, box.x, box.y, box.width, box.height, 16);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#2a1a05';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, box.x + box.width / 2, box.y + box.height / 2 + 9);
  ctx.restore();
}

/** Title over a dim, fully-charted first depth. */
export function drawTitle(ctx, backdropRun, now, bestDepth) {
  drawRun(ctx, backdropRun, now, 0);
  ctx.fillStyle = 'rgba(3, 9, 15, 0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 92px Georgia, serif';
  ctx.shadowColor = 'rgba(255, 180, 60, 0.65)';
  ctx.shadowBlur = 34;
  ctx.fillText('LANTERNDEEP', VIEW.width / 2, 168);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 600 27px Georgia, serif';
  ctx.fillText('Six flooded mazes. One lantern. A map that fills as you go.', VIEW.width / 2, 214);

  const cards = [
    ['WALK THE DARK', 'WASD / arrows, or click a\ncorridor to chart a route.\nShift sprints — and burns oil.'],
    ['KEYS & GATES', 'Brass keys open portcullises.\nThe green EXIT gate is the\nway down to the next depth.'],
    ['TIMED & COUNTED', 'Every run counts time, steps,\nshards and catches. Dead ends\nhide shards; wrong turns cost oil.'],
  ];
  cards.forEach(([title, body], i) => {
    const x = 150 + i * 340;
    ctx.fillStyle = 'rgba(8, 24, 32, 0.9)';
    roundRect(ctx, x, 262, 310, 168, 14);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 21px Georgia, serif';
    ctx.fillText(title, x + 155, 302);
    ctx.fillStyle = '#dfe9e4';
    ctx.font = '18px Georgia, serif';
    body.split('\n').forEach((line, j) => ctx.fillText(line, x + 155, 338 + j * 27));
  });

  ctx.fillStyle = '#9db4b8';
  ctx.font = '600 19px Georgia, serif';
  const depths = LEVELS.map((level) => level.name.split('·')[1].trim()).join('  →  ');
  ctx.fillText(depths, VIEW.width / 2, 492);
  if (bestDepth > 0) {
    ctx.fillStyle = EXIT_GLOW;
    ctx.fillText(`Deepest charted so far: depth ${bestDepth} of ${LEVELS.length}`, VIEW.width / 2, 532);
  }
  drawButton(ctx, TITLE_BUTTON, 'LIGHT THE LANTERN  ⏎', now);
  ctx.fillStyle = '#9db4b8';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('P pause · R restart depth · M mute · sentinels cost you 8 seconds a catch', VIEW.width / 2, 724);
}

/** The finish card: time, steps, shards, oil, score and the rank stamp. */
export function drawFinish(ctx, run, now, campaignDone) {
  drawRun(ctx, run, now, 0);
  ctx.fillStyle = 'rgba(3, 9, 15, 0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const { score, rank, timeBonus, oilBonus } = scoreRun(run);
  const box = { x: 330, y: 118, width: 620, height: 472 };
  ctx.fillStyle = 'rgba(8, 24, 32, 0.96)';
  roundRect(ctx, box.x, box.y, box.width, box.height, 20);
  ctx.fill();
  ctx.strokeStyle = EXIT_GLOW;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = EXIT_GLOW;
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText(campaignDone ? 'THE LIGHT COMES HOME' : 'THROUGH THE GATE', VIEW.width / 2, box.y + 66);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 600 21px Georgia, serif';
  ctx.fillText(run.level.name, VIEW.width / 2, box.y + 102);

  const rows = [
    ['Time', `${formatTime(run.finishTime)}  (par ${formatTime(run.level.parSeconds)})`],
    ['Steps walked', String(run.steps)],
    ['Tide-shards', `${run.shardsTaken} / ${run.maze.shards.length}`],
    ['Maze charted', `${Math.round((run.exploredCount / (run.maze.cols * run.maze.rows)) * 100)}%`],
    ['Oil to spare', `${Math.round(run.oil)}  (+${oilBonus})`],
    ['Time bonus', `+${timeBonus}`],
    ['Caught by sentinels', String(run.caught)],
  ];
  ctx.font = '600 22px Georgia, serif';
  rows.forEach(([label, value], i) => {
    const y = box.y + 152 + i * 40;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#9db4b8';
    ctx.fillText(label, box.x + 70, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f4ead2';
    ctx.fillText(value, box.x + box.width - 70, y);
  });

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 34px Georgia, serif';
  ctx.fillText(`SCORE  ${score}`, VIEW.width / 2 - 90, box.y + box.height - 34);
  // Rank stamp.
  ctx.save();
  ctx.translate(box.x + box.width - 84, box.y + box.height - 46);
  ctx.rotate(-0.16);
  ctx.strokeStyle = rank === 'S' ? '#ffd166' : EXIT_GLOW;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 37, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = rank === 'S' ? '#ffd166' : EXIT_GLOW;
  ctx.font = '700 46px Georgia, serif';
  ctx.fillText(rank, 0, 16);
  ctx.restore();

  drawButton(ctx, NEXT_BUTTON, campaignDone ? 'CHART IT AGAIN  ⏎' : 'DESCEND TO THE NEXT DEPTH  ⏎', now);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(3, 9, 15, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 64px Georgia, serif';
  ctx.fillText('THE FLAME WAITS', VIEW.width / 2, 380);
  ctx.fillStyle = '#f4ead2';
  ctx.font = 'italic 600 24px Georgia, serif';
  ctx.fillText('P or Enter to walk on · R to restart this depth', VIEW.width / 2, 430);
}
