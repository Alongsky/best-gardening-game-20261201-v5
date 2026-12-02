// Sunny Patch v5 — harvest quality: rich soil, long streaks and compost
// grow Gold and Perfect crops that sell for 2x and 3x.
import { rngFor } from './rng.js';
export function qualityForHarvest(bed, state) {
  const rng = rngFor('quality', state.day * 31 + state.beds.indexOf(bed));
  let score = 0;
  if (bed.fertility >= 3) score += 2;
  else if (bed.fertility === 2) score += 1;
  if (state.streak >= 4) score += 2;
  else if (state.streak >= 2) score += 1;
  if (bed.composted) score += 2;
  if (score >= 5) return 'perfect';
  if (score >= 3) return rng() < 0.7 ? 'gold' : 'normal';
  if (score >= 2) return rng() < 0.35 ? 'gold' : 'normal';
  return 'normal';
}
export function qualityStar(q) { return { normal: '', gold: '★', perfect: '★★' }[q] ?? ''; }
export function qualityName(q) { return { normal: 'Fresh', gold: 'Gold', perfect: 'Perfect' }[q] ?? q; }
export function qualityColor(q) { return { normal: '#5b4632', gold: '#b8860b', perfect: '#8a2be2' }[q] ?? '#5b4632'; }
