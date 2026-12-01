// Sprout & Seasons — mouse and keyboard: every click lands on a bed, a
// shop row, a tool, or a button, and the keys mirror the same actions.

import { CROPS, CROP_ORDER, TOOLS } from './config.js';
import { layout } from './render.js';
import {
  plant, useOnPlot, buySeed, buyTool, sellAll, endDay, unlockPlots, log,
} from './world.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, world, ui, sfx) {
  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    };
  }

  function burst(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
      ui.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 90 - 20,
        r: 2 + Math.random() * 3,
        color,
        life: 0.7,
        max: 0.7,
      });
    }
  }
  ui.burst = burst;

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    ui.mouse = p;
    const L = layout(world);
    ui.hoverPlot = -1;
    for (const r of L.plots) {
      if (inside(p.x, p.y, r)) { ui.hoverPlot = r.index; break; }
    }
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    const L = layout(world);
    // Shop rows first: buying a seed also selects it.
    for (const r of L.shop) {
      if (inside(p.x, p.y, r)) {
        const crop = CROPS[r.key];
        if (crop.level > world.level) {
          log(world, `${crop.name} unlocks at level ${crop.level}.`);
          return;
        }
        if ((world.seeds[r.key] || 0) > 0 && world.selectedSeed === r.key) {
          // Already holding some: a second click buys one more.
          buySeed(world, r.key);
        } else if (buySeed(world, r.key)) {
          world.selectedSeed = r.key;
        } else if ((world.seeds[r.key] || 0) > 0) {
          world.selectedSeed = r.key;
          log(world, `Holding ${crop.name} seeds — click a bed to plant.`);
        }
        sfx.click();
        return;
      }
    }
    for (const r of L.tools) {
      if (inside(p.x, p.y, r)) {
        if (!world.toolsOwned[r.key]) {
          if (buyTool(world, r.key)) sfx.buy();
        } else {
          world.selectedTool = r.key;
          if (r.key === 'can' || r.key === 'bigcan') {
            log(world, `Picked up the ${TOOLS[r.key].name}. Click a bed to water.`);
          } else {
            log(world, `Picked up the ${TOOLS[r.key].name}. Click a bed to use it.`);
          }
        }
        sfx.click();
        return;
      }
    }
    if (inside(p.x, p.y, L.endDay)) {
      endDay(world);
      sfx.day();
      return;
    }
    if (inside(p.x, p.y, L.sell)) {
      if (sellAll(world) > 0) { burst(p.x, p.y, '#ffd93b', 20); sfx.sell(); }
      return;
    }
    if (inside(p.x, p.y, L.expand)) {
      if (!unlockPlots(world)) log(world, 'Expand needs a higher level or more coins.');
      else sfx.buy();
      return;
    }
    for (const r of L.plots) {
      if (inside(p.x, p.y, r)) {
        const plot = world.plots[r.index];
        const hadCrop = plot.crop;
        const wasReady = hadCrop && plot.progress >= 1;
        const hadPest = plot.pest > 0;
        if (useOnPlot(world, r.index)) {
          if (wasReady) { burst(p.x, p.y, '#ffd93b', 18); sfx.harvest(); }
          else if (hadPest) { burst(p.x, p.y, '#c0392b', 10); sfx.pop(); }
          else if (world.selectedTool === 'can' || world.selectedTool === 'bigcan') {
            burst(p.x, p.y, '#7ec8f7', 14); sfx.water();
          } else if (!hadCrop) { burst(p.x, p.y, '#7dc383', 10); sfx.plant(); }
        }
        return;
      }
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      endDay(world);
      sfx.day();
      return;
    }
    if (e.key >= '1' && e.key <= '7') {
      const key = CROP_ORDER[Number(e.key) - 1];
      if (key && CROPS[key].level <= world.level) {
        world.selectedSeed = key;
        world.selectedTool = 'can';
        log(world, `Holding ${CROPS[key].name} seeds.`);
      }
    }
    if (e.key === 'w' || e.key === 'W') world.selectedTool = 'can';
    if (e.key === 's' || e.key === 'S') {
      if (sellAll(world) > 0) sfx.sell();
    }
    if (e.key === 'c' || e.key === 'C') {
      // Quick-plant: plant the held seed in the first empty bed.
      for (let i = 0; i < world.plotCount; i++) {
        if (!world.plots[i].crop && !world.plots[i].withered) { plant(world, i); break; }
      }
    }
  });
}
