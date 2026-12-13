// GLASSGARDEN — six dusk hedge mazes under one glass roof. Each garden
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
    theme: { water: '#0b2e3a', floor: '#17453a', floorAlt: '#1c5240', wall: '#0e5c33', wallTop: '#22a35a', wallEdge: '#9ff0b3', accent: '#ff8c42', glow: '#fff3c4' },
    lesson: 'Walk, and the garden map fills itself in green.',
  },
  {
    name: 'II · The Rose Arcade',
    cols: 21, rows: 17, doors: 1, sentinels: 1, shards: 6, flasks: 2,
    loops: 8, oilSeconds: 165, parSeconds: 95,
    theme: { water: '#2a0f2e', floor: '#3d1a33', floorAlt: '#4a213d', wall: '#6d1f4d', wallTop: '#b83a7e', wallEdge: '#ffb3d6', accent: '#ff5d8f', glow: '#ffe3ef' },
    lesson: 'A topiary beast patrols the roses. Its touch costs eight seconds.',
  },
  {
    name: 'III · The Citrus Court',
    cols: 23, rows: 17, doors: 2, sentinels: 1, shards: 7, flasks: 3,
    loops: 10, oilSeconds: 180, parSeconds: 115,
    theme: { water: '#33240a', floor: '#1e4632', floorAlt: '#26543c', wall: '#2f7a24', wallTop: '#57b83a', wallEdge: '#d2f79a', accent: '#ff8c42', glow: '#fff0c0' },
    lesson: 'Two vine gates, two sun keys. A key is never behind its own gate.',
  },
  {
    name: 'IV · The Fern Grotto',
    cols: 25, rows: 19, doors: 2, sentinels: 2, shards: 8, flasks: 3,
    loops: 12, oilSeconds: 195, parSeconds: 135,
    theme: { water: '#062a33', floor: '#123f38', floorAlt: '#174a40', wall: '#0f6b4f', wallTop: '#1fae82', wallEdge: '#8ff5d2', accent: '#ffb703', glow: '#e2ffe8' },
    lesson: 'Sprinting burns daylight twice as fast. Spend it to break a patrol.',
  },
  {
    name: 'V · The Violet Orangery',
    cols: 27, rows: 19, doors: 3, sentinels: 2, shards: 9, flasks: 3,
    loops: 14, oilSeconds: 210, parSeconds: 155,
    theme: { water: '#1c1038', floor: '#2c1e4a', floorAlt: '#36265a', wall: '#55308f', wallTop: '#8256c9', wallEdge: '#ddc2ff', accent: '#ff8c42', glow: '#f0e2ff' },
    lesson: 'Dead ends hide the sun-seeds. Every wrong turn is paid in daylight.',
  },
  {
    name: 'VI · The Sun Throne',
    cols: 29, rows: 21, doors: 3, sentinels: 3, shards: 10, flasks: 4,
    loops: 16, oilSeconds: 230, parSeconds: 180,
    theme: { water: '#33160a', floor: '#40281a', floorAlt: '#4c3020', wall: '#9a4a1a', wallTop: '#d97a2e', wallEdge: '#ffc49a', accent: '#e63946', glow: '#ffe9c4' },
    lesson: 'The sun gate is the last door. Bring the gardener home.',
  },
];

export const EXIT_GLOW = '#ff5a3c';
export const SHARD_COLOUR = '#0096c7';
export const KEY_COLOUR = '#f59e0b';
export const SENTINEL_COLOUR = '#d9046c';
