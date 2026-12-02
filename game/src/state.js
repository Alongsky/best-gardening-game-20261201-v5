// Sunny Patch v5 — the whole game state: one plain object, built fresh each run.
import { BED_COUNT, CROP_ORDER } from './config.js';
export function newGame() {
  return {
    day: 1, coins: 40, xp: 0, level: 1, compost: 2, fertilizer: 0,
    seeds: { lettuce: 3, carrot: 2, tomato: 2, sunflower: 1, strawberry: 0, blueberry: 0, corn: 0, pumpkin: 1 },
    beds: Array.from({ length: BED_COUNT }, () => ({
      crop: null, growth: 0, moisture: 50, fertility: 3, lastFamily: null,
      composted: false, pest: false, wateredToday: false,
    })),
    basket: [], // { crop, quality }
    streak: 0, wateredTodayCount: 0, harvestedToday: 0,
    canLevel: 0, sprinkler: false, scarecrow: false,
    quest: null, questProgress: 0, questsDone: 0,
    visitor: null, visitorClicked: false,
    goal: null, goalProgress: 0,
    weather: 'sunny', particles: [], log: [],
    tool: 'seeds', handCrop: 'lettuce', over: false, won: false,
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0, earned: 0, goldHarvests: 0 },
  };
}
export function emptyBed() {
  return { crop: null, growth: 0, moisture: 50, fertility: 3, lastFamily: null, composted: false, pest: false, wateredToday: false };
}
export function cropCount(state, id) { return state.basket.filter(b => b.crop === id).length; }
export function basketValue(state, priceOf) {
  return state.basket.reduce((s, b) => s + priceOf(b.crop, b.quality), 0);
}
export function unlocked(state, id) {
  const c = CROP_ORDER.includes(id) ? id : null;
  if (!c) return false;
  return state.level >= ( { lettuce:1, strawberry:1, blueberry:3, carrot:1, tomato:1, sunflower:1, corn:2, pumpkin:1 } )[id];
}
