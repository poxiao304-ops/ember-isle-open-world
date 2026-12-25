// Screenshot staging for ?shot=cover|night|village|snow. Each shot is the real game frozen at
// a chosen place, time, quest progress and view — gameplay rules are untouched.
import { resetPlayer } from './player.js';
import { resetShrines } from './shrines.js';
import { createDialogueState, openDialogue } from './npc.js';
import { getSkyState } from './daynight.js';
import { regionName } from './world.js';

export const SHOT_NAMES = ['cover', 'night', 'village', 'snow'];
const SHOTS = {
  cover: { clock: 0.385, lit: [0], collected: 9, player: [1762, 1862], face: [0.8, -0.6], camera: [1772, 1716], elapsed: 148 },
  night: { clock: 0.91, lit: [3], collected: 15, player: [2905, 3178], face: [0.85, -0.5], camera: [2925, 3035], elapsed: 402 },
  village: { clock: 0.7, lit: [0], collected: 6, player: [1506, 1838], face: [-0.86, 0.5], camera: [1605, 1752], elapsed: 232 },
  snow: { clock: 0.445, lit: [0, 2], collected: 12, player: [3268, 1300], face: [0.77, -0.64], camera: [3315, 1150], elapsed: 318 },
};

/** Place `state` into the named shot scene (unknown names fall back to cover); returns the key. */
export function stageShot(name, state, world) {
  const key = SHOT_NAMES.includes(name) ? name : 'cover', s = SHOTS[key];
  resetPlayer(state.player, { x: s.player[0], y: s.player[1] });
  const len = Math.hypot(s.face[0], s.face[1]) || 1;
  Object.assign(state.player, { walkPhase: 0.8, lanternX: undefined, lanternY: undefined, flip: s.face[0] < 0 ? -1 : 1 });
  state.player.face.x = s.face[0] / len;
  state.player.face.y = s.face[1] / len;
  resetShrines(state.shrines);
  for (const i of s.lit) state.shrines[i].lit = true;
  // Spread the caught stardust across the 36 trail collectibles; the rest stay aglow.
  state.collectibles.forEach((c) => { c.taken = false; });
  for (let k = 0; k < s.collected; k += 1) state.collectibles[Math.floor(((k + 0.5) * state.collectibles.length) / s.collected)].taken = true;
  state.collected = s.collected;
  Object.assign(state, {
    time: s.clock, sky: getSkyState(s.clock), elapsed: s.elapsed, screen: 'play', dialogue: createDialogueState(),
    fx: [], footprints: [], flash: 0, prompt: null, bonfireLit: false, nextFirework: 0, region: regionName(world, state.player.x, state.player.y),
  });
  state.camera.x = s.camera[0];
  state.camera.y = s.camera[1];
  if (key === 'village') openDialogue(state, 0); // Elder Maren's first line, talk bubble open
  if (key === 'snow') {
    // Boot prints trail back down the Frostpeak path behind the explorer.
    const dx = -0.774, dy = 0.633, angle = Math.atan2(dy, dx);
    for (let i = 0; i < 15; i += 1) {
      const along = 16 + i * 16, side = (i % 2 === 0 ? 1 : -1) * 5.2;
      state.footprints.push({ x: s.player[0] + dx * along - dy * side, y: s.player[1] + dy * along + dx * side, life: 7 - i * 0.3, maxLife: 7, surface: 'snow', angle });
    }
  }
  if (key === 'night') {
    // A few warm embers drifting around the freshly lit Sunken Shrine.
    for (let i = 0; i < 10; i += 1) state.fx.push({ x: 3035 + Math.sin(i * 2.7) * 26, y: 3070 - i * 14, vx: Math.sin(i * 1.9) * 12, vy: -22 - (i % 4) * 6, gravity: -18, life: 1.6 + (i % 5) * 0.3, maxLife: 2.8, size: 7 + (i % 3) * 3, color: 'ember', kind: 'spark' });
  }
  return key;
}
