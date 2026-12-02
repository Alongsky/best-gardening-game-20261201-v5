// Sunny Patch v5 — every player action: plant, water, harvest, sell, end day.
import { CROPS, SEASON_LEN, SCARECROW_COST } from './config.js';
import { weatherForDay, weatherMoisture, heatwaveDay } from './weather.js';
import { visitorForDay } from './visitors.js';
import { qualityForHarvest } from './quality.js';
import { rotateOnHarvest } from './soil.js';
import { addCompost } from './compost.js';
import { sellPrice } from './market.js';
import { pestsForNight, pestDamage } from './pests.js';
import { addXp, goalForDay } from './progress.js';
import { questForDay, checkQuestDone } from './quests.js';
import { isRipe, overnightGrowth } from './plants.js';
import { waterReach, sprinklerWater } from './tools.js';
import { unlocked } from './state.js';
import { CAN_LEVELS } from './config.js';

export function log(state, msg) {
  state.log.unshift(msg);
  state.log = state.log.slice(0, 4);
}
function bumpQuest(state, kind, crop, n = 1) {
  const q = state.quest;
  if (!q) return;
  if (q.kind === kind && (!q.crop || q.crop === crop)) state.questProgress += n;
}
export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const id = state.handCrop;
  if (bed.crop) return 'That bed is already planted.';
  if (!unlocked(state, id)) return `${CROPS[id].name} unlocks at level ${CROPS[id].unlock}.`;
  if ((state.seeds[id] ?? 0) <= 0) return `No ${CROPS[id].name} seeds — buy more below.`;
  state.seeds[id] -= 1;
  bed.crop = id; bed.growth = 0; bed.composted = false;
  state.stats.planted += 1;
  bumpQuest(state, 'plant', id);
  return `Planted ${CROPS[id].name}!`;
}
export function buySeeds(state, id, n = 1) {
  const cost = CROPS[id].seedCost * n;
  if (!unlocked(state, id)) return `${CROPS[id].name} unlocks at level ${CROPS[id].unlock}.`;
  if (state.coins < cost) return `Need ${cost} coins for ${n} ${CROPS[id].name} seed${n > 1 ? 's' : ''}.`;
  state.coins -= cost;
  state.seeds[id] = (state.seeds[id] ?? 0) + n;
  return `Bought ${n} ${CROPS[id].name} seed${n > 1 ? 's' : ''}.`;
}
export function waterBed(state, bedIndex) {
  const indices = waterReach(state, bedIndex);
  const add = CAN_LEVELS[state.canLevel].moisture;
  let watered = 0;
  for (const i of indices) {
    const b = state.beds[i];
    const before = b.moisture;
    b.moisture = Math.min(100, b.moisture + add);
    if (b.moisture > before && !b.wateredToday) { b.wateredToday = true; state.wateredTodayCount += 1; watered += 1; }
  }
  if (!watered) return 'Already soaked!';
  state.stats.watered += watered;
  bumpQuest(state, 'water', null, watered);
  state.particles.push({ kind: 'drops', bed: bedIndex, t: 0 });
  return watered > 1 ? `Watered ${watered} beds!` : 'Watered!';
}
export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.crop) return 'Nothing to harvest here.';
  if (!isRipe(bed)) return `${CROPS[bed.crop].name} is not ripe yet (${Math.floor(bed.growth)}%).`;
  const cropId = bed.crop;
  const quality = qualityForHarvest(bed, state);
  state.basket.push({ crop: cropId, quality });
  rotateOnHarvest(bed, cropId);
  addCompost(state, 1);
  bed.crop = null; bed.growth = 0; bed.composted = false;
  state.stats.harvested += 1;
  state.harvestedToday += 1;
  if (quality !== 'normal') state.stats.goldHarvests += 1;
  if (state.goal && state.goal.crop === cropId) state.goalProgress += 1;
  bumpQuest(state, 'harvest', cropId);
  state.particles.push({ kind: 'sparkle', bed: bedIndex, t: 0 });
  const leveled = addXp(state, 10);
  const qname = quality === 'normal' ? '' : quality + ' ';
  return `Harvested a ${qname}${CROPS[cropId].name}! +10 XP${leveled ? ' — LEVEL UP! +20 coins' : ''}`;
}
export function sellOne(state, basketIndex) {
  const item = state.basket[basketIndex];
  if (!item) return 'Nothing to sell.';
  const price = sellPrice(item.crop, item.quality, state.day);
  state.basket.splice(basketIndex, 1);
  state.coins += price;
  state.stats.sold += 1;
  state.stats.earned += price;
  bumpQuest(state, 'earn', null, price);
  return `Sold ${CROPS[item.crop].name} for ${price} coins!`;
}
export function sellAll(state) {
  if (!state.basket.length) return 'Basket is empty.';
  let total = 0;
  for (const item of state.basket) total += sellPrice(item.crop, item.quality, state.day);
  const n = state.basket.length;
  state.basket = [];
  state.coins += total;
  state.stats.sold += n;
  state.stats.earned += total;
  bumpQuest(state, 'earn', null, total);
  return `Sold ${n} crops for ${total} coins!`;
}
export function buyScarecrow(state) {
  if (state.scarecrow) return 'Scarecrow already standing guard!';
  if (state.coins < SCARECROW_COST) return `Need ${SCARECROW_COST} coins for the scarecrow.`;
  state.coins -= SCARECROW_COST;
  state.scarecrow = true;
  return 'Scarecrow built! Birds will think twice.';
}
export function startDay(state) {
  state.weather = weatherForDay(state.day);
  state.visitor = visitorForDay(state.day);
  state.visitorClicked = false;
  state.goal = goalForDay(state);
  state.goalProgress = 0;
  state.quest = questForDay(state);
  state.questProgress = 0;
  state.wateredTodayCount = 0;
  state.harvestedToday = 0;
  const soak = weatherMoisture(state.weather);
  for (const b of state.beds) b.moisture = Math.min(100, b.moisture + soak);
  if (state.sprinkler) sprinklerWater(state);
}
export function endDay(state) {
  if (state.over) return 'Season over!';
  const pestHits = pestDamage(state);
  if (pestHits) log(state, `${pestHits} bed${pestHits > 1 ? 's' : ''} nibbled by pests overnight.`);
  if (state.visitor === 'bird' && !state.visitorClicked && !state.scarecrow) {
    const ripe = state.beds.map((b, i) => ({ b, i })).filter(x => isRipe(x.b));
    if (ripe.length) {
      log(state, `A bird stole your ripe ${CROPS[ripe[0].b.crop].name}!`);
      ripe[0].b.crop = null; ripe[0].b.growth = 0;
    }
  } else if (state.visitor === 'bird' && state.scarecrow) {
    state.coins += 2;
    log(state, 'Scarecrow scared the bird off! +2 coins.');
  }
  if (state.wateredTodayCount > 0) state.streak += 1;
  else state.streak = 0;
  if (state.goal && state.goalProgress >= state.goal.target) {
    state.coins += state.goal.reward;
    log(state, `Daily goal done! +${state.goal.reward} coins.`);
  }
  const questMsg = checkQuestDone(state);
  if (questMsg) log(state, questMsg);
  overnightGrowth(state);
  if (heatwaveDay(state.day)) {
    for (const b of state.beds) b.moisture = Math.max(0, b.moisture - 20);
    log(state, 'Heatwave! Soil dried out fast.');
  }
  pestsForNight(state);
  state.day += 1;
  if (state.day > SEASON_LEN) {
    state.over = true;
    state.won = state.stats.earned >= 150;
    return 'Season complete!';
  }
  startDay(state);
  return `Day ${state.day} — ${state.weather}.`;
}
