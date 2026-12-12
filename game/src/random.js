// Seeded randomness: every garden under the glass is the same maze for the same
// seed, so a run can be practised, raced and screenshotted frame for frame.

/** A small fast PRNG (mulberry32) returning floats in [0, 1). */
export function makeRng(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [0, bound). */
export function rngInt(rng, bound) {
  return Math.floor(rng() * bound);
}

/** A shuffled copy of `items`, shuffled by `rng`. */
export function shuffled(rng, items) {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = rngInt(rng, i + 1);
    const held = out[i];
    out[i] = out[j];
    out[j] = held;
  }
  return out;
}

/** Pick one item at random, or null when the list is empty. */
export function pick(rng, items) {
  return items.length ? items[rngInt(rng, items.length)] : null;
}

/** A stable 0..1 hash of a cell, for floor-tile wear that never flickers. */
export function cellHash(x, y, salt) {
  let h = (x * 374761393 + y * 668265263 + salt * 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
