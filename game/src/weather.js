// Sunny Patch v5 — deterministic daily weather; rain waters free, storms soak.
import { rngFor, pick } from './rng.js';
import { seasonForDay } from './config.js';
const TABLE = {
  Spring: ['sunny','sunny','cloudy','rain','sunny','rain','cloudy'],
  Summer: ['sunny','sunny','sunny','cloudy','rain','sunny','storm'],
  Autumn: ['cloudy','rain','sunny','rain','cloudy','rain','sunny'],
  Winter: ['snow','cloudy','snow','sunny','cloudy','snow','cloudy'],
};
export function weatherForDay(day) {
  const season = seasonForDay(day).name;
  const rng = rngFor('weather', day);
  return pick(rng, TABLE[season]);
}
export function weatherMoisture(weather) {
  return { sunny: 0, cloudy: 5, rain: 45, storm: 80, snow: 20 }[weather] ?? 0;
}
export function weatherIcon(w) {
  return { sunny: '☀', cloudy: '☁', rain: '☂', storm: '⚡', snow: '❄' }[w] ?? '☀';
}
export function weatherLabel(w) {
  return { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain', storm: 'Storm', snow: 'Snow' }[w] ?? w;
}
export function heatwaveDay(day) {
  // Summer heatwaves: soil dries twice as fast the next night.
  return seasonForDay(day).name === 'Summer' && rngFor('heat', day)() < 0.25;
}
