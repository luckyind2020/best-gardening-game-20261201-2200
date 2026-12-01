// Sprout & Seasons — a tiny seeded RNG so the ?shot= renders and the
// daily weather rolls are reproducible from a seed.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    // Integer in [0, n).
    int(n) { return Math.floor(next() * n); },
    // Pick one entry from a {key: weight} table.
    weighted(table) {
      let total = 0;
      for (const k of Object.keys(table)) total += table[k];
      let roll = next() * total;
      for (const k of Object.keys(table)) {
        roll -= table[k];
        if (roll <= 0) return k;
      }
      return Object.keys(table)[0];
    },
    // Pick one entry from an array.
    pick(list) { return list[Math.floor(next() * list.length)]; },
  };
}
