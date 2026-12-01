// Sprout & Seasons — the four staged scenes the screenshots are taken
// from. Each one starts from a fresh seeded world and arranges a real,
// playable state: nothing here is painted on top of the game, the render
// path is the same one players see.

import { newWorld } from './world.js';

function setPlot(world, index, crop, progress, moisture = 70) {
  const plot = world.plots[index];
  plot.crop = crop;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.pest = 0;
  plot.withered = false;
}

export function stageShot(world, name) {
  if (name === 'start') {
    // Day 1, spring morning: two beds just planted, the can in hand.
    world.selectedSeed = 'lettuce';
    setPlot(world, 0, 'lettuce', 0.05, 80);
    setPlot(world, 1, 'carrot', 0.05, 80);
    setPlot(world, 6, 'lettuce', 0.0, 45);
    world.log = ['Welcome to Sprout & Seasons! Plant a seed, water it, harvest it.'];
    return { titleCard: true };
  }
  if (name === 'play') {
    // Day 4: beds at every stage, a pest to squash, rain on the way.
    world.day = 4;
    world.weather = 'Cloudy';
    world.coins = 46;
    world.seeds = { lettuce: 2, carrot: 3, tomato: 1 };
    world.basket = { lettuce: 2 };
    world.level = 2;
    world.xp = 18;
    setPlot(world, 0, 'lettuce', 1.0, 60);      // mature, ready
    setPlot(world, 1, 'carrot', 0.7, 55);       // growing
    setPlot(world, 2, 'tomato', 0.4, 40);       // sprout
    setPlot(world, 3, 'lettuce', 0.15, 30);     // seed, dry
    setPlot(world, 6, 'carrot', 1.0, 65);
    setPlot(world, 7, 'tomato', 0.85, 50);
    world.plots[7].pest = 1;                    // aphids on the tomato
    setPlot(world, 8, 'lettuce', 0.5, 75);
    world.selectedSeed = 'tomato';
    world.selectedTool = 'can';
    world.log = ['Aphids on bed 8! Click them, or send a ladybug.', 'Day 4 — Spring, Cloudy.'];
    return { titleCard: false };
  }
  if (name === 'autumn') {
    // Day 18, deep autumn: pumpkins ripe, rain watering everything.
    world.day = 18;
    world.season = 'Autumn';
    world.weather = 'Rainy';
    world.coins = 128;
    world.level = 5;
    world.xp = 60;
    world.plotCount = 18;
    world.seeds = { pumpkin: 2, carrot: 4, tomato: 2, sunflower: 1 };
    world.basket = { carrot: 3, tomato: 1 };
    setPlot(world, 0, 'pumpkin', 1.0, 100);
    setPlot(world, 1, 'pumpkin', 0.9, 100);
    setPlot(world, 2, 'carrot', 1.0, 100);
    setPlot(world, 3, 'sunflower', 0.75, 100);
    setPlot(world, 4, 'tomato', 1.0, 100);
    setPlot(world, 6, 'pumpkin', 0.55, 100);
    setPlot(world, 7, 'carrot', 0.35, 100);
    setPlot(world, 8, 'lettuce', 1.0, 100);
    world.plots[8].pest = 1;
    setPlot(world, 12, 'pumpkin', 0.2, 100);
    world.selectedSeed = 'pumpkin';
    world.selectedTool = 'bigcan';
    world.toolsOwned.bigcan = true;
    world.log = ['A new season: Autumn. Check which crops it favours!', 'Day 18 — Autumn, Rainy.'];
    return { titleCard: false };
  }
  if (name === 'harvest') {
    // Day 10, high summer: a full bed of ripe crops and a combo at the stall.
    world.day = 10;
    world.season = 'Summer';
    world.weather = 'Sunny';
    world.coins = 214;
    world.totalEarned = 486;
    world.level = 4;
    world.xp = 30;
    world.plotCount = 18;
    world.seeds = { tomato: 3, sunflower: 2, corn: 2, carrot: 1 };
    world.basket = { tomato: 3, sunflower: 2 };
    world.comboCrop = 'tomato';
    world.comboCount = 3;
    world.harvestsToday = 4;
    setPlot(world, 0, 'tomato', 1.0, 60);
    setPlot(world, 1, 'tomato', 1.0, 55);
    setPlot(world, 2, 'sunflower', 1.0, 70);
    setPlot(world, 3, 'corn', 1.0, 65);
    setPlot(world, 4, 'tomato', 1.0, 50);
    setPlot(world, 6, 'sunflower', 0.8, 60);
    setPlot(world, 7, 'corn', 0.6, 55);
    setPlot(world, 8, 'carrot', 1.0, 60);
    setPlot(world, 12, 'tomato', 0.45, 70);
    world.selectedSeed = 'tomato';
    world.selectedTool = 'can';
    world.log = ['COMBO x3! Tomato now sells for 1.5x.', 'Sold 5 crops for 96 coins.', 'Day 10 — Summer, Sunny.'];
    return { titleCard: false };
  }
  return { titleCard: false };
}

// The staged scenes are pure state; newWorld is the only helper they need.
export { newWorld };
