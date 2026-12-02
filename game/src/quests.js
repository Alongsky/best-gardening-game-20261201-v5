// Sunny Patch v5 — neighbour quests: a daily job from next door with a coin reward.
import { CROP_ORDER, CROPS } from './config.js';
import { rngFor, pick } from './rng.js';
const QUEST_KINDS = ['harvest', 'water', 'plant', 'earn'];
export function questForDay(state) {
  const rng = rngFor('quest', state.day);
  const kind = pick(rng, QUEST_KINDS);
  const crop = pick(rng, CROP_ORDER.filter(c => state.level >= CROPS[c].unlock));
  const n = 2 + Math.floor(rng() * 3); // 2..4
  if (kind === 'harvest') return { kind, crop, target: n, text: `Harvest ${n} ${CROPS[crop].name}`, reward: 12 + n * 4 };
  if (kind === 'water') { const t = 4 + Math.floor(rng() * 3); return { kind, crop: null, target: t, text: `Water ${t} beds`, reward: 14 }; }
  if (kind === 'plant') return { kind, crop, target: n, text: `Plant ${n} ${CROPS[crop].name}`, reward: 10 + n * 3 };
  return { kind, crop: null, target: 30, text: 'Earn 30 coins today', reward: 15 };
}
export function questProgressText(state) {
  const q = state.quest;
  if (!q) return '';
  return `${q.text} — ${Math.min(state.questProgress, q.target)}/${q.target}`;
}
export function checkQuestDone(state) {
  const q = state.quest;
  if (!q || state.questProgress < q.target) return null;
  state.coins += q.reward;
  state.xp += 10;
  state.questsDone += 1;
  const msg = `Quest done! +${q.reward} coins, +10 XP.`;
  state.quest = null;
  return msg;
}
