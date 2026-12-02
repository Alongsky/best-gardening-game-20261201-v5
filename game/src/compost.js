// Sunny Patch v5 — the compost bin: harvests fill it, 3 compost becomes
// fertiliser, and fertiliser feeds one bed a star plus instant growth.
import { COMPOST_PER_FERTILIZER } from './config.js';
import { feedCompost } from './soil.js';
export function addCompost(state, n = 1) { state.compost += n; }
export function canMakeFertilizer(state) { return state.compost >= COMPOST_PER_FERTILIZER; }
export function makeFertilizer(state) {
  if (!canMakeFertilizer(state)) return `Need ${COMPOST_PER_FERTILIZER} compost for fertiliser (you have ${state.compost}).`;
  state.compost -= COMPOST_PER_FERTILIZER;
  state.fertilizer += 1;
  return 'Compost turned into fertiliser! Click a bed to feed it.';
}
export function applyFertilizer(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.fertilizer <= 0) return 'No fertiliser — make some in the compost bin.';
  if (!bed.crop) return 'Fertilise a planted bed.';
  state.fertilizer -= 1;
  feedCompost(bed);
  bed.growth = Math.min(100, bed.growth + 20);
  return 'Fertilised! +1 fertility star, +20 growth.';
}
