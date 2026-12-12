// LANTERNDEEP — six flooded depths under a drowned temple. Each depth is a
// bigger maze with more locked doors, more sentinels and less oil to spare,
// so the way down gets harder for a reason you can point at.

export const VIEW = { width: 1280, height: 800 };
export const MAZE_PANEL = { x: 24, y: 24, width: 876, height: 752 };
export const SIDE_PANEL = { x: 924, y: 24, width: 332, height: 752 };

export const PLAYER = {
  radius: 0.31, // in cells
  speed: 4.7, // cells per second
  sprintSpeed: 6.6,
  lightRadius: 3.4, // cells the lantern truly lights
  dimLightRadius: 1.5, // when the oil is gone
};

export const OIL = {
  full: 100,
  flask: 30, // oil one flask restores
  sprintDrain: 2.1, // multiplier while sprinting
};

export const SCORE = {
  shard: 150,
  keyUsed: 100,
  caughtPenalty: 8, // seconds added when a sentinel catches you
  exploredPerCell: 2,
};

// Palette per depth: deep water, wet stone, lantern gold, and one accent that
// belongs to that depth alone. The exit gate always burns the same green-gold
// so it can be found at a glance in every depth.
export const LEVELS = [
  {
    name: 'I · The Flooded Steps',
    cols: 19, rows: 15, doors: 1, sentinels: 0, shards: 5, flasks: 2,
    loops: 6, oilSeconds: 150, parSeconds: 75,
    theme: { water: '#0a2e38', floor: '#14505c', floorAlt: '#0f4350', wall: '#1d6a72', wallTop: '#2b8a8c', wallEdge: '#7fd4c1', accent: '#ffd166', glow: '#ffe9a8' },
    lesson: 'Your lantern is your map. Walk, and the chart fills itself.',
  },
  {
    name: 'II · The Coral Vault',
    cols: 21, rows: 17, doors: 1, sentinels: 1, shards: 6, flasks: 2,
    loops: 8, oilSeconds: 165, parSeconds: 95,
    theme: { water: '#2b1030', floor: '#4a1e4d', floorAlt: '#3f1844', wall: '#6d2a63', wallTop: '#8f3a7d', wallEdge: '#ff9ecb', accent: '#ffb3d9', glow: '#ffd7ec' },
    lesson: 'A sentinel patrols the vault. Its touch costs you eight seconds.',
  },
  {
    name: 'III · The Sunken Library',
    cols: 23, rows: 17, doors: 2, sentinels: 1, shards: 7, flasks: 3,
    loops: 10, oilSeconds: 180, parSeconds: 115,
    theme: { water: '#2a1a08', floor: '#4d3410', floorAlt: '#422b0d', wall: '#6e4a17', wallTop: '#8f621f', wallEdge: '#ffcf7d', accent: '#ffd166', glow: '#ffedb8' },
    lesson: 'Two portcullises, two keys. The key is never behind its own door.',
  },
  {
    name: 'IV · The Verdigris Halls',
    cols: 25, rows: 19, doors: 2, sentinels: 2, shards: 8, flasks: 3,
    loops: 12, oilSeconds: 195, parSeconds: 135,
    theme: { water: '#07271c', floor: '#0f4630', floorAlt: '#0c3a28', wall: '#176347', wallTop: '#1f8260', wallEdge: '#8ff0c0', accent: '#a7f3c9', glow: '#d9ffe8' },
    lesson: 'Sprint burns oil twice as fast. Spend it only to break a patrol.',
  },
  {
    name: 'V · The Obsidian Deep',
    cols: 27, rows: 19, doors: 3, sentinels: 2, shards: 9, flasks: 3,
    loops: 14, oilSeconds: 210, parSeconds: 155,
    theme: { water: '#120a2e', floor: '#241254', floorAlt: '#1d0f47', wall: '#37207a', wallTop: '#4a2da3', wallEdge: '#b79cff', accent: '#cdb4ff', glow: '#ece2ff' },
    lesson: 'Dead ends hide the shards. Every wrong turn is paid in oil.',
  },
  {
    name: 'VI · The Drowned Throne',
    cols: 29, rows: 21, doors: 3, sentinels: 3, shards: 10, flasks: 4,
    loops: 16, oilSeconds: 230, parSeconds: 180,
    theme: { water: '#2e0d0d', floor: '#521818', floorAlt: '#451313', wall: '#752222', wallTop: '#99302c', wallEdge: '#ffb08a', accent: '#ffd166', glow: '#ffe9a8' },
    lesson: 'The throne gate is the last door. Bring the light home.',
  },
];

export const EXIT_GLOW = '#a8ff7a';
export const SHARD_COLOUR = '#7ee7ff';
export const KEY_COLOUR = '#ffd166';
export const SENTINEL_COLOUR = '#ff5d73';
