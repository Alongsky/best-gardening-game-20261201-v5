// Sunny Patch v5 — XP, levels and the daily harvest goal.
import { CROP_ORDER, CROPS } from './config.js';
import { rngFor, pick } from './rng.js';
export function xpForLevel(level) { return level * 40; }
export function addXp(state, n) {
  state.xp += n;
  let leveled = false;
  while (state.xp >= xpForLevel(state.level)) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    state.coins += 20;
    leveled = true;
  }
  return leveled;
}
export function goalForDay(state) {
  const rng = rngFor('goal', state.day);
  const unlockedCrops = CROP_ORDER.filter(c => state.level >= CROPS[c].unlock);
  const crop = pick(rng, unlockedCrops);
  const target = 2 + Math.floor(rng() * 2);
  return { crop, target, reward: 10 + target * 5 };
}
export function goalText(state) {
  const g = state.goal;
  if (!g) return '';
  return `Goal: harvest ${Math.min(state.goalProgress, g.target)}/${g.target} ${CROPS[g.crop].name} (+${g.reward} coins)`;
}
