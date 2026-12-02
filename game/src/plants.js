// Sunny Patch v5 — how plants grow: water, season, soil and streaks all matter.
import { CROPS, HARDY, MOISTURE_NEED, inSeason } from './config.js';
import { fertilityFactor } from './soil.js';
export function stageOf(bed) {
  if (!bed.crop) return 0;
  if (bed.growth >= 100) return 5;
  if (bed.growth >= 75) return 4;
  if (bed.growth >= 50) return 3;
  if (bed.growth >= 25) return 2;
  return 1;
}
export function isRipe(bed) { return bed.crop && bed.growth >= 100; }
export function growthPerDay(state, bed) {
  if (!bed.crop) return 0;
  if (bed.moisture < MOISTURE_NEED) return 0; // dry beds stall
  const crop = CROPS[bed.crop];
  let rate = 100 / crop.growDays;
  if (inSeason(bed.crop, state.day)) rate *= 1.5;
  rate *= fertilityFactor(bed.fertility);
  rate *= 1 + Math.min(0.25, state.streak * 0.05);
  if (bed.composted) rate *= 1.5;
  return rate;
}
export function canGrowToday(state, bed) {
  if (!bed.crop) return false;
  if (state.weather === 'snow' || (state.day >= 22 && !HARDY.includes(bed.crop))) return false;
  return true;
}
export function overnightGrowth(state) {
  for (const bed of state.beds) {
    if (!canGrowToday(state, bed)) continue;
    bed.growth = Math.min(100, bed.growth + growthPerDay(state, bed));
    bed.moisture = Math.max(0, bed.moisture - 30);
    bed.composted = false;
    bed.wateredToday = false;
  }
}
