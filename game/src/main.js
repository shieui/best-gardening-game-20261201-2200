// Sunny Hollow Garden — bootstrap: canvas, game loop, and the ?shot= scenes.
import { CANVAS_H, CANVAS_W } from './config.js';
import { createGameState } from './state.js';
import { render } from './render.js';
import { handleClick, handleKey, handleMove } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = CANVAS_W * dpr;
  canvas.height = CANVAS_H * dpr;
  canvas.style.width = '100vw';
  canvas.style.height = '100vh';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? stageShot(shot) : createGameState((Math.random() * 1e9) | 0);
// Exposed for play-testing and screenshots; the game itself never reads it.
window.__garden = state;

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = toGameCoords(event);
  handleMove(state, p.x, p.y);
});
canvas.addEventListener('mouseleave', () => {
  state.mouse.inside = false;
  state.hoverPlot = -1;
});
canvas.addEventListener('click', (event) => {
  const p = toGameCoords(event);
  handleClick(state, p.x, p.y);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(state, event.key);
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  render(ctx, state, now, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
