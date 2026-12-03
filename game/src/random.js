/**
 * Deterministic seeded pseudo-random number generator (mulberry32)
 * and array shuffling helpers.
 */

export function createRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function parseSeed(searchString) {
  const params = new URLSearchParams(searchString);
  const raw = params.get('seed');
  if (raw !== null && raw.trim() !== '') {
    const parsed = Number.parseInt(raw, 10);
    if (Number.isFinite(parsed)) {
      return (parsed >>> 0) || 1;
    }
    let hash = 2166136261;
    for (let i = 0; i < raw.length; i += 1) {
      hash ^= raw.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0) || 1;
  }
  return ((Date.now() ^ (Math.random() * 0xffffffff)) >>> 0) || 1;
}

export function shuffleWithRng(items, rng) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
