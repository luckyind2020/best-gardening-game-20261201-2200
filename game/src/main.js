// Sprout & Seasons — the front door: canvas setup, the frame loop, and
// the deterministic ?shot= mode the screenshots are taken from.

import { newWorld } from './world.js';
import { draw, W, H } from './render.js';
import { attachInput } from './input.js';
import { makeSfx } from './sound.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const world = newWorld(seed);
const sfx = makeSfx();
const ui = {
  time: 0,
  mouse: null,
  hoverPlot: -1,
  particles: [],
  titleCard: false,
  burst: null,
};

if (shotName) {
  // A screenshot render: stage the scene, paint one frame at a fixed
  // clock, and stop. The same world and the same painter as live play.
  const staged = stageShot(world, shotName);
  ui.titleCard = staged.titleCard;
  ui.time = 1200;
  canvas.width = W;
  canvas.height = H;
  draw(ctx, world, ui);
  document.title = `Sprout & Seasons — ${shotName}`;
  if (status) status.textContent = `Screenshot scene: ${shotName}.`;
} else {
  attachInput(canvas, world, ui, sfx);
  canvas.width = W;
  canvas.height = H;

  let last = performance.now();
  let announced = '';
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ui.time = now;
    for (const p of ui.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.life -= dt;
    }
    ui.particles = ui.particles.filter((p) => p.life > 0);
    draw(ctx, world, ui);
    if (world.lastEvent !== announced) {
      announced = world.lastEvent;
      if (status) status.textContent = announced;
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
