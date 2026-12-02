// Sunny Patch v5 — pests: bugs nibble growth every night until clicked away.
import { rngFor } from './rng.js';
export function pestsForNight(state) {
  const rng = rngFor('pests', state.day);
  let spawned = 0;
  for (const bed of state.beds) {
    if (bed.crop && !bed.pest && rng() < 0.18) { bed.pest = true; spawned++; }
  }
  return spawned;
}
export function pestDamage(state) {
  let n = 0;
  for (const bed of state.beds) {
    if (bed.pest && bed.crop) { bed.growth = Math.max(0, bed.growth - 15); n++; }
  }
  return n;
}
export function squashPest(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.pest) return null;
  bed.pest = false;
  return 'Squashed the bug!';
}
