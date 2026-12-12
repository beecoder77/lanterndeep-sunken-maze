// The side panel: the depth's name, the chart, and the run timed and
// counted in numbers big enough to read at a glance — time, steps, shards,
// keys, catches, oil, and how much of the maze your light has charted.

import { SIDE_PANEL, EXIT_GLOW, SHARD_COLOUR, KEY_COLOUR } from './config.js';
import { MINIMAP_BOX } from './geometry.js';
import { drawMinimap, roundRect } from './minimap.js';
import { formatTime, scoreRun } from './world.js';

const INK = '#f4ead2';
const DIM = '#9db4b8';

function stat(ctx, x, y, label, value, colour) {
  ctx.fillStyle = DIM;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = colour || INK;
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(value, x, y + 32);
}

export function drawSidePanel(ctx, run, now) {
  const { level, maze } = run;
  const x = SIDE_PANEL.x;
  const y = SIDE_PANEL.y;
  ctx.save();
  const panel = ctx.createLinearGradient(x, y, x, y + SIDE_PANEL.height);
  panel.addColorStop(0, 'rgba(10, 26, 34, 0.94)');
  panel.addColorStop(1, 'rgba(6, 16, 24, 0.94)');
  ctx.fillStyle = panel;
  roundRect(ctx, x, y, SIDE_PANEL.width, SIDE_PANEL.height, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 25px Georgia, serif';
  ctx.fillText('LANTERNDEEP', x + 20, y + 40);
  ctx.fillStyle = INK;
  ctx.font = 'italic 600 19px Georgia, serif';
  ctx.fillText(level.name, x + 20, y + 68);
  ctx.fillStyle = DIM;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Find the green gate. Chart the dark.', x + 20, y + 92);

  ctx.fillStyle = DIM;
  ctx.font = '700 12px Georgia, serif';
  const charted = Math.round((run.exploredCount / (maze.cols * maze.rows)) * 100);
  ctx.fillText(`THE CHART — ${charted}% LIT`, MINIMAP_BOX.x, MINIMAP_BOX.y - 12);
  drawMinimap(ctx, run, now);

  const statsY = MINIMAP_BOX.y + MINIMAP_BOX.height + 44;
  stat(ctx, x + 20, statsY, 'TIME', formatTime(run.time));
  stat(ctx, x + 178, statsY, 'STEPS', String(run.steps));
  stat(ctx, x + 20, statsY + 68, 'TIDE-SHARDS', `${run.shardsTaken} / ${maze.shards.length}`, SHARD_COLOUR);
  stat(ctx, x + 178, statsY + 68, 'KEYS HELD', String(run.keysHeld.size), KEY_COLOUR);
  stat(ctx, x + 20, statsY + 136, 'CAUGHT', String(run.caught), run.caught ? '#ff5d73' : INK);
  stat(ctx, x + 178, statsY + 136, 'SCORE', String(scoreRun(run).score), EXIT_GLOW);

  const oilY = statsY + 188;
  ctx.fillStyle = DIM;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('LANTERN OIL', x + 20, oilY);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x + 20, oilY + 8, SIDE_PANEL.width - 40, 16, 8);
  ctx.fill();
  const oilShare = Math.max(0, run.oil / 100);
  const oilGradient = ctx.createLinearGradient(x + 20, 0, x + SIDE_PANEL.width - 20, 0);
  oilGradient.addColorStop(0, run.oil < 22 ? '#ff5d43' : '#ff9f43');
  oilGradient.addColorStop(1, '#ffd166');
  ctx.fillStyle = oilGradient;
  if (oilShare > 0.01) {
    roundRect(ctx, x + 20, oilY + 8, (SIDE_PANEL.width - 40) * oilShare, 16, 8);
    ctx.fill();
  }
  ctx.fillStyle = DIM;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`par ${formatTime(level.parSeconds)} · gate ${maze.solutionLength} steps by the true route`, x + 20, oilY + 48);

  const legendY = oilY + 74;
  ctx.fillStyle = '#ffd166';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('THE WAY DOWN', x + 20, legendY);
  const legend = [
    [EXIT_GLOW, 'green gate — the way out'],
    [KEY_COLOUR, 'brass key — opens one portcullis'],
    [SHARD_COLOUR, 'tide-shard — dead-end treasure'],
    ['#ff5d73', 'sentinel — a catch costs 8 seconds'],
    ['#ff9f43', 'oil flask — the flame stands up'],
  ];
  ctx.font = '14.5px Georgia, serif';
  legend.forEach(([colour, text], i) => {
    const ly = legendY + 23 + i * 20;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x + 28, ly - 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.fillText(text, x + 46, ly);
  });
  ctx.restore();
}

/** The message ribbon over the maze: lessons, warnings, small triumphs. */
export function drawMessage(ctx, run, geo) {
  if (run.time > run.messageUntil || !run.message) return;
  ctx.save();
  ctx.font = 'italic 600 19px Georgia, serif';
  const width = Math.min(geo.width - 40, ctx.measureText(run.message).width + 44);
  const x = geo.x + (geo.width - width) / 2;
  const y = geo.y + geo.height - 54;
  ctx.fillStyle = 'rgba(4, 14, 18, 0.82)';
  roundRect(ctx, x, y, width, 40, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
  ctx.stroke();
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.fillText(run.message, geo.x + geo.width / 2, y + 27);
  ctx.restore();
}
