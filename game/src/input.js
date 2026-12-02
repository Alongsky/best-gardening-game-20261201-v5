// Sunny Patch v5 — mouse + keyboard: clicks hit beds, panels and buttons.
import { CROP_ORDER, CROPS } from './config.js';
import { plantSeed, waterBed, harvestBed, sellOne, sellAll, endDay, buySeeds, buyScarecrow, log } from './actions.js';
import { applyVisitorClick } from './visitors.js';
import { squashPest } from './pests.js';
import { makeFertilizer, applyFertilizer } from './compost.js';
import { buyCanUpgrade, buySprinkler } from './tools.js';
import { hitTest } from './render.js';
import { isRipe } from './plants.js';

export function handleClick(state, x, y) {
  if (state.over) return;
  const hit = hitTest(state, x, y);
  if (!hit) return;
  let msg = null;
  if (hit.kind === 'endDay') { msg = endDay(state); }
  else if (hit.kind === 'seed') {
    if (hit.buy) msg = buySeeds(state, hit.id, 1);
    else { state.handCrop = hit.id; state.tool = 'seeds'; msg = `${CROPS[hit.id].name} seeds in hand.`; }
  }
  else if (hit.kind === 'bed') {
    const bed = state.beds[hit.index];
    if (bed.pest) { msg = squashPest(state, hit.index); }
    else if (state.tool === 'fertilizer') { msg = applyFertilizer(state, hit.index); state.tool = 'seeds'; }
    else if (isRipe(bed)) { msg = harvestBed(state, hit.index); }
    else if (state.tool === 'can') { msg = waterBed(state, hit.index); }
    else if (bed.crop) { msg = `${CROPS[bed.crop].name} is ${Math.floor(bed.growth)}% grown — water it!`; }
    else { msg = plantSeed(state, hit.index); }
  }
  else if (hit.kind === 'sellOne') { msg = sellOne(state, hit.index); }
  else if (hit.kind === 'sellAll') { msg = sellAll(state); }
  else if (hit.kind === 'upgradeCan') { msg = buyCanUpgrade(state); }
  else if (hit.kind === 'buySprinkler') { msg = buySprinkler(state); }
  else if (hit.kind === 'makeFertilizer') { msg = makeFertilizer(state); }
  else if (hit.kind === 'buyScarecrow') { msg = buyScarecrow(state); }
  else if (hit.kind === 'visitor') { msg = applyVisitorClick(state); }
  if (msg) { state.message = msg; log(state, msg); }
}
export function handleKey(state, key) {
  if (key === 'r' || key === 'R') { if (state.over) return 'restart'; return null; }
  if (state.over) return null;
  if (key === ' ') { state.message = endDay(state); log(state, state.message); return null; }
  if (key === 'w' || key === 'W') { state.tool = state.tool === 'can' ? 'seeds' : 'can'; state.message = state.tool === 'can' ? 'Watering can in hand — click beds to water.' : 'Seeds in hand.'; return null; }
  if (key === 'f' || key === 'F') { state.tool = state.tool === 'fertilizer' ? 'seeds' : 'fertilizer'; state.message = state.tool === 'fertilizer' ? 'Fertiliser in hand — click a planted bed.' : 'Seeds in hand.'; return null; }
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 8) {
    const id = CROP_ORDER[n - 1];
    state.handCrop = id; state.tool = 'seeds';
    state.message = `${CROPS[id].name} seeds in hand.`;
  }
  return null;
}
