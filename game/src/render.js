// Sunny Patch v5 — all drawing: garden, beds, plants, panels, calendar, can.
import { CROPS, CROP_ORDER, SEASONS, seasonForDay, CAN_LEVELS, inSeason } from './config.js';
import { stageOf, isRipe } from './plants.js';
import { starsLabel } from './soil.js';
import { weatherIcon, weatherLabel, weatherForDay } from './weather.js';
import { favouriteCrop, sellPrice, marketRows } from './market.js';
import { visitorIcon, visitorLabel } from './visitors.js';
import { qualityStar, qualityName, qualityColor } from './quality.js';
import { canInfo, nextCanCost } from './tools.js';
import { goalText, xpForLevel } from './progress.js';
import { questProgressText } from './quests.js';
import { COMPOST_PER_FERTILIZER } from './config.js';

export const W = 1280, H = 720;
export function bedRect(i) {
  const col = i % 4, row = Math.floor(i / 4);
  return { x: 16 + col * 196, y: 60 + row * 182, w: 184, h: 170 };
}
export function layout() {
  return {
    topBar: { x: 0, y: 0, w: 1280, h: 52 },
    endDay: { x: 1140, y: 8, w: 124, h: 36 },
    seeds: { x: 816, y: 60, w: 448, h: 132 },
    basket: { x: 816, y: 200, w: 448, h: 128 },
    market: { x: 816, y: 336, w: 448, h: 132 },
    shop: { x: 816, y: 476, w: 448, h: 144 },
    calendar: { x: 16, y: 632, w: 1248, h: 80 },
    visitor: { x: 700, y: 8, w: 120, h: 36 },
  };
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#b9a06a'; ctx.lineWidth = 1; ctx.stroke();
  ctx.fillStyle = '#4a3b28'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(title, x + 10, y + 18);
}
function drawPlant(ctx, bed, cx, cy, scale) {
  const crop = CROPS[bed.crop];
  const stage = stageOf(bed);
  const s = scale * (0.5 + stage * 0.22);
  ctx.save();
  ctx.translate(cx, cy);
  // stem
  ctx.strokeStyle = '#3f7d2c'; ctx.lineWidth = 3 * scale;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26 * s); ctx.stroke();
  // leaves
  ctx.fillStyle = crop.color;
  for (const [dx, dy, r] of [[-14, -8, 9], [14, -10, 9], [0, -20, 10]]) {
    ctx.beginPath(); ctx.ellipse(dx * s, dy * s, r * s, r * 0.6 * s, dx > 0 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.fill();
  }
  if (stage >= 3) {
    // buds / flowers
    ctx.fillStyle = stage >= 4 ? crop.fruit : '#fff8d0';
    for (const [dx, dy] of [[-10, -26], [10, -26], [0, -32]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, (stage >= 4 ? 7 : 4.5) * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (stage >= 4) {
    // fruit
    ctx.fillStyle = crop.fruit;
    const n = bed.crop === 'pumpkin' ? 1 : 3;
    for (let i = 0; i < n; i++) {
      const dx = (i - 1) * 16 * s, dy = -14 * s - (i % 2) * 8 * s;
      ctx.beginPath(); ctx.arc(dx, dy, (bed.crop === 'pumpkin' ? 13 : 7) * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}
export function drawWateringCan(ctx, x, y, scale, color) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = color;
  rr(ctx, -16, -12, 30, 24, 5); ctx.fill(); // body
  ctx.fillStyle = '#7a5c2e';
  ctx.fillRect(14, -8, 16, 5); // spout
  ctx.beginPath(); ctx.moveTo(30, -8); ctx.lineTo(38, -14); ctx.lineTo(38, -2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-16, 0, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); // handle
  ctx.fillStyle = '#4db2ff';
  for (const dx of [40, 44, 48]) { ctx.beginPath(); ctx.arc(dx, -18, 2, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}
function drawBed(ctx, state, i) {
  const bed = state.beds[i];
  const r = bedRect(i);
  ctx.fillStyle = '#8a5a33';
  rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.fill();
  ctx.fillStyle = '#6f4525';
  rr(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 9); ctx.fill();
  if (isRipe(bed)) { ctx.strokeStyle = '#ffd94a'; ctx.lineWidth = 4; rr(ctx, r.x, r.y, r.w, r.h, 12); ctx.stroke(); }
  if (bed.crop) {
    drawPlant(ctx, bed, r.x + r.w / 2, r.y + r.h - 52, 1.15);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(CROPS[bed.crop].name, r.x + 10, r.y + 18);
    if (isRipe(bed)) {
      ctx.fillStyle = '#ffd94a'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('RIPE — click to harvest!', r.x + 10, r.y + 36);
    } else {
      ctx.fillStyle = '#ffe9b0'; ctx.font = '12px sans-serif';
      const tag = inSeason(bed.crop, state.day) ? ' · in season!' : '';
      ctx.fillText(`${Math.floor(bed.growth)}% grown${tag}`, r.x + 10, r.y + 36);
    }
  } else {
    ctx.fillStyle = '#d9b98a'; ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Empty bed', r.x + r.w / 2, r.y + r.h / 2 - 6);
    ctx.font = '11px sans-serif';
    ctx.fillText('pick a seed, then click', r.x + r.w / 2, r.y + r.h / 2 + 12);
    ctx.textAlign = 'left';
  }
  // moisture bar
  ctx.fillStyle = '#3a2a18'; ctx.fillRect(r.x + 10, r.y + r.h - 34, r.w - 20, 8);
  ctx.fillStyle = bed.moisture < 25 ? '#e05a3a' : '#4db2ff';
  ctx.fillRect(r.x + 10, r.y + r.h - 34, (r.w - 20) * bed.moisture / 100, 8);
  ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif';
  ctx.fillText(`water ${Math.round(bed.moisture)}%`, r.x + 10, r.y + r.h - 38);
  // fertility stars
  ctx.fillStyle = '#ffd94a'; ctx.font = '12px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(starsLabel(bed.fertility), r.x + r.w - 10, r.y + r.h - 38);
  ctx.textAlign = 'left';
  if (bed.pest) {
    ctx.fillStyle = '#e05a3a'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText('PEST!', r.x + r.w - 52, r.y + 18);
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath(); ctx.arc(r.x + r.w - 24, r.y + 46, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '8px sans-serif'; ctx.fillText('x', r.x + r.w - 27, r.y + 49);
  }
}
function drawTopBar(ctx, state) {
  const L = layout();
  ctx.fillStyle = '#3f6d2e'; ctx.fillRect(0, 0, 1280, 52);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('Sunny Patch', 16, 33);
  const season = seasonForDay(state.day);
  ctx.font = '15px sans-serif';
  ctx.fillText(`Day ${state.day}/28 · ${season.name} ${weatherIcon(state.weather)} ${weatherLabel(state.weather)}`, 170, 32);
  ctx.fillText(`Coins ${state.coins}`, 470, 32);
  ctx.fillText(`Lv ${state.level}  XP ${state.xp}/${xpForLevel(state.level)}`, 580, 32);
  ctx.fillStyle = '#ffd94a';
  ctx.fillText(`Streak ${state.streak}d`, 700, 32);
  ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif';
  ctx.fillText(goalText(state), 800, 32);
  ctx.fillStyle = '#ffd94a'; rr(ctx, L.endDay.x, L.endDay.y, L.endDay.w, L.endDay.h, 8); ctx.fill();
  ctx.fillStyle = '#4a3b28'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'SEASON DONE' : 'END DAY ⏎', L.endDay.x + 62, L.endDay.y + 23);
  ctx.textAlign = 'left';
}
function drawSeedsPanel(ctx, state) {
  const L = layout().seeds;
  panel(ctx, L.x, L.y, L.w, L.h, 'Seed packets — click one, then a bed (keys 1–8)');
  let x = L.x + 10, y = L.y + 30;
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    const locked = state.level < c.unlock;
    const sel = state.handCrop === id && state.tool === 'seeds';
    ctx.fillStyle = sel ? '#ffe9a8' : '#f3ead2';
    rr(ctx, x, y, 100, 44, 7); ctx.fill();
    ctx.strokeStyle = sel ? '#e0a800' : '#c9b98a'; ctx.lineWidth = sel ? 2 : 1; ctx.stroke();
    ctx.fillStyle = c.color; ctx.beginPath(); ctx.arc(x + 14, y + 16, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a3b28'; ctx.font = 'bold 11px sans-serif';
    ctx.fillText(locked ? `${c.name} Lv${c.unlock}` : c.name, x + 26, y + 14);
    ctx.font = '10px sans-serif'; ctx.fillStyle = '#6b5a3e';
    ctx.fillText(locked ? 'locked' : `have ${state.seeds[id] ?? 0} · ${c.seedCost}c`, x + 26, y + 30);
    ctx.fillText('+buy', x + 78, y + 30);
    x += 106;
    if (x + 100 > L.x + L.w) { x = L.x + 10; y += 50; }
  }
}
function drawBasketPanel(ctx, state) {
  const L = layout().basket;
  panel(ctx, L.x, L.y, L.w, L.h, 'Harvest basket — click a row to sell it');
  if (!state.basket.length) {
    ctx.fillStyle = '#8a7a5a'; ctx.font = '12px sans-serif';
    ctx.fillText('Empty — harvest ripe beds to fill it.', L.x + 10, L.y + 44);
  }
  const shown = state.basket.slice(0, 4);
  shown.forEach((item, i) => {
    const y = L.y + 30 + i * 20;
    const price = sellPrice(item.crop, item.quality, state.day);
    ctx.fillStyle = qualityColor(item.quality); ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${qualityStar(item.quality)} ${CROPS[item.crop].name} (${qualityName(item.quality)})`, L.x + 10, y + 10);
    ctx.fillStyle = '#4a3b28'; ctx.textAlign = 'right';
    ctx.fillText(`${price} coins`, L.x + L.w - 10, y + 10);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#2e7d32'; rr(ctx, L.x + 10, L.y + L.h - 26, 110, 20, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif';
  ctx.fillText('SELL ALL', L.x + 65, L.y + L.h - 12);
  ctx.fillStyle = '#4a3b28'; ctx.textAlign = 'right';
  ctx.fillText(state.basket.length > 4 ? `+${state.basket.length - 4} more…` : `${state.basket.length} item${state.basket.length === 1 ? '' : 's'}`, L.x + L.w - 10, L.y + L.h - 12);
  ctx.textAlign = 'left';
}
function drawMarketPanel(ctx, state) {
  const L = layout().market;
  const fav = favouriteCrop(state.day);
  panel(ctx, L.x, L.y, L.w, L.h, `Market — today’s favourite: ${CROPS[fav].name} pays ×2!`);
  const rows = marketRows(state.day);
  let x = L.x + 10, y = L.y + 30;
  rows.forEach((r, i) => {
    ctx.fillStyle = r.fav ? '#ffe9a8' : '#f3ead2';
    rr(ctx, x, y, 100, 22, 5); ctx.fill();
    ctx.fillStyle = '#4a3b28'; ctx.font = '11px sans-serif';
    ctx.fillText(`${r.fav ? '★ ' : ''}${CROPS[r.id].name} ${r.price}c`, x + 6, y + 15);
    x += 106;
    if (i === 3) { x = L.x + 10; y += 28; }
  });
  ctx.fillStyle = '#6b5a3e'; ctx.font = '11px sans-serif';
  ctx.fillText('Prices change every morning. Gold crops sell ×2, Perfect ×3.', L.x + 10, L.y + L.h - 8);
}
function drawShopPanel(ctx, state) {
  const L = layout().shop;
  panel(ctx, L.x, L.y, L.w, L.h, 'Shop & quests');
  const q = state.quest;
  ctx.fillStyle = '#4a3b28'; ctx.font = 'bold 12px sans-serif';
  ctx.fillText(q ? `Quest: ${questProgressText(state)}  (+${q.reward}c)` : 'No quest today', L.x + 10, L.y + 34);
  ctx.font = '12px sans-serif';
  const can = canInfo(state), next = nextCanCost(state);
  ctx.fillText(`Can: ${can.name} (waters ${can.reach})`, L.x + 10, L.y + 56);
  ctx.fillStyle = next === null ? '#9a9a9a' : '#2e7d32';
  rr(ctx, L.x + 260, L.y + 42, 178, 22, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(next === null ? 'CAN MAXED' : `UPGRADE CAN — ${next}c`, L.x + 349, L.y + 57);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3b28'; ctx.font = '12px sans-serif';
  ctx.fillText(state.sprinkler ? 'Sprinkler: installed ✓' : `Sprinkler: auto-waters all beds — 150c`, L.x + 10, L.y + 82);
  ctx.fillStyle = state.sprinkler ? '#9a9a9a' : '#2e7d32';
  rr(ctx, L.x + 260, L.y + 68, 178, 22, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(state.sprinkler ? 'INSTALLED' : 'BUY SPRINKLER — 150c', L.x + 349, L.y + 83);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#4a3b28'; ctx.font = '12px sans-serif';
  ctx.fillText(`Compost ${state.compost} · Fertiliser ${state.fertilizer}  ${state.scarecrow ? '· Scarecrow guarding ✓' : '· Scarecrow 40c'}`, L.x + 10, L.y + 108);
  ctx.fillStyle = '#8a5a33'; rr(ctx, L.x + 10, L.y + 116, 200, 20, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`MAKE FERTILISER (${COMPOST_PER_FERTILIZER} compost)`, L.x + 110, L.y + 130);
  ctx.fillStyle = '#8a5a33'; rr(ctx, L.x + 220, L.y + 116, 218, 20, 6); ctx.fill();
  ctx.fillText(state.scarecrow ? 'SCARECROW STANDING' : 'BUY SCARECROW — 40c', L.x + 329, L.y + 130);
  ctx.textAlign = 'left';
}
function drawCalendar(ctx, state) {
  const L = layout().calendar;
  panel(ctx, L.x, L.y, L.w, L.h, 'Season calendar — 28 days');
  const cw = (L.w - 20) / 28;
  for (let d = 1; d <= 28; d++) {
    const x = L.x + 10 + (d - 1) * cw;
    const season = seasonForDay(d);
    ctx.fillStyle = d === state.day ? '#ffd94a' : season.name === 'Spring' ? '#cfe8b0' : season.name === 'Summer' ? '#ffe9a8' : season.name === 'Autumn' ? '#f2c98a' : '#dfe9f5';
    rr(ctx, x + 1, L.y + 26, cw - 2, 44, 4); ctx.fill();
    ctx.fillStyle = '#4a3b28'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cw / 2, L.y + 42);
    ctx.font = '11px sans-serif';
    ctx.fillText(weatherIcon(weatherForDay(d)), x + cw / 2, L.y + 58);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = '#4a3b28'; ctx.font = '11px sans-serif';
  ctx.fillText('Spring 1–7 · Summer 8–14 · Autumn 15–21 · Winter 22–28 — only hardy crops grow in winter', L.x + 10, L.y + 76);
}
function drawWeatherFx(ctx, state, t) {
  if (state.weather === 'rain' || state.weather === 'storm') {
    ctx.strokeStyle = 'rgba(80,140,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + t * 3) % 1280, y = (i * 53 + t * 9) % 620;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 14); ctx.stroke();
    }
  }
  if (state.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 89 + t) % 1280, y = (i * 61 + t * 2) % 620;
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const r = bedRect(p.bed);
    if (p.kind === 'drops') {
      ctx.fillStyle = '#4db2ff';
      for (let i = 0; i < 6; i++) ctx.fillRect(r.x + 30 + i * 24, r.y + 20 + p.t * 2, 4, 10);
    } else {
      ctx.fillStyle = '#ffd94a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(r.x + 30 + i * 30, r.y + 40 + Math.sin(p.t / 5 + i) * 6, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
}
export function draw(ctx, state, mouse, t) {
  const season = seasonForDay(state.day);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, season.sky[0]); grad.addColorStop(1, season.sky[1]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = season.grass; ctx.fillRect(0, 52, 1280, 580);
  drawTopBar(ctx, state);
  for (let i = 0; i < 12; i++) drawBed(ctx, state, i);
  // Scarecrow status is shown in the shop panel; no garden figure, so
  // nothing clips the log strip or the bottom bed row.
  if (state.visitor && !state.visitorClicked) {
    // Visitor callout lives in the log strip (bottom of the garden), never
    // overlapping a bed: see the log line drawn below.
  }
  drawSeedsPanel(ctx, state);
  drawBasketPanel(ctx, state);
  drawMarketPanel(ctx, state);
  drawShopPanel(ctx, state);
  drawCalendar(ctx, state);
  drawWeatherFx(ctx, state, t);
  drawParticles(ctx, state);
  if (state.tool === 'can' && mouse) {
    drawWateringCan(ctx, mouse.x, mouse.y, 1.4, canInfo(state).color);
    ctx.fillStyle = '#4a3b28'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(`${canInfo(state).name} in hand`, mouse.x + 30, mouse.y - 20);
  }
  if (state.tool === 'seeds' && mouse) {
    ctx.fillStyle = '#fff'; rr(ctx, mouse.x + 12, mouse.y - 24, 150, 20, 6); ctx.fill();
    ctx.fillStyle = '#4a3b28'; ctx.font = '12px sans-serif';
    ctx.fillText(`${CROPS[state.handCrop].name} seeds in hand`, mouse.x + 18, mouse.y - 10);
  }
  if (state.log.length || (state.visitor && !state.visitorClicked)) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr(ctx, 16, 596, 780, 26, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif';
    ctx.fillText(state.visitor && !state.visitorClicked ? `${state.visitor === 'bee' ? 'Bee' : state.visitor === 'ladybug' ? 'Ladybug' : 'Bird'} visiting — click this strip to greet!` : state.log[0], 28, 614);
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(state.won ? 'Harvest Festival! You earned ' + state.stats.earned + ' coins!' : 'Season complete!', 640, 330);
    ctx.font = '18px sans-serif';
    ctx.fillText(`Planted ${state.stats.planted} · watered ${state.stats.watered} · harvested ${state.stats.harvested} · gold harvests ${state.stats.goldHarvests} · quests done ${state.questsDone}`, 640, 370);
    ctx.fillText('Press R to play again', 640, 400);
    ctx.textAlign = 'left';
  }
}
export function hitTest(state, x, y) {
  const L = layout();
  if (x >= L.endDay.x && x <= L.endDay.x + L.endDay.w && y >= L.endDay.y && y <= L.endDay.y + L.endDay.h) return { kind: 'endDay' };
  for (let i = 0; i < 12; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { kind: 'bed', index: i };
  }
  // seed packets
  let sx = L.seeds.x + 10, sy = L.seeds.y + 30;
  for (const id of CROP_ORDER) {
    if (x >= sx && x <= sx + 100 && y >= sy && y <= sy + 44) return { kind: 'seed', id, buy: x > sx + 72 };
    sx += 106;
    if (sx + 100 > L.seeds.x + L.seeds.w) { sx = L.seeds.x + 10; sy += 50; }
  }
  // basket rows + sell all
  if (x >= L.basket.x + 10 && x <= L.basket.x + 120 && y >= L.basket.y + L.basket.h - 26 && y <= L.basket.y + L.basket.h - 6) return { kind: 'sellAll' };
  for (let i = 0; i < Math.min(4, state.basket.length); i++) {
    const by = L.basket.y + 30 + i * 20;
    if (x >= L.basket.x && x <= L.basket.x + L.basket.w && y >= by && y <= by + 20) return { kind: 'sellOne', index: i };
  }
  // shop buttons
  if (x >= L.shop.x + 260 && x <= L.shop.x + 438 && y >= L.shop.y + 42 && y <= L.shop.y + 64) return { kind: 'upgradeCan' };
  if (x >= L.shop.x + 260 && x <= L.shop.x + 438 && y >= L.shop.y + 68 && y <= L.shop.y + 90) return { kind: 'buySprinkler' };
  if (x >= L.shop.x + 10 && x <= L.shop.x + 210 && y >= L.shop.y + 116 && y <= L.shop.y + 136) return { kind: 'makeFertilizer' };
  if (x >= L.shop.x + 220 && x <= L.shop.x + 438 && y >= L.shop.y + 116 && y <= L.shop.y + 136) return { kind: 'buyScarecrow' };
  // visitor banner
  if (state.visitor && !state.visitorClicked && x >= 16 && x <= 796 && y >= 596 && y <= 622) return { kind: 'visitor' };
  return null;
}
