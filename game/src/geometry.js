// Where the maze sits on the 1280x800 stage: the whole depth on the left,
// the chart and the run's numbers on the right. One geometry, shared by the
// renderer, the minimap, the HUD and mouse clicks.

import { MAZE_PANEL, SIDE_PANEL } from './config.js';

/** Pixel placement of a maze: cell size and the top-left corner. */
export function mazeGeometry(maze) {
  const cell = Math.floor(Math.min(MAZE_PANEL.width / maze.cols, MAZE_PANEL.height / maze.rows));
  const width = cell * maze.cols;
  const height = cell * maze.rows;
  return {
    cell,
    x: MAZE_PANEL.x + Math.floor((MAZE_PANEL.width - width) / 2),
    y: MAZE_PANEL.y + Math.floor((MAZE_PANEL.height - height) / 2),
    width,
    height,
  };
}

/** Cell coordinates under a stage pixel, or null outside the maze. */
export function cellAtPixel(maze, px, py) {
  const geo = mazeGeometry(maze);
  const x = Math.floor((px - geo.x) / geo.cell);
  const y = Math.floor((py - geo.y) / geo.cell);
  if (x < 0 || y < 0 || x >= maze.cols || y >= maze.rows) return null;
  return { x, y };
}

export const MINIMAP_BOX = {
  x: SIDE_PANEL.x + 18,
  y: SIDE_PANEL.y + 118,
  width: SIDE_PANEL.width - 36,
  height: 204,
};
