// Sprout & Seasons — everything the eye sees: the beds, the crops at
// every stage, the season palette, the shop, the calendar and the weather.
// All art is drawn with canvas paths; no image files, no network.

import { CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, TOOLS, FESTIVAL_GOAL_COINS } from './config.js';
import { cropStage, seasonDay, sellPrice, harvestValue } from './world.js';

export const W = 1280;
export const H = 720;

const SEASON_SKY = {
  Spring: ['#bfe8c9', '#e8f7d9'],
  Summer: ['#a5dcf0', '#e6f9d8'],
  Autumn: ['#f2c98a', '#f7e3b8'],
  Winter: ['#c9d9e8', '#eef3f7'],
};
const SEASON_GRASS = { Spring: '#8fce7e', Summer: '#6db35a', Autumn: '#b98a4a', Winter: '#a9b8a4' };

const COLS = 6;
const ROWS = 4;
const PLOT_W = 132;
const PLOT_H = 116;
const PLOT_GAP = 12;
const GARDEN_X = 28;
const GARDEN_Y = 92;

// Every clickable rectangle, recomputed from the same numbers the painter
// uses, so input and render can never drift apart.
export function layout(world) {
  const plots = [];
  for (let i = 0; i < world.plotCount; i++) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    plots.push({
      index: i,
      x: GARDEN_X + col * (PLOT_W + PLOT_GAP),
      y: GARDEN_Y + row * (PLOT_H + PLOT_GAP),
      w: PLOT_W,
      h: PLOT_H,
    });
  }
  const shop = [];
  let y = 286;
  for (const key of CROP_ORDER) {
    shop.push({ kind: 'seed', key, x: 908, y, w: 336, h: 30 });
    y += 33;
  }
  const tools = [];
  let tx = 908;
  for (const key of Object.keys(TOOLS)) {
    tools.push({ kind: 'tool', key, x: tx, y: 540, w: 78, h: 52 });
    tx += 86;
  }
  return {
    plots,
    shop,
    tools,
    endDay: { x: 908, y: 648, w: 160, h: 44 },
    sell: { x: 1080, y: 648, w: 164, h: 44 },
    expand: { x: 908, y: 600, w: 336, h: 40 },
  };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function soilColor(moisture) {
  // Wet soil is dark and rich; dry soil is pale and cracked.
  const t = moisture / 100;
  const r = Math.round(122 - 52 * t);
  const g = Math.round(84 - 26 * t);
  const b = Math.round(52 - 14 * t);
  return `rgb(${r},${g},${b})`;
}

