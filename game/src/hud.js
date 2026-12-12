// The side panel: the garden's name, the map that fills as you go, and
// the run timed and counted in numbers big enough to read at a glance —
// time, steps, sun-seeds, keys, catches, daylight, and how much of the
// maze the gardener has mapped.

import { SIDE_PANEL, EXIT_GLOW, SHARD_COLOUR, KEY_COLOUR } from './config.js';
import { MINIMAP_BOX } from './geometry.js';
import { drawMinimap, roundRect } from './minimap.js';
import { formatTime, scoreRun } from './world.js';

const INK = '#21301f';
const DIM = '#5a6b57';

function stat(ctx, x, y, label, value, colour) {
  ctx.fillStyle = DIM;
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = colour || INK;
  ctx.font = '700 32px Georgia, serif';
  ctx.fillText(value, x, y + 34);
}

export function drawSidePanel(ctx, run, now) {
  const { level, maze } = run;
  const x = SIDE_PANEL.x;
  const y = SIDE_PANEL.y;
  ctx.save();
  const panel = ctx.createLinearGradient(x, y, x, y + SIDE_PANEL.height);
  panel.addColorStop(0, 'rgba(255, 251, 238, 0.97)');
  panel.addColorStop(1, 'rgba(240, 248, 224, 0.97)');
  ctx.fillStyle = panel;
  roundRect(ctx, x, y, SIDE_PANEL.width, SIDE_PANEL.height, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 107, 58, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#1e6b3a';
  ctx.font = '700 27px Georgia, serif';
  ctx.fillText('GLASSGARDEN', x + 20, y + 40);
  ctx.fillStyle = INK;
  ctx.font = 'italic 600 19px Georgia, serif';
  ctx.fillText(level.name, x + 20, y + 68);
  ctx.fillStyle = DIM;
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Find the coral EXIT gate. Map the garden.', x + 20, y + 92);

  ctx.fillStyle = DIM;
  ctx.font = '700 13px Georgia, serif';
  const mapped = Math.round((run.exploredCount / (maze.cols * maze.rows)) * 100);
  ctx.fillText(`GARDEN MAP — ${mapped}% MAPPED`, MINIMAP_BOX.x, MINIMAP_BOX.y - 12);
  drawMinimap(ctx, run, now);

  const statsY = MINIMAP_BOX.y + MINIMAP_BOX.height + 46;
  stat(ctx, x + 20, statsY, 'TIME', formatTime(run.time));
  stat(ctx, x + 178, statsY, 'STEPS', String(run.steps));
  stat(ctx, x + 20, statsY + 70, 'SUN-SEEDS', `${run.shardsTaken} / ${maze.shards.length}`, SHARD_COLOUR);
  stat(ctx, x + 178, statsY + 70, 'SUN KEYS', String(run.keysHeld.size), '#b45309');
  stat(ctx, x + 20, statsY + 140, 'CAUGHT', String(run.caught), run.caught ? '#d9046c' : INK);
  stat(ctx, x + 178, statsY + 140, 'SCORE', String(scoreRun(run).score), EXIT_GLOW);

  const oilY = statsY + 194;
  ctx.fillStyle = DIM;
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('DAYLIGHT LEFT', x + 20, oilY);
  ctx.fillStyle = 'rgba(33, 48, 31, 0.14)';
  roundRect(ctx, x + 20, oilY + 8, SIDE_PANEL.width - 40, 16, 8);
  ctx.fill();
  const oilShare = Math.max(0, run.oil / 100);
  const oilGradient = ctx.createLinearGradient(x + 20, 0, x + SIDE_PANEL.width - 20, 0);
  oilGradient.addColorStop(0, run.oil < 22 ? '#e63946' : '#ff8c42');
  oilGradient.addColorStop(1, '#ffd166');
  ctx.fillStyle = oilGradient;
  if (oilShare > 0.01) {
    roundRect(ctx, x + 20, oilY + 8, (SIDE_PANEL.width - 40) * oilShare, 16, 8);
    ctx.fill();
  }
  ctx.fillStyle = DIM;
  ctx.font = '13px Georgia, serif';
  ctx.fillText(`par ${formatTime(level.parSeconds)} · gate ${maze.solutionLength} steps by the true route`, x + 20, oilY + 48);

  const legendY = oilY + 76;
  ctx.fillStyle = '#1e6b3a';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('THE WAY THROUGH', x + 20, legendY);
  const legend = [
    [EXIT_GLOW, 'coral EXIT gate — the way out'],
    [KEY_COLOUR, 'sun key — opens one vine gate'],
    [SHARD_COLOUR, 'sun-seed — dead-end treasure'],
    ['#d9046c', 'topiary beast — a catch costs 8s'],
    ['#ff8c42', 'sun-jar — daylight back'],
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

/** The objective banner over the maze: lessons, warnings, small triumphs. */
export function drawMessage(ctx, run, geo) {
  if (run.time > run.messageUntil || !run.message) return;
  ctx.save();
  ctx.font = 'italic 700 20px Georgia, serif';
  const width = Math.min(geo.width - 40, ctx.measureText(run.message).width + 48);
  const x = geo.x + (geo.width - width) / 2;
  const y = geo.y + geo.height - 56;
  ctx.fillStyle = 'rgba(255, 251, 238, 0.94)';
  roundRect(ctx, x, y, width, 42, 21);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30, 107, 58, 0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1e6b3a';
  ctx.textAlign = 'center';
  ctx.fillText(run.message, geo.x + geo.width / 2, y + 28);
  ctx.restore();
}
