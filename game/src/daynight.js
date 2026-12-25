// Time of day, colour wash, lantern strength and the darkness mask that makes night feel like
// night. Clock: 0 midnight, 0.25 sunrise, 0.5 noon, 0.75 sunset. Renderer asks for sky + mask.
import { LANTERN_THRESHOLDS, LANTERN_RADII, LANTERN_TITLES, clamp, lerp, smoothstep, formatClock } from './config.js';

// [clock, daylight 0..1]
const DAY = [[0, 0], [0.2, 0], [0.24, 0.07], [0.275, 0.4], [0.31, 0.82], [0.35, 0.97], [0.45, 1], [0.6, 1], [0.69, 0.94], [0.745, 0.77], [0.79, 0.5], [0.825, 0.25], [0.86, 0.07], [0.895, 0], [1, 0]];
// [clock, r, g, b, alpha] full-screen colour wash
const TINT = [[0, 9, 16, 44, 0.22], [0.2, 9, 16, 44, 0.22], [0.255, 255, 124, 86, 0.16], [0.3, 255, 168, 96, 0.075], [0.36, 255, 206, 130, 0.012], [0.5, 255, 255, 255, 0], [0.64, 255, 220, 150, 0], [0.705, 255, 166, 92, 0.075], [0.76, 255, 120, 72, 0.17], [0.8, 122, 92, 150, 0.12], [0.845, 22, 30, 70, 0.2], [0.9, 9, 16, 44, 0.22], [1, 9, 16, 44, 0.22]];

function keyValue(keys, c, column) {
  if (c <= keys[0][0]) return keys[0][column];
  for (let i = 0; i < keys.length - 1; i += 1) {
    if (c <= keys[i + 1][0]) return lerp(keys[i][column], keys[i + 1][column], smoothstep(keys[i][0], keys[i + 1][0], c));
  }
  return keys[keys.length - 1][column];
}

function phaseName(c) {
  if (c < 0.22) return 'Deep Night';
  if (c < 0.3) return 'Dawn';
  if (c < 0.44) return 'Morning';
  if (c < 0.58) return 'Midday';
  if (c < 0.7) return 'Afternoon';
  if (c < 0.79) return 'Golden Hour';
  if (c < 0.845) return 'Dusk';
  if (c < 0.92) return 'Night';
  return 'Deep Night';
}

/** Everything the renderer and HUD need to know about the light at clock `clock`. */
export function getSkyState(clock) {
  const c = ((clock % 1) + 1) % 1;
  const daylight = clamp(keyValue(DAY, c, 1), 0, 1), night = 1 - daylight;
  const r = Math.round(keyValue(TINT, c, 1)), g = Math.round(keyValue(TINT, c, 2)), b = Math.round(keyValue(TINT, c, 3)), a = keyValue(TINT, c, 4);
  const darkAlpha = Math.pow(night, 1.18) * 0.885;
  return { clock: c, hour: c * 24, daylight, night, darkAlpha, tint: { r, g, b, a, css: `rgba(${r},${g},${b},${a.toFixed(3)})` }, timeText: formatClock(c), phase: phaseName(c), isNight: darkAlpha > 0.3 };
}

/** Lantern tier 0..3, radius, title and next stardust threshold from the collected count. */
export function getLanternInfo(collected) {
  let tier = 0;
  while (tier < LANTERN_THRESHOLDS.length && collected >= LANTERN_THRESHOLDS[tier]) tier += 1;
  return { tier, radius: LANTERN_RADII[tier], title: LANTERN_TITLES[tier], next: tier < LANTERN_THRESHOLDS.length ? LANTERN_THRESHOLDS[tier] : null };
}

export const lanternRadius = (collected) => getLanternInfo(collected).radius;

/**
 * Paint the night mask into `maskCanvas`: deep-blue veil with soft radial holes at the
 * player's lantern, lit shrines, bonfire, lamps, windows and stardust. Holes are in world space.
 */
export function renderDarkness(maskCanvas, width, height, dpr, view, holes, alpha, time) {
  const pw = Math.max(1, Math.round(width * dpr)), ph = Math.max(1, Math.round(height * dpr));
  if (maskCanvas.width !== pw) maskCanvas.width = pw;
  if (maskCanvas.height !== ph) maskCanvas.height = ph;
  const ctx = maskCanvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = `rgba(4,9,25,${alpha.toFixed(3)})`;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'destination-out';
  for (const h of holes) {
    const s = clamp(h.strength, 0, 1);
    if (s <= 0) continue;
    const sx = (h.x - view.x) * view.zoom, sy = (h.y - view.y) * view.zoom;
    const r = h.r * view.zoom * (1 + 0.024 * Math.sin(time * 5.7 + (h.seed || 0)));
    if (sx + r < 0 || sy + r < 0 || sx - r > width || sy - r > height) continue;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
    g.addColorStop(0, `rgba(0,0,0,${s.toFixed(3)})`);
    g.addColorStop(0.58, `rgba(0,0,0,${(s * 0.95).toFixed(3)})`);
    g.addColorStop(0.82, `rgba(0,0,0,${(s * 0.46).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
}
