// Sunny Patch v5 — soil fertility: rotation keeps beds rich, repeats drain them.
import { CROPS } from './config.js';
export function fertilityFactor(stars) { return 0.5 + stars / 6; } // 0 stars -> 0.5x, 3 stars -> 1.0x
export function rotateOnHarvest(bed, cropId) {
  const fam = CROPS[cropId].family;
  if (bed.lastFamily === fam) bed.fertility = Math.max(0, bed.fertility - 1);
  else bed.fertility = Math.min(3, bed.fertility + 1);
  bed.lastFamily = fam;
}
export function feedCompost(bed) {
  bed.fertility = Math.min(3, bed.fertility + 1);
  bed.composted = true;
}
export function starsLabel(stars) { return '★'.repeat(stars) + '☆'.repeat(3 - stars); }
