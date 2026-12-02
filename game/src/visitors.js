// Sunny Patch v5 — garden visitors: a bee pollinates, a ladybug eats pests,
// a bird steals ripe crops unless the scarecrow stands guard.
import { rngFor, pick } from './rng.js';
export function visitorForDay(day) {
  const rng = rngFor('visitor', day);
  const roll = rng();
  if (roll < 0.35) return 'bee';
  if (roll < 0.6) return 'ladybug';
  if (roll < 0.8) return 'bird';
  return null;
}
export function visitorLabel(v) {
  return { bee: 'Bee — click it to pollinate a bed (+12 growth)!', ladybug: 'Ladybug — click it to eat every pest!', bird: 'Bird! It will steal a ripe crop tonight…' }[v] ?? '';
}
export function visitorIcon(v) { return { bee: '🐝', ladybug: '🐞', bird: '🐦' }[v] ?? ''; }
export function applyVisitorClick(state) {
  if (!state.visitor || state.visitorClicked) return 'No visitor to greet.';
  state.visitorClicked = true;
  if (state.visitor === 'bee') {
    const planted = state.beds.map((b, i) => ({ b, i })).filter(x => x.b.crop);
    if (!planted.length) return 'The bee found no flowers yet.';
    const t = pick(rngFor('bee', state.day), planted);
    t.b.growth = Math.min(100, t.b.growth + 12);
    return 'Bee pollinated a bed! +12 growth.';
  }
  if (state.visitor === 'ladybug') {
    let n = 0;
    for (const b of state.beds) if (b.pest) { b.pest = false; n++; }
    return n ? `Ladybug ate ${n} pest${n > 1 ? 's' : ''}!` : 'No pests for the ladybug.';
  }
  return 'You shooed the bird away — nothing stolen today!';
}
