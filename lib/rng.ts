// simple weighted picker + optional deterministic seeding
export const pickWeighted = <T extends { w: number }>(arr: T[], rand: () => number) => {
  const total = arr.reduce((s, x) => s + x.w, 0);
  let r = rand() * total;
  for (const item of arr) {
    if ((r -= item.w) <= 0) return item;
  }
  return arr[arr.length - 1];
};

// Deterministic RNG from a string (email) so users keep the same PFP if they refresh.
// Remove if you want full random every time.
export const seededRandom = (seedStr: string) => {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    // xorshift
    h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
};