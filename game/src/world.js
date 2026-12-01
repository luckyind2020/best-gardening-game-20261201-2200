// Sprout & Seasons — the garden itself: plots, soil, crops, pests, coins,
// the shop, the seasons, and the day that ties them together. No drawing
// here; render.js reads this state and paints it.

import {
  CROPS, CROP_ORDER, SEASONS, DAYS_PER_SEASON, WEATHER_WEIGHTS, DRY_RATE,
  TOOLS, PLOT_UNLOCKS, XP_PER_LEVEL, XP_PLANT, XP_WATER, XP_HARVEST, XP_PEST,
  COMBO_AT, COMBO_MULT, SEASON_BONUS, WINTER_GROWTH, PEST_DAILY_CHANCE,
  PEST_KILL_DAYS, START_COINS, START_SEEDS, FESTIVAL_GOAL_COINS,
} from './config.js';
import { makeRng } from './rng.js';

export function seasonForDay(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

export function seasonDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

// Growth stage from progress: 0 seed, 1 sprout, 2 growing, 3 mature.
export function cropStage(progress) {
  if (progress >= 1) return 3;
  if (progress >= 0.66) return 2;
  if (progress >= 0.33) return 1;
  return 0;
}

export function newWorld(seed = 1) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < 24; i++) {
    plots.push({ crop: null, progress: 0, moisture: 55, pest: 0, withered: false });
  }
  return {
    seed,
    rng,
    day: 1,
    season: 'Spring',
    weather: 'Sunny',
    coins: START_COINS,
    totalEarned: 0,
    xp: 0,
    level: 1,
    plotCount: 12,
    plots,
    seeds: { ...START_SEEDS },
    basket: {},          // harvested crops waiting at the stall
    toolsOwned: { can: true },
    selectedTool: 'can',
    selectedSeed: 'lettuce',
    harvestsToday: 0,
    comboCrop: null,
    comboCount: 0,
    festivalWon: false,
    over: false,
    log: ['Welcome to Sprout & Seasons! Plant a seed, water it, harvest it.'],
    lastEvent: '',
  };
}

export function log(world, text) {
  world.log.push(text);
  if (world.log.length > 5) world.log.shift();
  world.lastEvent = text;
}

export function gainXp(world, amount) {
  world.xp += amount;
  while (world.xp >= XP_PER_LEVEL * world.level) {
    world.xp -= XP_PER_LEVEL * world.level;
    world.level += 1;
    log(world, `Level ${world.level}! New crops and beds unlocked.`);
  }
}

export function sellPrice(world, cropKey) {
  const crop = CROPS[cropKey];
  let price = crop.sell;
  if (crop.season === world.season) price *= SEASON_BONUS;
  return Math.round(price);
}

// The coin value of one harvested crop, with the same-crop combo applied.
export function harvestValue(world, cropKey) {
  let value = sellPrice(world, cropKey);
  if (world.comboCrop === cropKey && world.comboCount >= COMBO_AT) {
    value = Math.round(value * COMBO_MULT);
  }
  return value;
}

export function plant(world, index) {
  const plot = world.plots[index];
  if (!plot || index >= world.plotCount) return false;
  if (plot.crop || plot.withered) return false;
  const key = world.selectedSeed;
  if (!CROPS[key] || CROPS[key].level > world.level) return false;
  if ((world.seeds[key] || 0) < 1) {
    log(world, `Out of ${CROPS[key].name} seeds — buy more in the shop.`);
    return false;
  }
  world.seeds[key] -= 1;
  plot.crop = key;
  plot.progress = 0;
  plot.pest = 0;
  gainXp(world, XP_PLANT);
  log(world, `Planted ${CROPS[key].name} in bed ${index + 1}.`);
  return true;
}

export function waterPlot(world, plot) {
  if (!plot || plot.withered) return false;
  plot.moisture = Math.min(100, plot.moisture + 60);
  gainXp(world, XP_WATER);
  return true;
}

