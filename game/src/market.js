// Sunny Patch v5 — the market stall: prices drift daily, one crop pays double.
import { CROPS, CROP_ORDER } from './config.js';
import { rngFor, pick } from './rng.js';
export function priceMultiplier(cropId, day) {
  const rng = rngFor('price-' + cropId, day);
  return 0.8 + rng() * 0.5; // 0.8x .. 1.3x
}
export function favouriteCrop(day) {
  return pick(rngFor('fav', day), CROP_ORDER);
}
export function sellPrice(cropId, quality, day) {
  const mult = priceMultiplier(cropId, day) * (favouriteCrop(day) === cropId ? 2 : 1);
  const q = { normal: 1, gold: 2, perfect: 3 }[quality] ?? 1;
  return Math.max(1, Math.round(CROPS[cropId].basePrice * mult * q));
}
export function marketRows(day) {
  return CROP_ORDER.map(id => ({
    id, price: sellPrice(id, 'normal', day), fav: favouriteCrop(day) === id,
  }));
}
