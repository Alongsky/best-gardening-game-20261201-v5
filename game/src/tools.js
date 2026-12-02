// Sunny Patch v5 — tool upgrades: a better can waters more beds at once,
// and a sprinkler waters the whole garden every morning on its own.
import { CAN_LEVELS, SPRINKLER_COST } from './config.js';
export function canInfo(state) { return CAN_LEVELS[state.canLevel]; }
export function nextCanCost(state) {
  if (state.canLevel >= CAN_LEVELS.length - 1) return null;
  return CAN_LEVELS[state.canLevel + 1].cost;
}
export function buyCanUpgrade(state) {
  const cost = nextCanCost(state);
  if (cost === null) return 'Your can is already golden!';
  if (state.coins < cost) return `Need ${cost} coins for the ${CAN_LEVELS[state.canLevel + 1].name}.`;
  state.coins -= cost;
  state.canLevel += 1;
  return `Upgraded to the ${CAN_LEVELS[state.canLevel].name}! Waters ${CAN_LEVELS[state.canLevel].reach} bed${CAN_LEVELS[state.canLevel].reach > 1 ? 's' : ''} at once.`;
}
export function buySprinkler(state) {
  if (state.sprinkler) return 'Sprinkler already installed!';
  if (state.coins < SPRINKLER_COST) return `Need ${SPRINKLER_COST} coins for the sprinkler.`;
  state.coins -= SPRINKLER_COST;
  state.sprinkler = true;
  return 'Sprinkler installed! It waters every bed each morning.';
}
export function sprinklerWater(state) {
  if (!state.sprinkler) return 0;
  let n = 0;
  for (const b of state.beds) { b.moisture = Math.min(100, b.moisture + 35); n++; }
  return n;
}
export function waterReach(state, bedIndex) {
  // A better can waters neighbours in the same row.
  const reach = canInfo(state).reach;
  const row = Math.floor(bedIndex / 4), col = bedIndex % 4;
  const out = [];
  for (let d = 0; d < reach; d++) {
    const c = col + d - Math.floor(reach / 2);
    if (c >= 0 && c < 4) out.push(row * 4 + c);
  }
  return out;
}