export function water(world, index) {
  if (world.selectedTool === 'bigcan' && world.toolsOwned.bigcan) {
    // A 3x3 splash centred on the bed.
    const cols = 6;
    const row = Math.floor(index / cols);
    const col = index % cols;
    let watered = 0;
    for (let r = row - 1; r <= row + 1; r++) {
      for (let c = col - 1; c <= col + 1; c++) {
        const i = r * cols + c;
        if (i >= 0 && i < world.plotCount && waterPlot(world, world.plots[i])) watered++;
      }
    }
    if (watered > 0) log(world, `Big can splashed ${watered} beds.`);
    return watered > 0;
  }
  const plot = world.plots[index];
  if (!plot || index >= world.plotCount) return false;
  if (waterPlot(world, plot)) {
    log(world, `Watered bed ${index + 1}.`);
    return true;
  }
  return false;
}

export function fertilize(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop || plot.withered) return false;
  if (world.coins < TOOLS.fertilizer.price) {
    log(world, 'Not enough coins for fertilizer.');
    return false;
  }
  world.coins -= TOOLS.fertilizer.price;
  const crop = CROPS[plot.crop];
  plot.progress = Math.min(1, plot.progress + 1 / crop.days);
  log(world, `Fertilizer rushed the ${crop.name} a whole day.`);
  return true;
}

export function sprayPest(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.pest) return false;
  if (world.coins < TOOLS.ladybug.price) {
    log(world, 'Not enough coins for a ladybug.');
    return false;
  }
  world.coins -= TOOLS.ladybug.price;
  plot.pest = 0;
  gainXp(world, XP_PEST);
  log(world, 'A ladybug ate the aphids. The bed is safe.');
  return true;
}

export function squashPest(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.pest) return false;
  plot.pest = 0;
  gainXp(world, XP_PEST);
  log(world, 'Squashed the aphids by hand. +2 XP.');
  return true;
}

export function harvest(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.crop || plot.withered) return false;
  if (plot.progress < 1) return false;
  const key = plot.crop;
  plot.crop = null;
  plot.progress = 0;
  plot.pest = 0;
  world.basket[key] = (world.basket[key] || 0) + 1;
  world.harvestsToday += 1;
  if (world.comboCrop === key) world.comboCount += 1;
  else { world.comboCrop = key; world.comboCount = 1; }
  gainXp(world, XP_HARVEST);
  if (world.comboCount === COMBO_AT) {
    log(world, `COMBO x${COMBO_AT}! ${CROPS[key].name} now sells for ${COMBO_MULT}x.`);
  } else {
    log(world, `Harvested ${CROPS[key].name} — into the basket.`);
  }
  return true;
}

export function clearPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !plot.withered) return false;
  plot.withered = false;
  plot.crop = null;
  plot.progress = 0;
  plot.pest = 0;
  plot.moisture = 55;
  log(world, `Cleared bed ${index + 1}. Ready to plant again.`);
  return true;
}

// Click a bed with whatever tool is in hand.
export function useOnPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || index >= world.plotCount) return false;
  if (plot.withered) return clearPlot(world, index);
  if (plot.pest && world.selectedTool !== 'ladybug') return squashPest(world, index);
  if (plot.crop && plot.progress >= 1) return harvest(world, index);
  switch (world.selectedTool) {
    case 'can':
    case 'bigcan': return water(world, index);
    case 'fertilizer': return fertilize(world, index);
    case 'ladybug': return sprayPest(world, index);
    default: break;
  }
  // No tool fits: fall back to planting on an empty bed.
  if (!plot.crop) return plant(world, index);
  return water(world, index);
}

export function buySeed(world, key) {
  const crop = CROPS[key];
  if (!crop || crop.level > world.level) return false;
  if (world.coins < crop.seed) {
    log(world, `Not enough coins for ${crop.name} seeds.`);
    return false;
  }
  world.coins -= crop.seed;
  world.seeds[key] = (world.seeds[key] || 0) + 1;
  log(world, `Bought a ${crop.name} seed for ${crop.seed} coins.`);
  return true;
}

