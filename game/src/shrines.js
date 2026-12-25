// The five shrines, the Great Bonfire, and the quest rules that bind them together.
// Each shrine sleeps grey and cold until E wakes it; when all five burn, the bonfire can be lit.
import { distance, directionName, clamp } from './config.js';

export const BONFIRE = { x: 1475, y: 1715, radius: 40 };

/** Shrine definitions: (x, y) is the foot, `clue` is the one-line hint shown in the HUD. */
export const SHRINE_DEFS = [
  { id: 'hearth', name: 'Hearth Shrine', region: 'Village Green', x: 1990, y: 1700, clue: 'East of the green, where the trail bends toward the crossroads.' },
  { id: 'wildwood', name: 'Wildwood Shrine', region: 'Wildwood', x: 885, y: 2490, clue: 'Deep in the western wood, where the old oaks part.' },
  { id: 'frostpeak', name: 'Frostpeak Shrine', region: 'Frostpeak', x: 3490, y: 1080, clue: 'On the snowy summit, ringed by ice-capped crags in the north-east.' },
  { id: 'sunken', name: 'Sunken Shrine', region: 'Sunken Ruins', x: 3035, y: 3130, clue: 'South of the river, among broken columns past the old plank bridge.' },
  { id: 'tidewatch', name: 'Tidewatch Shrine', region: 'Tidewatch Cove', x: 3640, y: 2330, clue: 'On the warm eastern sands, where palms lean over the cove.' },
];

export const createShrineState = () => SHRINE_DEFS.map((def) => ({ ...def, lit: false, pulse: 0 }));

export function resetShrines(shrines) {
  for (const s of shrines) { s.lit = false; s.pulse = 0; }
}

export function countLitShrines(shrines) {
  let n = 0;
  for (const s of shrines) if (s.lit) n += 1;
  return n;
}

export const allShrinesLit = (shrines) => shrines.every((s) => s.lit);

/** Wake a shrine; false if it was already burning. `pulse` drives the bloom drawn on first frames. */
export function lightShrine(shrine) {
  if (shrine.lit) return false;
  shrine.lit = true;
  shrine.pulse = 1;
  return true;
}

/** Age the just-lit celebration pulse each frame. */
export function tickShrines(shrines, dt) {
  for (const s of shrines) if (s.pulse > 0) s.pulse = Math.max(0, s.pulse - dt * 0.85);
}

/** HUD quest snapshot: lit count, nearest sleeping shrine, compass direction, distance and hint. */
export function getQuest(state) {
  const lit = countLitShrines(state.shrines), total = state.shrines.length, allLit = lit === total;
  if (allLit) {
    return { lit, total, allLit, nextIndex: -1, title: 'Light the Great Bonfire', hint: 'All five shrines blaze! Return to the village green and wake the Great Bonfire.', targetX: BONFIRE.x, targetY: BONFIRE.y };
  }
  const p = state.player;
  let next = -1, best = Infinity;
  for (let i = 0; i < state.shrines.length; i += 1) {
    const s = state.shrines[i];
    if (s.lit) continue;
    const d = distance(p.x, p.y, s.x, s.y);
    if (d < best) { best = d; next = i; }
  }
  const t = state.shrines[next], dx = t.x - p.x, dy = t.y - p.y;
  return { lit, total, allLit, nextIndex: next, title: 'Awaken the Five Shrines', hint: `Head ${directionName(dx, dy)} to the ${t.name} — ${Math.max(1, Math.round(best / 10))} m. ${t.clue}`, targetX: t.x, targetY: t.y };
}
