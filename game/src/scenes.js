// Sunny Patch v5 — screenshot scenes: deterministic staged gardens per shot.
import { newGame } from './state.js';
import { startDay } from './actions.js';
import { CROPS } from './config.js';

function setBed(state, i, crop, growth, moisture, fertility = 3) {
  const b = state.beds[i];
  b.crop = crop; b.growth = growth; b.moisture = moisture; b.fertility = fertility;
  b.lastFamily = crop ? CROPS[crop].family : null;
}
export function sceneFor(shot) {
  const s = newGame();
  if (shot === 'grow') {
    s.day = 11; s.coins = 86; s.xp = 25; s.level = 2; s.streak = 4; s.compost = 4; s.fertilizer = 1;
    s.canLevel = 1;
    setBed(s, 0, 'lettuce', 100, 60); setBed(s, 1, 'lettuce', 55, 70);
    setBed(s, 2, 'carrot', 30, 45); setBed(s, 3, 'tomato', 10, 80, 2);
    setBed(s, 4, 'tomato', 78, 30); setBed(s, 5, 'sunflower', 100, 55);
    setBed(s, 6, 'corn', 45, 65); setBed(s, 7, 'corn', 88, 40);
    setBed(s, 8, 'pumpkin', 62, 35, 2); setBed(s, 9, 'strawberry', 100, 50);
    setBed(s, 10, 'lettuce', 15, 90); setBed(s, 11, 'carrot', 100, 25);
    s.beds[4].pest = true;
    s.basket = [{ crop: 'lettuce', quality: 'gold' }, { crop: 'lettuce', quality: 'normal' }, { crop: 'tomato', quality: 'normal' }, { crop: 'tomato', quality: 'perfect' }];
    s.tool = 'can'; s.handCrop = 'tomato';
    s.message = 'Watering can in hand — click a dry bed!';
  } else if (shot === 'plant') {
    s.day = 2; s.coins = 34; s.xp = 10; s.level = 1; s.streak = 1;
    setBed(s, 0, 'tomato', 12, 75); setBed(s, 1, 'lettuce', 40, 80);
    setBed(s, 2, 'carrot', 25, 70);
    s.tool = 'seeds'; s.handCrop = 'tomato';
    s.seeds = { lettuce: 3, carrot: 2, tomato: 4, sunflower: 1, strawberry: 0, blueberry: 0, corn: 0, pumpkin: 1 };
    s.message = 'Tomato seeds in hand — click an empty bed to plant!';
  } else if (shot === 'harvest') {
    s.day = 12; s.coins = 142; s.xp = 35; s.level = 3; s.streak = 6; s.compost = 7; s.fertilizer = 2;
    s.canLevel = 2; s.sprinkler = true; s.scarecrow = true;
    const crops = ['lettuce', 'tomato', 'corn', 'pumpkin', 'sunflower', 'carrot', 'strawberry', 'blueberry', 'lettuce', 'tomato', 'corn', 'pumpkin'];
    crops.forEach((c, i) => setBed(s, i, c, 100, 70));
    s.basket = [
      { crop: 'lettuce', quality: 'gold' }, { crop: 'tomato', quality: 'perfect' },
      { crop: 'corn', quality: 'gold' }, { crop: 'pumpkin', quality: 'normal' },
      { crop: 'sunflower', quality: 'gold' }, { crop: 'carrot', quality: 'normal' },
    ];
    s.tool = 'seeds'; s.handCrop = 'corn';
    s.message = 'Everything is ripe! Click a bed to harvest — Gold sells ×2, Perfect ×3.';
  } else { // autumn rain
    s.day = 20; s.coins = 64; s.xp = 30; s.level = 2; s.streak = 3; s.compost = 3;
    setBed(s, 0, 'pumpkin', 82, 95); setBed(s, 1, 'pumpkin', 100, 92);
    setBed(s, 2, 'strawberry', 70, 98); setBed(s, 3, 'strawberry', 45, 90);
    setBed(s, 4, 'carrot', 100, 88); setBed(s, 5, 'pumpkin', 55, 96, 2);
    setBed(s, 6, 'lettuce', 30, 94); setBed(s, 7, 'carrot', 60, 91);
    s.beds[1].pest = true;
    s.basket = [{ crop: 'pumpkin', quality: 'gold' }, { crop: 'carrot', quality: 'normal' }];
    s.tool = 'can'; s.handCrop = 'pumpkin';
    s.message = 'Autumn rain soaked the soil — no watering needed today!';
  }
  startDay(s);
  if (shot === 'autumn') s.weather = 'rain'; // the autumn shot is a rainy day
  // Re-assert the staged day/weather: startDay recomputes from s.day, which we set above.
  return s;
}
