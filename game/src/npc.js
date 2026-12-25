// Villagers of Ember Isle: where they stand, how they look, what they say, and the small
// dialogue state machine behind the talk bubble. Every villager offers a real clue.
import { distance } from './config.js';

/** NPC definitions; palette colours the shared character painter and `lines` cycle on E. */
export const NPCS = [
  { id: 'maren', name: 'Elder Maren', role: 'Keeper of the Embers', x: 1428, y: 1802, facing: { x: 0.8, y: -0.15 }, style: 'elder', palette: { cloak: '#6e4a86', trim: '#f0c97a', shirt: '#efe1c4', hair: '#d8d1c5', skin: '#efc39d', boots: '#4a352b' }, lines: [
    'Welcome, little lamplighter. Five shrines once kept the long night at bay: Hearth, Wildwood, Frostpeak, Sunken and Tidewatch.',
    'The Hearth Shrine sleeps just east of our green. Stand beside it, press E, and let your lantern wake the flame.',
    'When all five blaze again, the Great Bonfire in this square will answer your flame. Light it, and the isle will never know a cold night.',
    'Follow the pale trails, dear. They stitch every shore and summit together, and the bridges ask no toll of you.'] },
  { id: 'tilo', name: 'Tilo the Fisher', role: 'Watcher of Mirror Lake', x: 1978, y: 2386, facing: { x: 0.4, y: 0.8 }, style: 'fisher', palette: { cloak: '#2f6f82', trim: '#e9d6a4', shirt: '#e7dcc0', hair: '#d9d9d9', skin: '#e8b98f', boots: '#4c3c2d' }, lines: [
    'Shh — the fish are lazy today, but Mirror Lake is kind. See the wooden dock just south of me? Walk right out over the water.',
    'A river slips out of the lake eastward. Follow the bank to two plank bridges; the water itself is far too deep to wade.',
    'South of the second bridge, broken columns rise from the grass. The Sunken Shrine waits in the middle of those ruins.',
    'Stardust fireflies gather along the trails. Every handful you catch makes your lantern shine farther — and at night, that is everything.'] },
  { id: 'brann', name: 'Brann the Woodcutter', role: 'Friend of the Wildwood', x: 1141, y: 2285, facing: { x: -0.8, y: -0.25 }, style: 'woodcutter', palette: { cloak: '#3e6b46', trim: '#d8a55b', shirt: '#b55a3e', hair: '#8f4c2c', skin: '#e5b088', boots: '#483426' }, lines: [
    'You are brave to walk into the Wildwood with only a lantern. Not many are, these days.',
    'Keep to the trail as it bends west and south. In the heart of the wood the oaks open into a ring of clear sky — the Wildwood Shrine stands there.',
    'The trees are thick but honest: none will let you pass straight through. Go around, or better, find the path.',
    'See the fireflies drifting between the trunks? They shimmer brightest at dusk. Catch enough and your lantern will push back a whole courtyard of night.'] },
  { id: 'sila', name: 'Sila the Stargazer', role: 'Reader of Frostpeak Skies', x: 3178, y: 1438, facing: { x: -0.35, y: -0.8 }, style: 'stargazer', palette: { cloak: '#34457e', trim: '#f4d98b', shirt: '#d8dcf0', hair: '#2e2a45', skin: '#ecc4a4', boots: '#2d2b45' }, lines: [
    'Mind the frost on your boots. Past this snowline the trail climbs between the crags to Frostpeak Shrine.',
    'The old ice-capped rocks are too steep to climb. Stay on the pale trail as it bends up through the gap in the ring.',
    'At night the snow drinks every colour except the light you carry. A bright lantern makes the summit feel almost warm.',
    'If you lose your way, look to the golden beam of any shrine you have woken. On a clear night you can see one from across the island.'] },
  { id: 'pip', name: 'Pip', role: 'Apprentice Lamplighter', x: 1836, y: 1692, facing: { x: 0.2, y: 0.9 }, style: 'child', palette: { cloak: '#d7a332', trim: '#b54a36', shirt: '#f5e9cf', hair: '#b5673a', skin: '#f2c6a0', boots: '#583c2b' }, lines: [
    'Whoa, your hat is so big! Are you the new lamplighter? I am Pip. I practice lighting lanterns with a stick.',
    'Did you know there is a shrine on the sandy cove to the east? Follow the trail past the crossroads, all the way to the palm trees.',
    'The grown-ups say the five flames are seeds of the Great Bonfire. Wake them all and the whole village will have a bonfire night!',
    'If you see a blue ribbon of water, do not swim it! Cross on a bridge like a sensible adventurer.'] },
];

export const createDialogueState = () => ({ open: false, npcIndex: -1, lineIndex: 0 });

/** Closest villager within `radius` of the player, or -1. */
export function nearestNpc(state, radius = 96) {
  let best = -1, bestD = radius;
  for (let i = 0; i < NPCS.length; i += 1) {
    const d = distance(state.player.x, state.player.y, NPCS[i].x, NPCS[i].y);
    if (d < bestD) { bestD = d; best = i; }
  }
  return best;
}

export function openDialogue(state, index) {
  state.dialogue.open = true;
  state.dialogue.npcIndex = index;
  state.dialogue.lineIndex = 0;
}

export const currentNpc = (state) => (state.dialogue.npcIndex >= 0 ? NPCS[state.dialogue.npcIndex] : null);
export const currentLine = (state) => { const n = currentNpc(state); return n ? n.lines[state.dialogue.lineIndex] : ''; };

/** Advance one line; returns 'line' while more remain, 'closed' at the end, 'none' if nobody is talking. */
export function advanceDialogue(state) {
  if (!state.dialogue.open) return 'none';
  const npc = currentNpc(state);
  if (npc && state.dialogue.lineIndex < npc.lines.length - 1) {
    state.dialogue.lineIndex += 1;
    return 'line';
  }
  closeDialogue(state);
  return npc ? 'closed' : 'none';
}

export function closeDialogue(state) {
  state.dialogue.open = false;
  state.dialogue.npcIndex = -1;
  state.dialogue.lineIndex = 0;
}