export function buyTool(world, key) {
  const tool = TOOLS[key];
  if (!tool || world.toolsOwned[key]) return false;
  if (world.coins < tool.price) {
    log(world, `Not enough coins for the ${tool.name}.`);
    return false;
  }
  world.coins -= tool.price;
  world.toolsOwned[key] = true;
  world.selectedTool = key;
  log(world, `Bought the ${tool.name}!`);
  return true;
}

export function sellAll(world) {
  let earned = 0;
  let sold = 0;
  for (const key of Object.keys(world.basket)) {
    const count = world.basket[key];
    if (!count) continue;
    earned += harvestValue(world, key) * count;
    sold += count;
    world.basket[key] = 0;
  }
  if (sold === 0) {
    log(world, 'Basket is empty — harvest something first.');
    return 0;
  }
  world.coins += earned;
  world.totalEarned += earned;
  log(world, `Sold ${sold} crops for ${earned} coins.`);
  if (!world.festivalWon && world.totalEarned >= FESTIVAL_GOAL_COINS) {
    world.festivalWon = true;
    world.over = true;
    log(world, `HARVEST FESTIVAL WON! ${world.totalEarned} coins earned in all.`);
  }
  return earned;
}

export function unlockPlots(world) {
  for (const step of PLOT_UNLOCKS) {
    if (world.plotCount < step.plots && world.level >= step.level && world.coins >= step.cost) {
      world.coins -= step.cost;
      world.plotCount = step.plots;
      log(world, `Garden expanded to ${step.plots} beds!`);
      return true;
    }
  }
  return false;
}

function rollWeather(world) {
  world.weather = world.rng.weighted(WEATHER_WEIGHTS);
}

// One morning: dry the soil, rain waters it, crops grow, pests arrive.
export function endDay(world) {
  const seasonBefore = world.season;
  world.day += 1;
  world.season = seasonForDay(world.day);
  world.harvestsToday = 0;
  world.comboCrop = null;
  world.comboCount = 0;
  rollWeather(world);
  const winter = world.season === 'Winter';
  for (const plot of world.plots) {
    if (world.weather === 'Rainy' || world.weather === 'Stormy') {
      plot.moisture = 100;
    } else {
      plot.moisture = Math.max(0, plot.moisture - DRY_RATE[world.weather]);
    }
    if (plot.crop && !plot.withered) {
      if (plot.pest > 0) {
        plot.pest += 1;
        if (plot.pest > PEST_KILL_DAYS) {
          plot.withered = true;
          plot.pest = 0;
          log(world, `A ${CROPS[plot.crop].name} withered — aphids ate it. Clear the bed!`);
          continue;
        }
      }
      if (plot.moisture > 25) {
        const crop = CROPS[plot.crop];
        const rate = (winter ? WINTER_GROWTH : 1) / crop.days;
        plot.progress = Math.min(1, plot.progress + rate);
      }
    }
  }
  // A pest may land on one random growing crop.
  const growing = world.plots
    .map((p, i) => ({ p, i }))
    .filter(({ p, i }) => p.crop && !p.withered && !p.pest && i < world.plotCount);
  if (growing.length > 0 && world.rng.next() < PEST_DAILY_CHANCE) {
    const target = world.rng.pick(growing);
    target.p.pest = 1;
    log(world, `Aphids on bed ${target.i + 1}! Click them, or send a ladybug.`);
  }
  if (world.weather === 'Stormy') {
    log(world, 'A storm rolled through — the rain watered everything.');
  }
  if (world.season !== seasonBefore) {
    log(world, `A new season: ${world.season}. Check which crops it favours!`);
  }
  log(world, `Day ${world.day} — ${world.season}, ${world.weather}.`);
}

export { CROPS, CROP_ORDER, SEASONS, TOOLS, FESTIVAL_GOAL_COINS };
