// Sprout & Seasons — tuning and catalogue (all numbers in one place).
// Crops pay off on different schedules; every crop has a favourite season
// that pays +50% at the stall, so the choice is what to plant now versus
// what the season rewards.

export const CROPS = {
  lettuce:    { name: 'Lettuce',    seed: 2,  sell: 5,  days: 1, level: 1, season: 'Spring', color: '#7dc383', fruit: '#a8e063', emoji: '🥬' },
  carrot:     { name: 'Carrot',     seed: 3,  sell: 8,  days: 2, level: 1, season: 'Autumn', color: '#e8823a', fruit: '#ff8c42', emoji: '🥕' },
  tomato:     { name: 'Tomato',     seed: 5,  sell: 14, days: 3, level: 2, season: 'Summer', color: '#d94f3d', fruit: '#e63946', emoji: '🍅' },
  sunflower:  { name: 'Sunflower',  seed: 6,  sell: 16, days: 3, level: 3, season: 'Summer', color: '#f2b705', fruit: '#ffd60a', emoji: '🌻' },
  corn:       { name: 'Corn',       seed: 7,  sell: 20, days: 4, level: 4, season: 'Summer', color: '#e9c46a', fruit: '#f4d35e', emoji: '🌽' },
  strawberry: { name: 'Strawberry', seed: 10, sell: 30, days: 4, level: 6, season: 'Spring', color: '#e63956', fruit: '#ff4d6d', emoji: '🍓' },
  pumpkin:    { name: 'Pumpkin',    seed: 8,  sell: 26, days: 5, level: 5, season: 'Autumn', color: '#e07b39', fruit: '#f4842b', emoji: '🎃' },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'sunflower', 'corn', 'pumpkin', 'strawberry'];

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const WEATHERS = ['Sunny', 'Cloudy', 'Rainy', 'Stormy'];

// How fast bare soil dries out each morning, by weather.
export const DRY_RATE = { Sunny: 30, Cloudy: 18, Rainy: 0, Stormy: 0 };
// Chance each morning's weather roll picks each kind (weights).
export const WEATHER_WEIGHTS = { Sunny: 42, Cloudy: 26, Rainy: 22, Stormy: 10 };

export const TOOLS = {
  can:        { name: 'Watering Can', price: 0,  desc: 'Waters one bed' },
  bigcan:     { name: 'Big Can',      price: 40, desc: 'Waters a 3x3 patch' },
  fertilizer: { name: 'Fertilizer',   price: 6,  desc: 'One crop grows a day now' },
  ladybug:    { name: 'Ladybug',      price: 8,  desc: 'Clears pests off a bed' },
};

export const PLOT_UNLOCKS = [
  { plots: 12, level: 1, cost: 0 },
  { plots: 18, level: 2, cost: 30 },
  { plots: 24, level: 4, cost: 80 },
];

export const XP_PER_LEVEL = 40;          // xp needed for each level-up
export const XP_PLANT = 1, XP_WATER = 1, XP_HARVEST = 5, XP_PEST = 2;
export const COMBO_AT = 3;               // harvests in one day before the bonus
export const COMBO_MULT = 1.5;
export const SEASON_BONUS = 1.5;         // sell price in a crop's favourite season
export const WINTER_GROWTH = 0.5;        // winter slows every crop
export const PEST_DAILY_CHANCE = 0.22;   // a pest lands on a random crop
export const PEST_KILL_DAYS = 2;         // days a pest may feed before the crop withers
export const START_COINS = 20;
export const START_SEEDS = { lettuce: 3, carrot: 2 };
export const FESTIVAL_GOAL_COINS = 500;  // earn this much, total, to win the Harvest Festival

export const DAY_LENGTH_MS = 0; // days advance on the End Day button, never on a timer
