// GLASSGARDEN — six sunlit hedge mazes under one glass roof. Each garden
// is a bigger maze with more vine gates, more topiary beasts and less
// daylight to spare, so the way through gets harder for a reason you can
// point at. Cream gravel paths, deep-green hedges, one coral gardener.

export const VIEW = { width: 1280, height: 800 };
export const MAZE_PANEL = { x: 24, y: 24, width: 876, height: 752 };
export const SIDE_PANEL = { x: 924, y: 24, width: 332, height: 752 };

export const PLAYER = {
  radius: 0.31, // in cells
  speed: 4.7, // cells per second
  sprintSpeed: 6.6,
  lightRadius: 3.6, // cells the gardener can truly see
  dimLightRadius: 1.7, // when the daylight is gone
};

export const OIL = {
  full: 100,
  flask: 30, // daylight one sun-jar gives back
  sprintDrain: 2.1, // multiplier while sprinting
};

export const SCORE = {
  shard: 150,
  keyUsed: 100,
  caughtPenalty: 8, // seconds added when a topiary beast catches you
  exploredPerCell: 2,
};

// Palette per garden: cream gravel, hedge walls in one saturated family,
// and an accent that belongs to that garden alone. The EXIT sun gate is
// always the same blazing coral-gold so it can be found at a glance.
export const LEVELS = [
  {
    name: 'I · The Seedling Rows',
    cols: 19, rows: 15, doors: 1, sentinels: 0, shards: 5, flasks: 2,
    loops: 6, oilSeconds: 150, parSeconds: 75,
    theme: { water: '#a8dcf0', floor: '#f8eed4', floorAlt: '#f1e2bc', wall: '#1e6b3a', wallTop: '#2e9e57', wallEdge: '#8fe3a8', accent: '#ff8c42', glow: '#fff3c4' },
    lesson: 'Walk, and the garden map fills itself in green.',
  },
  {
    name: 'II · The Rose Arcade',
    cols: 21, rows: 17, doors: 1, sentinels: 1, shards: 6, flasks: 2,
    loops: 8, oilSeconds: 165, parSeconds: 95,
    theme: { water: '#f6c9dd', floor: '#fdf0e2', floorAlt: '#f7e3c8', wall: '#7a2450', wallTop: '#a83a6e', wallEdge: '#ff9ecb', accent: '#ff5d8f', glow: '#ffe3ef' },
    lesson: 'A topiary beast patrols the roses. Its touch costs eight seconds.',
  },
  {
    name: 'III · The Citrus Court',
    cols: 23, rows: 17, doors: 2, sentinels: 1, shards: 7, flasks: 3,
    loops: 10, oilSeconds: 180, parSeconds: 115,
    theme: { water: '#ffe3a3', floor: '#fff6da', floorAlt: '#f7e8b8', wall: '#2f6b1e', wallTop: '#4c9e2e', wallEdge: '#c6f08a', accent: '#ff8c42', glow: '#fff0c0' },
    lesson: 'Two vine gates, two sun keys. A key is never behind its own gate.',
  },
  {
    name: 'IV · The Fern Grotto',
    cols: 25, rows: 19, doors: 2, sentinels: 2, shards: 8, flasks: 3,
    loops: 12, oilSeconds: 195, parSeconds: 135,
    theme: { water: '#b8ecd8', floor: '#f2f7dc', floorAlt: '#e4efc2', wall: '#0f5c46', wallTop: '#178a68', wallEdge: '#7fe8c0', accent: '#ffb703', glow: '#e2ffe8' },
    lesson: 'Sprinting burns daylight twice as fast. Spend it to break a patrol.',
  },
  {
    name: 'V · The Violet Orangery',
    cols: 27, rows: 19, doors: 3, sentinels: 2, shards: 9, flasks: 3,
    loops: 14, oilSeconds: 210, parSeconds: 155,
    theme: { water: '#d9c9f5', floor: '#fbf2e4', floorAlt: '#f3e4cc', wall: '#4b2a7a', wallTop: '#6d3fa8', wallEdge: '#c9a8ff', accent: '#ff8c42', glow: '#f0e2ff' },
    lesson: 'Dead ends hide the sun-seeds. Every wrong turn is paid in daylight.',
  },
  {
    name: 'VI · The Sun Throne',
    cols: 29, rows: 21, doors: 3, sentinels: 3, shards: 10, flasks: 4,
    loops: 16, oilSeconds: 230, parSeconds: 180,
    theme: { water: '#ffd9a8', floor: '#fff3d6', floorAlt: '#f7e3b0', wall: '#8a3b12', wallTop: '#b85c1e', wallEdge: '#ffb08a', accent: '#e63946', glow: '#ffe9c4' },
    lesson: 'The sun gate is the last door. Bring the gardener home.',
  },
];

export const EXIT_GLOW = '#ff5a3c';
export const SHARD_COLOUR = '#0096c7';
export const KEY_COLOUR = '#f59e0b';
export const SENTINEL_COLOUR = '#d9046c';
