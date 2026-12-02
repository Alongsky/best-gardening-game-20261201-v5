// Sunny Patch v5 — boot: canvas, loop, mouse + keys, screenshot scenes.
import { newGame } from './state.js';
import { startDay } from './actions.js';
import { draw, W, H } from './render.js';
import { handleClick, handleKey } from './input.js';
import { sceneFor } from './scenes.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  // Frameless capture mode: the canvas alone fills the 1280x720 viewport.
  document.querySelector('.toolbar').style.display = 'none';
  document.querySelector('.about').style.display = 'none';
  document.querySelector('main').style.padding = '0';
  canvas.style.width = '1280px';
  canvas.style.height = '720px';
}
let state = shot ? sceneFor(shot) : newGame();
if (!shot) startDay(state);
const mouse = { x: 640, y: 360 };
let t = 0;
function frame() {
  t += 1;
  for (const p of state.particles) p.t += 1;
  state.particles = state.particles.filter(p => p.t < 30);
  draw(ctx, state, mouse, t);
  requestAnimationFrame(frame);
}
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = (e.clientX - r.left) * (W / r.width);
  mouse.y = (e.clientY - r.top) * (H / r.height);
});
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * (W / r.width);
  const y = (e.clientY - r.top) * (H / r.height);
  handleClick(state, x, y);
});
window.addEventListener('keydown', (e) => {
  if (e.key === ' ' ) e.preventDefault();
  const r = handleKey(state, e.key);
  if (r === 'restart') { state = newGame(); startDay(state); }
});
document.getElementById('canBtn').addEventListener('click', () => {
  state.tool = 'can';
  state.message = 'Watering can in hand — click beds to water.';
});
document.getElementById('seedBtn').addEventListener('click', () => {
  state.tool = 'seeds';
  state.message = 'Seeds in hand — pick a packet, then a bed.';
});
requestAnimationFrame(frame);
