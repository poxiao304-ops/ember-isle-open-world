// Shared constants and pure helpers (no drawing, no DOM) used by every Ember Isle module.
export const WORLD_SIZE = 4400, TAU = Math.PI * 2;
export const SPAWN = { x: 1758, y: 1866 };
export const PLAYER_CFG = { radius: 13, walkSpeed: 238, sprintSpeed: 368, acceleration: 2300, drag: 13 };
export const LANTERN_THRESHOLDS = [6, 14, 24], LANTERN_RADII = [150, 176, 202, 228];
export const LANTERN_TITLES = ['Ember Glow', 'Warm Glow', 'Bright Glow', 'Radiant Glow'];
export const DAY_LENGTH = 240, START_CLOCK = 0.36, COLLECT_RADIUS = 27;

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const distance = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

/** Deterministic PRNG (Mulberry32); the whole island is seeded from it. */
export function mulberry32(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable per-cell jitter in 0..1. */
export function hash2(x, y, seed = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Shortest distance from a point to a segment (allocation free). */
export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = clamp(l2 > 0 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

/** "08:38" from a 0..1 clock position. */
export function formatClock(clock) {
  const m = Math.floor((((clock % 1) + 1) % 1) * 1440);
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** "04:27" from seconds. */
export function formatDuration(seconds) {
  const t = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

const COMPASS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
/** Nearest of eight compass names for a direction vector. */
export function directionName(dx, dy) {
  if (!dx && !dy) return 'ahead';
  return COMPASS[((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8];
}