function drawCrop(ctx, key, stage, cx, baseY, size, t) {
  const crop = CROPS[key];
  ctx.save();
  ctx.translate(cx, baseY);
  const s = size / 64;
  ctx.scale(s, s);
  if (stage === 0) {
    // Seeds: three little dots in the dirt.
    ctx.fillStyle = '#f5e6c4';
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.arc(dx, -4, 3.5, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Stem, swaying a touch with the breeze.
    const sway = Math.sin(t / 500 + cx) * 2;
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway, -18, sway * 1.4, stage === 1 ? -18 : -34);
    ctx.stroke();
    // Leaves.
    ctx.fillStyle = crop.color;
    const leafY = stage === 1 ? -14 : -26;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 10, leafY, 11, 6, dir * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 2) {
      ctx.beginPath();
      ctx.ellipse(-9, -32, 12, 6, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(10, -34, 12, 6, 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) {
      // The payoff: fruit the crop is known for.
      ctx.fillStyle = crop.fruit;
      const spots = key === 'sunflower'
        ? [[0, -44]]
        : [[-11, -30], [8, -36], [0, -24]];
      for (const [fx, fy] of spots) {
        ctx.beginPath(); ctx.arc(fx, fy, key === 'sunflower' ? 13 : 8, 0, Math.PI * 2); ctx.fill();
      }
      if (key === 'sunflower') {
        ctx.fillStyle = '#7a4a21';
        ctx.beginPath(); ctx.arc(0, -44, 7, 0, Math.PI * 2); ctx.fill();
      }
      if (key === 'pumpkin') {
        ctx.strokeStyle = '#b45a1b';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, -30, 12, 0, Math.PI * 2); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPest(ctx, x, y, t) {
  // An aphid: a dark little blob with wiggling legs, hard to miss.
  const wiggle = Math.sin(t / 90 + x) * 2;
  ctx.save();
  ctx.translate(x + wiggle, y);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2;
  for (const dy of [-4, 0, 4]) {
    ctx.beginPath(); ctx.moveTo(-6, dy); ctx.lineTo(-12, dy + 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, dy); ctx.lineTo(12, dy + 3); ctx.stroke();
  }
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath(); ctx.arc(-4, -2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3, -2, 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawCan(ctx, x, y) {
  // The watering can in hand, tilted and dripping.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#5b8dd9';
  rr(ctx, -16, -12, 30, 20, 6); ctx.fill();
  ctx.fillStyle = '#4a7bc2';
  ctx.fillRect(10, -8, 16, 5);
  ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(34, 2); ctx.lineTo(26, 4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a7bc2';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-18, -2, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(30 + i * 3, 12 + i * 4, 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWeather(ctx, world, t) {
  if (world.weather === 'Rainy' || world.weather === 'Stormy') {
    ctx.save();
    ctx.strokeStyle = 'rgba(120,160,220,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + (t / 18) % 720) % 1280;
      const y = (i * 173 + (t / 6) % 720) % 720;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke();
    }
    ctx.restore();
  }
  if (world.weather === 'Sunny') {
    ctx.save();
    ctx.fillStyle = '#ffd93b';
    ctx.beginPath(); ctx.arc(1236, 40, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd93b';
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(1236 + Math.cos(a) * 23, 40 + Math.sin(a) * 23);
      ctx.lineTo(1236 + Math.cos(a) * 29, 40 + Math.sin(a) * 29);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function draw(ctx, world, ui) {
  const t = ui.time;
  const sky = SEASON_SKY[world.season];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(1, sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Lawn under the beds.
  ctx.fillStyle = SEASON_GRASS[world.season];
  ctx.fillRect(0, 72, W, H - 72);
  if (world.season === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(0, 72, W, H - 72);
  }

  // ---- top bar ----
  ctx.fillStyle = 'rgba(30,42,28,0.88)';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Sprout & Seasons', 20, 42);
  ctx.font = '16px sans-serif';
  ctx.fillText(`Day ${world.day} · ${world.season} (day ${seasonDay(world.day)}/${DAYS_PER_SEASON}) · ${world.weather}`, 320, 40);
  ctx.fillStyle = '#ffd93b';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`🪙 ${world.coins} coins`, 700, 41);
  ctx.fillStyle = '#bfe8ff';
  ctx.font = '15px sans-serif';
  ctx.fillText(`Lv ${world.level} · ${world.xp}/${40 * world.level} XP`, 865, 40);
  const goalPct = Math.min(1, world.totalEarned / FESTIVAL_GOAL_COINS);
  ctx.fillStyle = '#334';
  rr(ctx, 990, 26, 190, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffb703';
  rr(ctx, 990, 26, 190 * goalPct, 12, 6); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Festival ${world.totalEarned}/${FESTIVAL_GOAL_COINS}`, 990, 56);

  // ---- garden beds ----
  const L = layout(world);
  for (const rect of L.plots) {
    const plot = world.plots[rect.index];
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    rr(ctx, rect.x + 3, rect.y + 4, rect.w, rect.h, 12); ctx.fill();
    ctx.fillStyle = soilColor(plot.moisture);
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 12); ctx.stroke();
    if (plot.moisture < 26) {
      // Dry, cracked soil asks for water.
      ctx.strokeStyle = 'rgba(60,40,20,0.5)';
      ctx.beginPath();
      ctx.moveTo(rect.x + 20, rect.y + 30); ctx.lineTo(rect.x + 45, rect.y + 48); ctx.lineTo(rect.x + 38, rect.y + 70);
      ctx.moveTo(rect.x + 80, rect.y + 24); ctx.lineTo(rect.x + 95, rect.y + 52);
      ctx.stroke();
    }
    if (plot.withered) {
      ctx.strokeStyle = '#5a4632';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(rect.x + 56, rect.y + 90); ctx.lineTo(rect.x + 66, rect.y + 40);
      ctx.moveTo(rect.x + 66, rect.y + 40); ctx.lineTo(rect.x + 52, rect.y + 28);
      ctx.moveTo(rect.x + 66, rect.y + 40); ctx.lineTo(rect.x + 80, rect.y + 30);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WITHERED — click to clear', rect.x + rect.w / 2, rect.y + rect.h - 10);
    } else if (plot.crop) {
      const stage = cropStage(plot.progress);
      drawCrop(ctx, plot.crop, stage, rect.x + rect.w / 2, rect.y + rect.h - 18, 64, t);
      // Growth bar.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      rr(ctx, rect.x + 12, rect.y + 8, rect.w - 24, 7, 3); ctx.fill();
      ctx.fillStyle = stage === 3 ? '#ffd93b' : '#7dc383';
      rr(ctx, rect.x + 12, rect.y + 8, (rect.w - 24) * plot.progress, 7, 3); ctx.fill();
      if (stage === 3) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('READY!', rect.x + rect.w / 2, rect.y + rect.h - 8);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(CROPS[plot.crop].name, rect.x + rect.w / 2, rect.y + rect.h - 8);
      }
      if (plot.pest) drawPest(ctx, rect.x + rect.w - 26, rect.y + 30, t);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.font = '13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2 + 4);
      ctx.fillText('click to plant', rect.x + rect.w / 2, rect.y + rect.h / 2 + 22);
    }
    if (ui.hoverPlot === rect.index) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      rr(ctx, rect.x - 2, rect.y - 2, rect.w + 4, rect.h + 4, 14); ctx.stroke();
    }
  }

  // ---- right panel ----
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  rr(ctx, 896, 84, 360, 176, 12); ctx.fill();
  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("Season's calendar", 910, 108);
  // 7-day strip for the current season.
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const x = 910 + d * 48;
    const today = d === seasonDay(world.day) - 1;
    ctx.fillStyle = today ? '#ffb703' : '#dcead2';
    rr(ctx, x, 118, 42, 34, 6); ctx.fill();
    ctx.fillStyle = today ? '#fff' : '#2d4a22';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${SEASONS.indexOf(world.season) * 7 + d + 1}`, x + 21, 140);
  }
  ctx.fillStyle = '#2d4a22';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Season favourites pay +50% at the stall:', 910, 172);
  const favs = CROP_ORDER.filter((k) => CROPS[k].season === world.season);
  ctx.fillText(favs.map((k) => `${CROPS[k].emoji} ${CROPS[k].name}`).join('  '), 910, 192);
  ctx.fillText(world.season === 'Winter' ? 'Winter: everything grows half speed.' : 'Rain waters every bed for free.', 910, 212);
  ctx.fillText(`Basket: ${Object.entries(world.basket).filter(([, n]) => n > 0).map(([k, n]) => `${CROPS[k].emoji}x${n}`).join(' ') || 'empty'}`, 910, 234);
  ctx.fillText(`Seeds: ${Object.entries(world.seeds).filter(([, n]) => n > 0).map(([k, n]) => `${CROPS[k].emoji}x${n}`).join(' ') || 'none — buy below'}`, 910, 252);

  // Shop: seeds.
  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Seed shop — click a row to buy & plant', 908, 280);
  for (const rect of L.shop) {
    const crop = CROPS[rect.key];
    const locked = crop.level > world.level;
    const selected = world.selectedSeed === rect.key;
    ctx.fillStyle = selected ? '#ffe9a8' : 'rgba(255,255,255,0.92)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffb703' : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = selected ? 3 : 1;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.stroke();
    ctx.fillStyle = locked ? '#999' : '#2d4a22';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    const owned = world.seeds[rect.key] || 0;
    ctx.fillText(`${crop.emoji} ${crop.name} — ${crop.days}d — sells ${sellPrice(world, rect.key)}c`, rect.x + 10, rect.y + 20);
    ctx.textAlign = 'right';
    ctx.fillText(locked ? `Lv ${crop.level}` : `${crop.seed}c · own ${owned}`, rect.x + rect.w - 10, rect.y + 20);
  }

  // Tools.
  const TOOL_SHORT = { can: 'Water Can', bigcan: 'Big Can', fertilizer: 'Fertilizer', ladybug: 'Ladybug' };
  ctx.fillStyle = '#2d4a22';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Tools — click to pick up', 908, 530);
  for (const rect of L.tools) {
    const tool = TOOLS[rect.key];
    const owned = world.toolsOwned[rect.key];
    const selected = world.selectedTool === rect.key;
    ctx.fillStyle = selected ? '#ffe9a8' : 'rgba(255,255,255,0.92)';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.fill();
    ctx.strokeStyle = selected ? '#ffb703' : 'rgba(0,0,0,0.15)';
    ctx.lineWidth = selected ? 3 : 1;
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.stroke();
    ctx.fillStyle = owned ? '#2d4a22' : '#999';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(TOOL_SHORT[rect.key], rect.x + rect.w / 2, rect.y + 20);
    ctx.font = '11px sans-serif';
    ctx.fillText(owned ? (rect.key === 'fertilizer' || rect.key === 'ladybug' ? `${tool.price}c/use` : 'owned') : `${tool.price}c`, rect.x + rect.w / 2, rect.y + 38);
  }

  // Buttons.
  ctx.fillStyle = '#7dc383';
  rr(ctx, L.expand.x, L.expand.y, L.expand.w, L.expand.h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  const next = [18, 24].find((n) => n > world.plotCount);
  ctx.fillText(next ? `Expand garden → ${next} beds` : 'Garden fully grown!', L.expand.x + L.expand.w / 2, L.expand.y + 25);
  ctx.fillStyle = '#5b8dd9';
  rr(ctx, L.endDay.x, L.endDay.y, L.endDay.w, L.endDay.h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText('☀ End Day (Space)', L.endDay.x + L.endDay.w / 2, L.endDay.y + 28);
  ctx.fillStyle = '#e8823a';
  rr(ctx, L.sell.x, L.sell.y, L.sell.w, L.sell.h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText('🧺 Sell Basket', L.sell.x + L.sell.w / 2, L.sell.y + 28);

  // Event log.
  ctx.fillStyle = 'rgba(30,42,28,0.85)';
  rr(ctx, 28, 636, 856, 68, 10); ctx.fill();
  ctx.fillStyle = '#e8f7d9';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'left';
  world.log.slice(-3).forEach((line, i) => {
    ctx.fillText(line, 40, 658 + i * 18);
  });

  // Festival banner.
  if (world.festivalWon) {
    ctx.fillStyle = 'rgba(255,183,3,0.95)';
    rr(ctx, 340, 300, 600, 90, 16); ctx.fill();
    ctx.fillStyle = '#5a3a00';
    ctx.font = 'bold 30px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🏆 HARVEST FESTIVAL WON!', 640, 340);
    ctx.font = '16px sans-serif';
    ctx.fillText(`${world.totalEarned} coins earned — keep gardening, or start a new season.`, 640, 368);
  }

  drawWeather(ctx, world, t);
  drawParticles(ctx, ui.particles);
  if (ui.mouse && (world.selectedTool === 'can' || world.selectedTool === 'bigcan')) {
    drawCan(ctx, ui.mouse.x, ui.mouse.y);
  }
  // Title card for the start shot.
  if (ui.titleCard) {
    ctx.fillStyle = 'rgba(30,42,28,0.82)';
    rr(ctx, 290, 250, 700, 150, 18); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🌱 Sprout & Seasons', 640, 310);
    ctx.font = '20px sans-serif';
    ctx.fillText('Plant. Water. Harvest. Mind the aphids.', 640, 348);
    ctx.font = '16px sans-serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('Click a bed to plant · Space ends the day', 640, 378);
  }
}
