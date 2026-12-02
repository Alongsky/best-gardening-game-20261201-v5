// Sunny Patch v5 — crop, season and economy tuning (all numbers in one place).
export const CROPS = {
  lettuce:    { name: 'Lettuce',    family: 'leaf',   growDays: 2, seedCost: 2, basePrice: 6,  unlock: 1, seasons: ['spring'],          color: '#5fae3f', fruit: '#8fd35a' },
  strawberry: { name: 'Strawberry', family: 'berry',  growDays: 3, seedCost: 4, basePrice: 12, unlock: 1, seasons: ['autumn'],          color: '#e14b6a', fruit: '#ff5a7a' },
  blueberry:  { name: 'Blueberry',  family: 'berry',  growDays: 4, seedCost: 6, basePrice: 16, unlock: 3, seasons: ['summer'],          color: '#4a6fd1', fruit: '#5b7fe8' },
  carrot:     { name: 'Carrot',     family: 'root',   growDays: 3, seedCost: 3, basePrice: 8,  unlock: 1, seasons: ['spring','winter'],  color: '#e07b2e', fruit: '#ff8c2e' },
  tomato:     { name: 'Tomato',     family: 'fruit',  growDays: 4, seedCost: 5, basePrice: 14, unlock: 1, seasons: ['summer'],          color: '#d9392b', fruit: '#ff4a3a' },
  sunflower:  { name: 'Sunflower',  family: 'flower', growDays: 3, seedCost: 4, basePrice: 10, unlock: 1, seasons: ['summer'],          color: '#f2c230', fruit: '#ffd94a' },
  corn:       { name: 'Corn',       family: 'grain',  growDays: 4, seedCost: 5, basePrice: 12, unlock: 2, seasons: ['summer'],          color: '#e8b93c', fruit: '#ffe066' },
  pumpkin:    { name: 'Pumpkin',    family: 'fruit',  growDays: 5, seedCost: 8, basePrice: 20, unlock: 1, seasons: ['autumn','winter'],  color: '#e07b1f', fruit: '#ff8c1a' },
};
export const CROP_ORDER = ['lettuce','strawberry','blueberry','carrot','tomato','sunflower','corn','pumpkin'];
export const SEASONS = [
  { name: 'Spring', days: [1,7],  sky: ['#bfe8ff','#e8f7d9'], grass: '#79c25e', fav: ['lettuce','carrot'] },
  { name: 'Summer', days: [8,14], sky: ['#8fd4ff','#fff3b0'], grass: '#6db84f', fav: ['tomato','corn','sunflower'] },
  { name: 'Autumn', days: [15,21],sky: ['#ffd9a0','#f7e3c0'], grass: '#a8a04e', fav: ['pumpkin','strawberry'] },
  { name: 'Winter', days: [22,28],sky: ['#dfe9f5','#f2f5fa'], grass: '#9db98a', fav: ['carrot','pumpkin'] },
];
export const HARDY = ['carrot','pumpkin'];
export const SEASON_LEN = 28;
export const BED_COUNT = 12;
export const MOISTURE_NEED = 25;
export const QUALITY_MULT = { normal: 1, gold: 2, perfect: 3 };
export const CAN_LEVELS = [
  { name: 'Tin Can',    moisture: 30, reach: 1, cost: 0,   color: '#9aa5ad' },
  { name: 'Brass Can',  moisture: 45, reach: 3, cost: 60,  color: '#c9973f' },
  { name: 'Golden Can', moisture: 60, reach: 5, cost: 150, color: '#f2c230' },
];
export const SPRINKLER_COST = 150;
export const SCARECROW_COST = 40;
export const COMPOST_PER_FERTILIZER = 3;
export function seasonForDay(day) {
  for (const s of SEASONS) if (day >= s.days[0] && day <= s.days[1]) return s;
  return SEASONS[0];
}
export function inSeason(cropId, day) {
  return seasonForDay(day).fav.includes(cropId);
}
