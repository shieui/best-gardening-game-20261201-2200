// Sunny Hollow Garden — screenshot scenes. Each scene plays the real rules forward
// from a fresh garden (plant, water, end days), so every frame is a genuine game
// state, and the same seed always gives the same frame.
import { CROP_BY_ID } from './config.js';
import { createGameState, seasonOf } from './state.js';
import { endDay, harvestPlot, plantCrop, waterPlot } from './rules.js';

function waterAll(state) {
  for (let i = 0; i < state.plots.length; i += 1) {
    if (state.plots[i].cropId !== null) waterPlot(state, i);
  }
}

function plantList(state, list) {
  for (const { plot, crop } of list) {
    state.selected = { kind: 'seed', cropId: crop };
    plantCrop(state, plot);
  }
  state.selected = { kind: 'water', cropId: null };
}

/**
 * Play `days` days: each day plant that day's list, water everything, then end
 * the day (sunny) except after the last day, which is the day on screen.
 */
function runDays(state, days, plantByDay) {
  for (let d = 1; d <= days; d += 1) {
    plantList(state, plantByDay[d] || []);
    waterAll(state);
    if (d < days) endDay(state, 'sunny');
  }
}

function stockSeeds(state, counts) {
  for (const [id, n] of Object.entries(counts)) state.seedInv[id] = n;
}

/** Spring cover: every bed planted on a different day, so stages 0–3 all show. */
function stageCover(state) {
  stockSeeds(state, { pea: 12, carrot: 12, radish: 12 });
  runDays(state, 4, {
    1: [
      { plot: 0, crop: 'pea' }, { plot: 1, crop: 'carrot' }, { plot: 2, crop: 'radish' },
      { plot: 3, crop: 'pea' }, { plot: 4, crop: 'carrot' }, { plot: 5, crop: 'radish' },
    ],
    2: [
      { plot: 6, crop: 'radish' }, { plot: 7, crop: 'pea' }, { plot: 8, crop: 'carrot' },
      { plot: 9, crop: 'radish' }, { plot: 10, crop: 'pea' }, { plot: 11, crop: 'carrot' },
    ],
    3: [
      { plot: 12, crop: 'pea' }, { plot: 13, crop: 'radish' }, { plot: 14, crop: 'carrot' },
      { plot: 15, crop: 'pea' }, { plot: 16, crop: 'radish' }, { plot: 17, crop: 'carrot' },
    ],
    4: [
      { plot: 18, crop: 'radish' }, { plot: 19, crop: 'pea' }, { plot: 20, crop: 'carrot' },
    ],
  });
  state.coins = 86;
  state.mouse = { x: 560, y: 250, inside: true };
  state.hoverPlot = 8;
  state.demoDroplets = true;
  state.message = 'Spring, Day 4 — radishes are ripe! Water the thirsty beds, then harvest with the basket.';
  return state;
}

/** Summer: tall corn, ruby tomatoes and melons under a rainy sky. */
function stageSummer(state) {
  state.season = 1;
  stockSeeds(state, { corn: 12, tomato: 12, melon: 12 });
  runDays(state, 5, {
    1: [
      { plot: 0, crop: 'corn' }, { plot: 1, crop: 'tomato' }, { plot: 2, crop: 'melon' },
      { plot: 3, crop: 'corn' }, { plot: 4, crop: 'tomato' }, { plot: 5, crop: 'melon' },
    ],
    2: [
      { plot: 6, crop: 'tomato' }, { plot: 7, crop: 'corn' }, { plot: 8, crop: 'melon' },
      { plot: 9, crop: 'tomato' }, { plot: 10, crop: 'corn' }, { plot: 11, crop: 'melon' },
    ],
    3: [
      { plot: 12, crop: 'corn' }, { plot: 13, crop: 'tomato' }, { plot: 14, crop: 'melon' },
    ],
  });
  state.weather = 'rainy';
  state.coins = 54;
  state.mouse = { x: 300, y: 500, inside: true };
  state.hoverPlot = 13;
  state.demoDroplets = true;
  state.message = 'Summer, Day 5 — rain soaked every bed. The tomatoes are ripe!';
  return state;
}

/** Autumn harvest: ripe pumpkins, a full basket, and the can still in hand. */
function stageHarvest(state) {
  state.season = 2;
  stockSeeds(state, { pumpkin: 12, turnip: 12, mushroom: 12 });
  runDays(state, 7, {
    1: [
      { plot: 0, crop: 'pumpkin' }, { plot: 1, crop: 'turnip' }, { plot: 2, crop: 'mushroom' },
      { plot: 3, crop: 'pumpkin' }, { plot: 4, crop: 'turnip' }, { plot: 5, crop: 'mushroom' },
      { plot: 6, crop: 'turnip' }, { plot: 7, crop: 'pumpkin' }, { plot: 8, crop: 'mushroom' },
      { plot: 9, crop: 'turnip' }, { plot: 10, crop: 'pumpkin' }, { plot: 11, crop: 'mushroom' },
    ],
    4: [
      { plot: 12, crop: 'turnip' }, { plot: 13, crop: 'mushroom' }, { plot: 14, crop: 'pumpkin' },
    ],
  });
  // Pick a few ripe crops so the basket is full and beds show the harvest.
  state.selected = { kind: 'harvest', cropId: null };
  harvestPlot(state, 1);
  harvestPlot(state, 4);
  harvestPlot(state, 6);
  harvestPlot(state, 9);
  state.coins = 132;
  state.mouse = { x: 200, y: 240, inside: true };
  state.hoverPlot = 0;
  state.message = 'Autumn, Day 7 — pumpkins are ripe! Pick them with the basket, then sell the lot.';
  return state;
}

/** Winter: hardy kale, onions and lettuce in the snow. */
function stageWinter(state) {
  state.season = 3;
  stockSeeds(state, { kale: 12, onion: 12, lettuce: 12 });
  runDays(state, 3, {
    1: [
      { plot: 0, crop: 'kale' }, { plot: 1, crop: 'onion' }, { plot: 2, crop: 'lettuce' },
      { plot: 3, crop: 'kale' }, { plot: 4, crop: 'onion' }, { plot: 5, crop: 'lettuce' },
      { plot: 6, crop: 'onion' }, { plot: 7, crop: 'kale' }, { plot: 8, crop: 'lettuce' },
    ],
    2: [
      { plot: 12, crop: 'kale' }, { plot: 13, crop: 'onion' }, { plot: 14, crop: 'lettuce' },
    ],
  });
  state.weather = 'cloudy';
  state.coins = 71;
  state.mouse = { x: 700, y: 480, inside: true };
  state.hoverPlot = 19;
  state.demoDroplets = true;
  state.message = 'Winter, Day 3 — frost kale and snow onions keep growing through the snow.';
  return state;
}

const SCENES = { cover: stageCover, summer: stageSummer, harvest: stageHarvest, winter: stageWinter };

/** Build the named scene (cover, summer, harvest, winter; anything else is cover). */
export function stageShot(name) {
  const state = createGameState(20261201);
  const stage = SCENES[name] || SCENES.cover;
  stage(state);
  state.shotName = name;
  return state;
}

export { CROP_BY_ID, seasonOf };
