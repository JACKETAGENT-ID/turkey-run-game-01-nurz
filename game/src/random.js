// A tiny seeded random-number generator (mulberry32) so a level built from a
// seed is the same every run: the same seed always gives the same farmyard,
// the same kitchen, and the same screenshot frames.

export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max] from the seeded stream. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** A float in [min, max) from the seeded stream. */
export function randomFloat(random, min, max) {
  return min + random() * (max - min);
}

/** Pick one entry of `items` from the seeded stream. */
export function randomPick(random, items) {
  return items[Math.floor(random() * items.length)];
}
